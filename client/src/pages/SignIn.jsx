import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/client';
import AuthCard from '../components/AuthCard';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: location.state?.email || '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await api.post('/auth/signin', form);
      signIn(data);
      toast.success(data.message);

      const redirectPath = location.state?.from?.pathname || '/dashboard';
      navigate(redirectPath, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    if (!form.email) {
      return toast.error('Enter your email address first.');
    }

    setResending(true);

    try {
      const { data } = await api.post('/auth/resend-verification', { email: form.email });
      toast.success(data.message);

      if (data.verificationUrl) {
        window.location.assign(data.verificationUrl);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend email.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue to your dashboard.">
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">
          Email
          <input
            required
            type="email"
            name="email"
            className="field"
            value={form.email}
            onChange={handleChange}
          />
        </label>

        <label className="block text-sm font-medium">
          Password
          <input
            required
            minLength="8"
            type="password"
            name="password"
            className="field"
            value={form.password}
            onChange={handleChange}
          />
        </label>

        <button disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <button
        disabled={resending}
        onClick={resend}
        className="mt-4 w-full text-sm font-medium text-[#D4AF37] hover:text-[#f0d680]"
      >
        {resending ? 'Sending…' : 'Need a new verification email?'}
      </button>

      <p className="mt-5 text-center text-sm text-stone-400">
        New here?{' '}
        <Link className="font-semibold text-[#D4AF37]" to="/signup">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
}
