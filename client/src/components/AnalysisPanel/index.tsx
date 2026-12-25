import { useState } from 'react';

const sections = [
  { id: 'rootCauses', label: 'Root Causes', empty: 'No root causes returned.' },
  { id: 'debuggingSteps', label: 'Debugging Steps', empty: 'No debugging steps returned.' },
  { id: 'suggestedFixes', label: 'Suggested Fixes', empty: 'No suggested fixes returned.' },
  { id: 'recommendations', label: 'Recommendations', empty: 'No recommendations returned.' },
  { id: 'testCases', label: 'Test Cases', empty: 'No test cases returned.' }
];

export default function AnalysisPanel({ analysis, onClose }) {
  const [activeSection, setActiveSection] = useState('overview');

  if (!analysis) return null;

  const selectedSection = sections.find((section) => section.id === activeSection);
  const items = selectedSection ? analysis[selectedSection.id] : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black bg-opacity-75 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="analysis-title"
        className="max-h-full w-full max-w-3xl overflow-y-auto rounded-xl bg-surface2 p-6 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="analysis-title" className="text-2xl font-bold text-accent">AI Analysis</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close analysis"
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2 border-b border-border pb-2">
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            aria-pressed={activeSection === 'overview'}
            className={`border-b-2 px-3 py-2 text-sm font-medium ${
              activeSection === 'overview' ? 'border-accent text-accent' : 'border-transparent text-gray-400'
            }`}
          >
            Overview
          </button>
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
              aria-pressed={activeSection === section.id}
              className={`border-b-2 px-3 py-2 text-sm font-medium ${
                activeSection === section.id ? 'border-accent text-accent' : 'border-transparent text-gray-400'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>

        {activeSection === 'overview' ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-surface p-4">
              <h3 className="mb-2 font-semibold">Analysis</h3>
              <p className="text-sm text-gray-300">{analysis.title}</p>
            </div>
            <div className="rounded-lg bg-surface p-4">
              <h3 className="mb-2 font-semibold">Severity</h3>
              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  analysis.severity === 'Critical' ? 'bg-red-600 text-white' :
                  analysis.severity === 'High' ? 'bg-orange-500 text-white' :
                  analysis.severity === 'Medium' ? 'bg-yellow-500 text-gray-900' :
                  'bg-green-600 text-white'
                }`}
              >
                {analysis.severity}
              </span>
            </div>
            <div className="rounded-lg bg-surface p-4">
              <h3 className="mb-2 font-semibold">Explanation</h3>
              <p className="whitespace-pre-wrap text-sm text-gray-300">{analysis.explanation}</p>
            </div>
          </div>
        ) : (
          <ul className="space-y-2">
            {items?.length ? items.map((item, index) => (
              <li key={`${activeSection}-${index}`} className="rounded-lg bg-surface p-3 text-sm">
                {item}
              </li>
            )) : (
              <li className="text-gray-400">{selectedSection?.empty}</li>
            )}
          </ul>
        )}
      </section>
    </div>
  );
}
