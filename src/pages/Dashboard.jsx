import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/quizzes').then(setQuizzes).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this quiz and all its results?')) return;
    try { await api(`/quizzes/${id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  if (error) return <p className="error center">{error}</p>;
  if (!quizzes) return <p className="center muted">Loading quizzes…</p>;

  return (
    <section>
      <h1>Hi {user.name.split(' ')[0]}, pick a quiz</h1>
      {quizzes.length === 0 && <p className="muted">No quizzes yet.{user.role === 'admin' && <> <Link to="/admin/new">Create the first one.</Link></>}</p>}
      <div className="grid">
        {quizzes.map((q) => (
          <article className="quiz-card" key={q._id}>
            <span className="tag">{q.category}</span>
            <h3>{q.title}</h3>
            <p className="muted">{q.description}</p>
            <p className="meta">{q.questionCount} questions · {q.timeLimitMinutes} min</p>
            <div className="row">
              <Link className="primary btn" to={`/quiz/${q._id}`}>Start quiz</Link>
              {user.role === 'admin' && <button className="ghost danger" onClick={() => remove(q._id)}>Delete</button>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
