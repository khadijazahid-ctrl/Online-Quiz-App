const router = require('express').Router();
const mongoose = require('mongoose');
const Result = require('../models/Result');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/mine', async (req, res, next) => {
  try {
    const results = await Result.find({ user: req.user.id }).sort('-createdAt').populate('quiz', 'title category').lean();
    res.json(results.filter((r) => r.quiz));
  } catch (e) { next(e); }
});

// Best attempt per user, top 10
router.get('/leaderboard/:quizId', async (req, res, next) => {
  try {
    const rows = await Result.aggregate([
      { $match: { quiz: new mongoose.Types.ObjectId(req.params.quizId) } },
      { $sort: { score: -1, timeTakenSec: 1 } },
      { $group: { _id: '$user', score: { $first: '$score' }, total: { $first: '$total' }, timeTakenSec: { $first: '$timeTakenSec' } } },
      { $sort: { score: -1, timeTakenSec: 1 } },
      { $limit: 10 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
      { $project: { _id: 0, name: { $arrayElemAt: ['$u.name', 0] }, score: 1, total: 1, timeTakenSec: 1 } },
    ]);
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
