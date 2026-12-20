import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function History() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/results/mine').then(setRows).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error center">{error}</p>;
  if (!rows) return <p className="center muted">Loading results…</p>;
  if (!rows.length) return <p className="center muted">No attempts yet. <Link to="/">Take your first quiz.</Link></p>;

  return (
    <section>
      <h1>My results</h1>
      <table>
        <thead><tr><th>Quiz</th><th>Category</th><th>Score</th><th>Time</th><th>Date</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r._id}>
            <td><Link to={`/quiz/${r.quiz._id}`}>{r.quiz.title}</Link></td>
            <td>{r.quiz.category}</td>
            <td>{r.score}/{r.total}</td>
            <td>{Math.floor(r.timeTakenSec / 60)}m {r.timeTakenSec % 60}s</td>
            <td>{new Date(r.createdAt).toLocaleDateString()}</td>
          </tr>
        ))}</tbody>
      </table>
    </section>
  );
}
