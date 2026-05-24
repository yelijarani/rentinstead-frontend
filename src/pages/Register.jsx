import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roleUtils';

function Register() {
  const { register, startSocialAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' });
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
      const authUser = await register({
        ...form,
        role: form.role === 'owner' ? 'owner' : 'user',
      });
      navigate(getDashboardPath(authUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialRegister = async (provider) => {
    setError(null);
    setSocialLoading(provider);

    try {
      const authUser = await startSocialAuth(provider, form.role === 'owner' ? 'owner' : 'user');
      navigate(getDashboardPath(authUser.role));
    } catch (err) {
      setError(err.message);
    } finally {
      setSocialLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-[2rem] bg-white/90 p-10 shadow-2xl">
      <h1 className="text-3xl font-semibold text-slate-900">Create your account</h1>
      <p className="mt-2 text-slate-600">Choose the option that matches what you want to do.</p>
      <div className="mt-8 grid gap-3">
        <button
          type="button"
          onClick={() => handleSocialRegister('github')}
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
          <span className="bg-white px-3 text-sm text-slate-500">or register with email</span>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
        <label className="block text-sm text-slate-700">
          <span>Name</span>
          <input
            required
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-100"
          />
        </label>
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
        <fieldset className="block text-sm text-slate-700">
          <legend className="font-medium text-slate-700">What do you want to do?</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3">
              <input
                type="radio"
                name="role"
                value="buyer"
                checked={form.role === 'buyer'}
                onChange={handleChange}
                className="h-4 w-4 text-cyan-600 focus:ring-cyan-500"
              />
              <span>I want to rent</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3">
              <input
                type="radio"
                name="role"
                value="owner"
                checked={form.role === 'owner'}
                onChange={handleChange}
                className="h-4 w-4 text-cyan-600 focus:ring-cyan-500"
              />
              <span>I want to list property</span>
            </label>
          </div>
        </fieldset>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-cyan-600 px-6 py-3 text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-cyan-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default Register;
