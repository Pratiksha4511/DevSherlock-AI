import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bugApi } from '../../api/api.js';

export default function HistoryPanel() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchBugs = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await bugApi.getAll();
      setBugs(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bug history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBugs();
  }, []);

  return (
    <div className="bg-surface2 rounded-xl shadow-lg p-6 border border-border mt-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-accent">Bug History</h2>
        <button
          onClick={fetchBugs}
          disabled={loading}
          className="text-sm text-gray-400 hover:text-white px-3 py-1 rounded"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      
      {error && (
        <p role="alert" className="mb-3 text-red-400">
          {error}
        </p>
      )}

      {bugs.length === 0 ? (
        <p className="text-gray-400">No bug reports yet. Submit your first bug above.</p>
      ) : (
        <div className="space-y-2">
          {bugs.map(bug => (
            <div key={bug._id} className="bg-surface p-3 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-medium">{bug.title}</p>
                <p className="text-sm text-gray-400">
                  {new Date(bug.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    bug.status === 'open' ? 'bg-accent text-white' :
                    bug.status === 'in_progress' ? 'bg-accent2 text-gray-800' :
                    bug.status === 'resolved' ? 'bg-green-600 text-white' :
                    'bg-gray-600 text-white'
                  }`}
                >
                  {bug.status}
                </span>
                <Link
                  to={`/bugs/${bug._id}`}
                  className="text-xs text-accent2 hover:underline"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}