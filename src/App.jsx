import { Link, NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Play from './pages/Play.jsx';
import History from './pages/History.jsx';
import CreateQuiz from './pages/CreateQuiz.jsx';

function Protected({ children, admin }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <header className="nav">
      <Link to="/" className="brand">Quizroom</Link>
      <nav>
        <NavLink to="/" end>Quizzes</NavLink>
        <NavLink to="/history">My results</NavLink>
        {user.role === 'admin' && <NavLink to="/admin/new">New quiz</NavLink>}
      </nav>
      <div className="who">
        <span>{user.name}</span>
        <button className="ghost" onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
      </div>
    </header>
  );
}

export default function App() {
  const { user } = useAuth();
  return (
    <>
      <Nav />
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Auth mode="login" />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Auth mode="register" />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/quiz/:id" element={<Protected><Play /></Protected>} />
          <Route path="/history" element={<Protected><History /></Protected>} />
          <Route path="/admin/new" element={<Protected admin><CreateQuiz /></Protected>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
