import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';

import api from '../api/client';
import AuthCard from '../components/AuthCard';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (form.password.length < 8) {
      toast.error('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const { data } = await api.post('/auth/signup', form);
      toast.success(data.message);

      if (data.verificationUrl) {
        window.location.assign(data.verificationUrl);
        return;
      }

      navigate('/signin', { state: { email: form.email } });
    } catch (err) {
      const message = err.response?.data?.message || (err.request
        ? 'Cannot reach the authentication server. Start the backend on port 5000.'
        : 'Unable to create account.');

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create your account" subtitle="Start with a secure, verified account.">
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-medium">
          Name
          <input
            required
            minLength="2"
            name="name"
            className="field"
            value={form.name}
            onChange={handleChange}
          />
        </label>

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
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-stone-400">
        Already have an account?{' '}
        <Link className="font-semibold text-[#D4AF37]" to="/signin">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
