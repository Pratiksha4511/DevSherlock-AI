import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError, bugApi } from '../../api/api.js';

type BugAnalysis = {
  title?: string;
  rootCauses?: string[];
  severity?: string;
  explanation?: string;
  debuggingSteps?: string[];
  suggestedFixes?: string[];
  recommendations?: string[];
  testCases?: string[];
};

type BugReport = {
  _id: string;
  title: string;
  description: string;
  codeSnippet?: string;
  errorMessage?: string;
  status: string;
  aiAnalysis?: BugAnalysis;
};

const analysisLists: Array<{ key: keyof BugAnalysis; label: string }> = [
  { key: 'rootCauses', label: 'Root causes' },
  { key: 'debuggingSteps', label: 'Debugging steps' },
  { key: 'suggestedFixes', label: 'Suggested fixes' },
  { key: 'recommendations', label: 'Recommendations' },
  { key: 'testCases', label: 'Test cases' },
];

const statusLabels: Record<string, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

function hasAnalysisContent(analysis?: BugAnalysis) {
  if (!analysis) return false;
  return Boolean(
    analysis.title?.trim() ||
    analysis.explanation?.trim() ||
    analysisLists.some(({ key }) => {
      const items = analysis[key];
      return Array.isArray(items) && items.some((item) => item.trim());
    })
  );
}

export default function BugDetails() {
  const { id } = useParams();
  const [bug, setBug] = useState<BugReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [analysisError, setAnalysisError] = useState('');

  const loadBug = useCallback(async () => {
    if (!id) {
      setLoadError('A bug report ID is required.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const { data } = await bugApi.getById(id);
      setBug(data.data);
    } catch (error) {
      setBug(null);
      setLoadError(error instanceof Error ? error.message : 'Unable to load this bug report.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadBug();
  }, [loadBug]);

  const handleAnalyze = async () => {
    if (!bug) return;

    setAnalyzing(true);
    setAnalysisError('');
    try {
      await bugApi.analyze(bug._id, bug.codeSnippet || '', bug.errorMessage || '');
      await loadBug();
    } catch (error) {
      if (error instanceof ApiError &&
          error.status === 503 &&
          error.message === 'AI analysis is not configured on the server') {
        setAnalysisError(
          'Gemini analysis is not configured. Set GEMINI_API_KEY in server/.env and restart the backend.'
        );
      } else {
        setAnalysisError(error instanceof Error ? error.message : 'Unable to analyze this bug report.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const analysis = bug?.aiAnalysis;
  const hasAnalysis = hasAnalysisContent(analysis);

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link to="/" className="text-sm text-accent2 hover:underline">
          Back to bug reports
        </Link>

        {loading ? (
          <p role="status" className="py-8 text-center text-gray-400">Loading bug details...</p>
        ) : loadError ? (
          <section className="space-y-4 rounded-xl border border-border bg-surface2 p-6">
            <p role="alert" className="text-red-400">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadBug()}
              className="rounded-lg border border-border px-4 py-2 text-sm text-gray-300 hover:bg-surface"
            >
              Retry
            </button>
          </section>
        ) : bug ? (
          <>
            <section className="space-y-5 rounded-xl border border-border bg-surface2 p-6">
              <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="mb-2 text-sm text-gray-400">Bug report</p>
                  <h1 className="text-2xl font-bold text-accent">{bug.title}</h1>
                </div>
                <span className="rounded-full bg-surface px-3 py-1 text-sm text-gray-200">
                  {statusLabels[bug.status] || bug.status}
                </span>
              </header>

              <div>
                <h2 className="mb-2 font-semibold">Description</h2>
                <p className="whitespace-pre-wrap text-sm text-gray-300">{bug.description}</p>
              </div>

              <div>
                <h2 className="mb-2 font-semibold">Error message</h2>
                {bug.errorMessage?.trim() ? (
                  <pre className="overflow-x-auto rounded-lg bg-code-bg p-4 text-sm text-gray-200">
                    <code>{bug.errorMessage}</code>
                  </pre>
                ) : (
                  <p className="text-sm text-gray-400">No error message was provided.</p>
                )}
              </div>

              <div>
                <h2 className="mb-2 font-semibold">Code snippet</h2>
                {bug.codeSnippet?.trim() ? (
                  <pre className="overflow-x-auto rounded-lg bg-code-bg p-4 text-sm text-gray-200">
                    <code>{bug.codeSnippet}</code>
                  </pre>
                ) : (
                  <p className="text-sm text-gray-400">No code snippet was provided.</p>
                )}
              </div>
            </section>

            <section className="space-y-5 rounded-xl border border-border bg-surface2 p-6">
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-accent">AI analysis</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Results are shown only when returned and saved by the backend.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing || loading}
                  className="rounded-lg bg-accent px-4 py-2 text-sm text-white hover:bg-accent2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {analyzing ? 'Analyzing with Gemini...' : 'Analyze Bug'}
                </button>
              </header>

              {analysisError && <p role="alert" className="text-red-400">{analysisError}</p>}

              <div className="rounded-lg bg-surface p-4">
                <h3 className="mb-2 font-semibold">Severity</h3>
                <p className="text-sm text-gray-300">
                  {hasAnalysis ? analysis?.severity || 'Not provided by the analysis.' : 'Not analyzed'}
                </p>
              </div>

              {!hasAnalysis ? (
                <p role="status" className="rounded-lg bg-surface p-4 text-sm text-gray-300">
                  No AI analysis is saved for this report. Use Analyze Bug to request a real analysis.
                </p>
              ) : (
                <div className="space-y-5">
                  {analysis?.title?.trim() && (
                    <div className="rounded-lg bg-surface p-4">
                      <h3 className="mb-2 font-semibold">Summary</h3>
                      <p className="text-sm text-gray-300">{analysis.title}</p>
                    </div>
                  )}

                  {analysis?.explanation?.trim() && (
                    <div className="rounded-lg bg-surface p-4">
                      <h3 className="mb-2 font-semibold">Explanation</h3>
                      <p className="whitespace-pre-wrap text-sm text-gray-300">{analysis.explanation}</p>
                    </div>
                  )}

                  {analysisLists.map(({ key, label }) => {
                    const items = Array.isArray(analysis?.[key]) ? analysis[key] : [];
                    return (
                      <div key={key} className="rounded-lg bg-surface p-4">
                        <h3 className="mb-2 font-semibold">{label}</h3>
                        {items.length ? (
                          <ul className="list-disc space-y-2 pl-5 text-sm text-gray-300">
                            {items.map((item, index) => <li key={`${key}-${index}`}>{item}</li>)}
                          </ul>
                        ) : (
                          <p className="text-sm text-gray-400">No {label.toLowerCase()} were returned.</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
