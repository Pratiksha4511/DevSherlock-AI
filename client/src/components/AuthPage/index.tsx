import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isRegister = mode === 'register';

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      const credentials = { username, password };
      if (isRegister) {
        await register(credentials);
      } else {
        await login(credentials);
      }
      navigate(location.state?.from || '/', { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-6 py-12">
      <section className="w-full max-w-md rounded-xl border border-border bg-surface2 p-6 shadow-lg">
        <h1 className="mb-6 text-2xl font-bold text-accent">
          {isRegister ? 'Create your account' : 'Sign in to DevSherlock AI'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && <p role="alert" className="text-red-400">{error}</p>}
          <div>
            <label htmlFor="username" className="mb-1 block text-sm font-medium">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded border border-border bg-white px-3 py-2 text-surface"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={isRegister ? 12 : undefined}
              maxLength={72}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded border border-border bg-white px-3 py-2 text-surface"
            />
            {isRegister && (
              <p className="mt-1 text-xs text-gray-400">
                Use at least 12 characters. Passwords are never stored in plain text.
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-accent px-4 py-2 text-white transition hover:bg-accent2 disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-sm text-gray-400">
          {isRegister ? 'Already have an account? ' : 'New to DevSherlock AI? '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="text-accent2 hover:underline"
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  );
}
