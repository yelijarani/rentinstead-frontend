import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roleUtils';

function Login() {
  const { login, startSocialAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const authUser = await login(form);
      navigate(getDashboardPath(authUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError(null);
    setSocialLoading(provider);

    try {
      const authUser = await startSocialAuth(provider);
      navigate(getDashboardPath(authUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSocialLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-[2rem] bg-white/90 p-10 shadow-2xl">
      <h1 className="text-3xl font-semibold text-slate-900">Login</h1>
      <p className="mt-2 text-slate-600">Access your owner, renter, or admin workspace in one place.</p>
      <div className="mt-8 grid gap-3">
        <button
          type="button"
          onClick={() => handleSocialLogin('github')}
          disabled={socialLoading === 'github'}
          className="w-full rounded-full border border-slate-300 bg-slate-900 px-6 py-3 font-semibold text-white transition hover:border-slate-700 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {socialLoading === 'github' ? 'Connecting to GitHub...' : 'Continue with GitHub'}
        </button>
      </div>
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 text-sm text-slate-500">or sign in with email</span>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
        <label className="block text-sm text-slate-700">
          <span>Email</span>
          <input
            required
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>
        <label className="block text-sm text-slate-700">
          <span>Password</span>
          <input
            required
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-cyan-600 px-6 py-3 text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Continue'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Don’t have an account?{' '}
        <Link to="/register" className="font-semibold text-cyan-600 hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}

export default Login;
