import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bugApi } from '../../api/api.js';

export default function BugForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    codeSnippet: '',
    errorMessage: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { data } = await bugApi.create(formData);
      navigate(`/bugs/${data.data._id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create bug');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-surface2 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-accent mb-6">Submit New Bug</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <p role="alert" className="text-red-400">
            {error}
          </p>
        )}

        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="title">
            Bug Title <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-border text-surface text-sm rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="description">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={formData.description}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-border text-surface text-sm rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="codeSnippet">
            Code Snippet (optional)
          </label>
          <textarea
            id="codeSnippet"
            name="codeSnippet"
            rows={3}
            value={formData.codeSnippet}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-border text-surface text-sm rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="errorMessage">
            Error Message (optional)
          </label>
          <textarea
            id="errorMessage"
            name="errorMessage"
            rows={3}
            value={formData.errorMessage}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-border text-surface text-sm rounded"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-accent text-white px-4 py-2 rounded-lg hover:bg-accent2 transition disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Submit Bug Report'}
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full px-4 py-2 rounded-lg border border-border hover:bg-surface transition"
        >
          Cancel
        </button>
      </form>
    </div>
  );
}