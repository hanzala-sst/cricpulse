import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { signIn, signInWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    try {
      await signInWithGoogle();
      navigate(from, { replace: true });
    } catch (googleError) {
      setError(googleError.message);
    }
  };

  if (user) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-surface border border-border rounded-3xl p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-4">Login to CricPulse</h1>
        <p className="text-text-secondary mb-6">Access your match analytics and player data securely.</p>

        {error && (
          <div className="mb-6 rounded-lg bg-perf-red/10 border border-perf-red/30 text-perf-red px-4 py-3">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white outline-none focus:border-accent-blue"
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full text-lg px-6 py-3">
            Login
          </button>
        </form>

        <div className="my-6 border-t border-border pt-6 text-center">
          <p className="text-text-secondary mb-4">Or login with</p>
          <button onClick={handleGoogleLogin} className="btn-secondary w-full text-lg px-6 py-3">
            Google Login
          </button>
        </div>
      </div>
    </div>
  );
}
