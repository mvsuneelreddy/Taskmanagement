import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Directory from './pages/Directory';
import Timesheets from './pages/Timesheets';
import Sprints from './pages/Sprints';
import Board from './pages/Board';
import LeaveDashboard from './pages/LeaveDashboard';
import AdminLeavePanel from './pages/AdminLeavePanel';
import TeamTimesheets from './pages/TeamTimesheets';
import Layout from './components/layout/Layout';
import { useAuth } from './context/AuthContext';

function PrivateRoute({ children, adminOnly }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/sprints" />; // Redirect employees

  return children;
}

// Temporary placeholders
const Placeholder = ({ title }) => (
  <div className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 h-96 flex items-center justify-center text-secondary-400">
    <h2 className="text-2xl font-light">{title} Coming Soon</h2>
  </div>
);

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<PrivateRoute adminOnly><Dashboard /></PrivateRoute>} />
        <Route path="/directory" element={<PrivateRoute adminOnly><Directory /></PrivateRoute>} />
        <Route path="/sprints" element={<Sprints />} />
        <Route path="/board" element={<Board />} />
        <Route path="/timesheets" element={<Timesheets />} />
        <Route path="/admin/timesheets" element={<PrivateRoute adminOnly><TeamTimesheets /></PrivateRoute>} />
        <Route path="/leaves" element={<LeaveDashboard />} />
        <Route path="/admin/leaves" element={<PrivateRoute adminOnly><AdminLeavePanel /></PrivateRoute>} />
      </Route>
    </Routes>
  );
}

export default App;
