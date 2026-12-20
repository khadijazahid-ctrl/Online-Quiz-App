const router = require('express').Router();
const Quiz = require('../models/Quiz');
const Result = require('../models/Result');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.use(requireAuth);

// List quizzes (no questions or answers sent)
router.get('/', async (req, res, next) => {
  try {
    const quizzes = await Quiz.find().sort('-createdAt').lean();
    res.json(quizzes.map((q) => ({
      _id: q._id, title: q.title, description: q.description, category: q.category,
      timeLimitMinutes: q.timeLimitMinutes, questionCount: q.questions.length,
    })));
  } catch (e) { next(e); }
});

// One quiz for playing: correct answers are stripped out
router.get('/:id', async (req, res, next) => {
  try {
    const q = await Quiz.findById(req.params.id).lean();
    if (!q) return res.status(404).json({ message: 'Quiz not found' });
    res.json({
      _id: q._id, title: q.title, description: q.description, timeLimitMinutes: q.timeLimitMinutes,
      questions: q.questions.map(({ text, options }) => ({ text, options })),
    });
  } catch (e) { next(e); }
});

// Score on the server so answers can't be read from the browser
router.post('/:id/submit', async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).lean();
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    const given = Array.isArray(req.body.answers) ? req.body.answers : [];
    const answers = quiz.questions.map((_, i) => (Number.isInteger(given[i]) ? given[i] : -1));
    const score = quiz.questions.reduce((s, q, i) => s + (answers[i] === q.correctIndex ? 1 : 0), 0);
    const timeTakenSec = Math.max(0, Math.round(Number(req.body.timeTakenSec) || 0));

    const result = await Result.create({
      user: req.user.id, quiz: quiz._id, score, total: quiz.questions.length, answers, timeTakenSec,
    });
    res.json({
      resultId: result._id, score, total: quiz.questions.length,
      review: quiz.questions.map((q, i) => ({
        text: q.text, options: q.options, correctIndex: q.correctIndex, chosen: answers[i],
      })),
    });
  } catch (e) { next(e); }
});

// Admin: create / delete
router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const { title, description, category, timeLimitMinutes, questions } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Enter a quiz title' });
    if (!Array.isArray(questions) || !questions.length) return res.status(400).json({ message: 'Add at least one question' });
    for (const [i, q] of questions.entries()) {
      if (!q.text?.trim() || !Array.isArray(q.options) || q.options.filter((o) => o.trim()).length < 2)
        return res.status(400).json({ message: `Question ${i + 1} needs text and at least two options` });
      if (!Number.isInteger(q.correctIndex) || !q.options[q.correctIndex]?.trim())
        return res.status(400).json({ message: `Question ${i + 1} needs a valid correct answer` });
    }
    const quiz = await Quiz.create({ title, description, category, timeLimitMinutes, questions, createdBy: req.user.id });
    res.status(201).json({ _id: quiz._id });
  } catch (e) { next(e); }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    await Quiz.findByIdAndDelete(req.params.id);
    await Result.deleteMany({ quiz: req.params.id });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = router;
