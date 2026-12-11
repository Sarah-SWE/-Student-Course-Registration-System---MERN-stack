import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Students from './pages/admin/Students.jsx';
import Courses from './pages/admin/Courses.jsx';
import Register from './pages/admin/Register.jsx';
import Catalog from './pages/student/Catalog.jsx';
import MyCourses from './pages/student/MyCourses.jsx';

const home = (role) => (role === 'admin' ? '/admin/students' : '/student/courses');

// Keeps each role inside its own pages; the API enforces the same rules.
function Protected({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-sm text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={home(user.role)} replace />;
  return <Outlet />;
}

export default function App() {
  const { user, loading } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route element={<Protected role="admin" />}>
          <Route path="/admin/students" element={<Students />} />
          <Route path="/admin/courses" element={<Courses />} />
          <Route path="/admin/register" element={<Register />} />
        </Route>
        <Route element={<Protected role="student" />}>
          <Route path="/student/courses" element={<Catalog />} />
          <Route path="/student/my-courses" element={<MyCourses />} />
        </Route>
      </Route>
      <Route path="*" element={loading ? null : <Navigate to={user ? home(user.role) : '/login'} replace />} />
    </Routes>
  );
}
