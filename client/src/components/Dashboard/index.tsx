import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { bugApi } from '../../api/api.js';
import BugCard from '../BugCard';
import HistoryPanel from '../HistoryPanel';

export default function DashboardPage() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const fetchBugs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await bugApi.getAll();
      setBugs(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bugs');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    setError('');
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign out');
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    fetchBugs();
  }, []);

  return (
    <div className="min-h-screen px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <nav className="mb-6 flex items-center justify-between gap-4">
          <button 
            onClick={() => navigate('/form')} 
            className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent2 transition"
          >
            Submit New Bug
          </button>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">Signed in as {user?.username}</span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-border px-3 py-2 text-sm text-gray-300 hover:bg-surface2 disabled:opacity-50"
            >
              {loggingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </nav>

        <div className="flex flex-col md:flex-row">
          <div className="flex-1">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-accent mb-4">Bug Reports</h2>
            </div>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-pulse rounded-full h-8 w-8 border-2 border-accent2 border-t-transparent"></div>
                <p className="text-gray-400 mt-2">Loading bugs...</p>
              </div>
            ) : error ? (
              <div className="space-y-3" role="alert">
                <p className="text-red-400">{error}</p>
                <button
                  type="button"
                  onClick={fetchBugs}
                  className="rounded-lg border border-border px-3 py-2 text-sm text-gray-300 hover:bg-surface2"
                >
                  Retry
                </button>
              </div>
            ) : (
              <BugCard bugs={bugs} />
            )}
            
            <div className="flex-1">
              <HistoryPanel />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}