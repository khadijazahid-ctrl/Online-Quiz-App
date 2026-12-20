import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';

const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Play() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [result, setResult] = useState(null);
  const [board, setBoard] = useState([]);
  const [error, setError] = useState('');
  const startedAt = useRef(Date.now());
  const answersRef = useRef([]);
  const submitted = useRef(false);

  useEffect(() => {
    api(`/quizzes/${id}`).then((q) => {
      setQuiz(q);
      const blank = q.questions.map(() => -1);
      setAnswers(blank); answersRef.current = blank;
      setSecondsLeft(q.timeLimitMinutes * 60);
      startedAt.current = Date.now();
    }).catch((e) => setError(e.message));
  }, [id]);

  const submit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true;
    try {
      const timeTakenSec = Math.round((Date.now() - startedAt.current) / 1000);
      const r = await api(`/quizzes/${id}/submit`, { method: 'POST', body: { answers: answersRef.current, timeTakenSec } });
      setResult(r);
      api(`/results/leaderboard/${id}`).then(setBoard).catch(() => {});
    } catch (e) { submitted.current = false; setError(e.message); }
  }, [id]);

  useEffect(() => {
    if (!quiz || result) return;
    if (secondsLeft <= 0) { submit(); return; }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [quiz, secondsLeft, result, submit]);

  const choose = (opt) => {
    const next = [...answers]; next[current] = opt;
    setAnswers(next); answersRef.current = next;
  };

  if (error) return <p className="error center">{error} <Link to="/">Back to quizzes</Link></p>;
  if (!quiz) return <p className="center muted">Loading quiz…</p>;

  if (result) {
    const pct = Math.round((result.score / result.total) * 100);
    return (
      <section className="narrow">
        <h1>{result.score} of {result.total} correct <span className="muted">({pct}%)</span></h1>
        <div className="row"><Link className="primary btn" to="/">More quizzes</Link><Link className="ghost btn" to="/history">My results</Link></div>

        <h2>Review</h2>
        {result.review.map((r, i) => (
          <div key={i} className="review">
            <p><strong>{i + 1}. {r.text}</strong></p>
            {r.options.map((o, j) => (
              <p key={j} className={`opt-line ${j === r.correctIndex ? 'right' : j === r.chosen ? 'wrong' : ''}`}>
                {o}{j === r.correctIndex && ' ✓ correct'}{j === r.chosen && j !== r.correctIndex && ' ✗ your answer'}
              </p>
            ))}
            {r.chosen === -1 && <p className="muted">You skipped this question.</p>}
          </div>
        ))}

        {board.length > 0 && (
          <>
            <h2>Leaderboard</h2>
            <table>
              <thead><tr><th>Rank</th><th>Player</th><th>Score</th><th>Time</th></tr></thead>
              <tbody>{board.map((b, i) => (
                <tr key={i}><td>{i + 1}</td><td>{b.name}</td><td>{b.score}/{b.total}</td><td>{fmt(b.timeTakenSec)}</td></tr>
              ))}</tbody>
            </table>
          </>
        )}
      </section>
    );
  }

  const q = quiz.questions[current];
  const last = current === quiz.questions.length - 1;
  const answered = answers.filter((a) => a !== -1).length;

  return (
    <section className="narrow">
      <div className="topbar">
        <h2>{quiz.title}</h2>
        <span className={`timer ${secondsLeft < 30 ? 'low' : ''}`} aria-live="off">{fmt(secondsLeft)}</span>
      </div>
      <div className="progress"><div style={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }} /></div>
      <p className="muted">Question {current + 1} of {quiz.questions.length} · {answered} answered</p>

      <h3 className="question">{q.text}</h3>
      <div className="options" role="radiogroup">
        {q.options.map((o, i) => (
          <button key={i} role="radio" aria-checked={answers[current] === i}
            className={`option ${answers[current] === i ? 'selected' : ''}`} onClick={() => choose(i)}>{o}</button>
        ))}
      </div>

      <div className="row between">
        <button className="ghost" disabled={current === 0} onClick={() => setCurrent(current - 1)}>Previous</button>
        {last
          ? <button className="primary" onClick={submit}>Submit quiz</button>
          : <button className="primary" onClick={() => setCurrent(current + 1)}>Next</button>}
      </div>
    </section>
  );
}
