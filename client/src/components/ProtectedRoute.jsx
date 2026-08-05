import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ children }) { const { user, loading } = useAuth(); const location = useLocation(); if (loading) return <div className="p-12 text-center text-slate-500">Loading your account…</div>; return user ? children : <Navigate to="/signin" state={{ from: location }} replace />; }

