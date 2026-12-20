import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const blankQ = () => ({ text: '', options: ['', '', '', ''], correctIndex: 0 });

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [meta, setMeta] = useState({ title: '', description: '', category: 'General', timeLimitMinutes: 5 });
  const [questions, setQuestions] = useState([blankQ()]);
  const [error, setError] = useState('');

  const updateQ = (i, patch) => setQuestions(questions.map((q, k) => (k === i ? { ...q, ...patch } : q)));
  const updateOpt = (i, j, v) => updateQ(i, { options: questions[i].options.map((o, k) => (k === j ? v : o)) });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      await api('/quizzes', { method: 'POST', body: { ...meta, timeLimitMinutes: Number(meta.timeLimitMinutes), questions } });
      navigate('/');
    } catch (err) { setError(err.message); }
  };

  return (
    <form className="narrow" onSubmit={submit}>
      <h1>New quiz</h1>
      <label>Title<input value={meta.title} onChange={(e) => setMeta({ ...meta, title: e.target.value })} required /></label>
      <label>Description<input value={meta.description} onChange={(e) => setMeta({ ...meta, description: e.target.value })} /></label>
      <div className="row">
        <label className="grow">Category<input value={meta.category} onChange={(e) => setMeta({ ...meta, category: e.target.value })} /></label>
        <label>Time limit (minutes)<input type="number" min="1" value={meta.timeLimitMinutes} onChange={(e) => setMeta({ ...meta, timeLimitMinutes: e.target.value })} /></label>
      </div>

      {questions.map((q, i) => (
        <fieldset key={i}>
          <legend>Question {i + 1}</legend>
          <label>Question text<input value={q.text} onChange={(e) => updateQ(i, { text: e.target.value })} required /></label>
          {q.options.map((o, j) => (
            <div className="row" key={j}>
              <input type="radio" name={`correct-${i}`} checked={q.correctIndex === j} onChange={() => updateQ(i, { correctIndex: j })} aria-label={`Mark option ${j + 1} as correct`} />
              <input className="grow" placeholder={`Option ${j + 1}`} value={o} onChange={(e) => updateOpt(i, j, e.target.value)} />
            </div>
          ))}
          <p className="muted">Select the radio button next to the correct answer.</p>
          {questions.length > 1 && <button type="button" className="ghost danger" onClick={() => setQuestions(questions.filter((_, k) => k !== i))}>Remove question</button>}
        </fieldset>
      ))}

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="button" className="ghost" onClick={() => setQuestions([...questions, blankQ()])}>Add question</button>
        <button className="primary">Publish quiz</button>
      </div>
    </form>
  );
}
