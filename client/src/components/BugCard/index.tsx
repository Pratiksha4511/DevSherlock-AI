import { useNavigate } from 'react-router-dom';

const statusLabels = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

export default function BugCard({ bugs }) {
  const navigate = useNavigate();
  return (
    <div className="bg-surface2 rounded-xl shadow-lg p-6 border border-border">
      {bugs.length === 0 ? (
        <p className="text-gray-400">No bug reports yet. Submit your first bug above.</p>
      ) : (
        <div className="space-y-3">
          {bugs.map((bug) => (
            <article key={bug._id} className="rounded-lg border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-medium">{bug.title}</h3>
                  <p className="mt-1 text-sm text-gray-400">{bug.description}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    Code: {bug.codeSnippet ? `${bug.codeSnippet.length} chars` : 'Not provided'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-surface px-2 py-1 text-xs text-gray-300">
                    {statusLabels[bug.status] || bug.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/bugs/${bug._id}`)}
                    className="rounded-lg bg-accent px-3 py-2 text-sm text-white hover:bg-accent2"
                  >
                    Open
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}