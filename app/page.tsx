'use client';
import { useState } from 'react';

export default function Home() {
  const [documentType, setDocumentType] = useState('brief');
  const [citationStyle, setCitationStyle] = useState('bluebook');
  const [sourceTypes, setSourceTypes] = useState('cases');
  const [courtLevel, setCourtLevel] = useState('federal');
  const [jurisdiction, setJurisdiction] = useState('');
  const [rawCitations, setRawCitations] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOutput('');
    setError('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentType, citationStyle, sourceTypes, courtLevel, jurisdiction, rawCitations }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setOutput(data.output);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2">
            <span className="text-violet-400">📚</span> AI Legal Citation Formatter
          </h1>
          <p className="text-gray-400">Format and verify legal citations in Bluebook/ALWD compliant style</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Document Type</label>
              <select value={documentType} onChange={(e) => setDocumentType(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="brief">Legal Brief</option>
                <option value="memo">Legal Memorandum</option>
                <option value="letter">Attorney Letter</option>
                <option value="motion">Motion</option>
                <option value="opinion">Court Opinion</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Citation Style</label>
              <select value={citationStyle} onChange={(e) => setCitationStyle(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="bluebook">Bluebook (21st ed.)</option>
                <option value="alwd">ALWD Citation Guide</option>
                <option value="local-rules">Local Court Rules</option>
                <option value="chicago">Chicago Manual (legal footnotes)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Source Types to Format</label>
              <select value={sourceTypes} onChange={(e) => setSourceTypes(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="cases">Cases</option>
                <option value="statutes">Statutes</option>
                <option value="regulations">Regulations</option>
                <option value="secondary">Secondary Sources</option>
                <option value="mixed">Mixed / All Types</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Court Level</label>
              <select value={courtLevel} onChange={(e) => setCourtLevel(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-violet-500">
                <option value="federal">Federal (General)</option>
                <option value="circuit">Federal Circuit Court</option>
                <option value="district">Federal District Court</option>
                <option value="state-trial">State Trial Court</option>
                <option value="state-appellate">State Appellate Court</option>
                <option value="state-high">State Supreme Court</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Jurisdiction (e.g., 9th Cir., N.D. Cal., New York)</label>
            <input type="text" value={jurisdiction} onChange={(e) => setJurisdiction(e.target.value)}
              placeholder="e.g., 9th Cir., N.D. Cal., N.Y."
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Raw Citations to Format (one per line)</label>
            <textarea value={rawCitations} onChange={(e) => setRawCitations(e.target.value)}
              placeholder="Miranda v. Arizona, 384 U.S. 436 (1966)&#10;Brown v. Board of Education, 347 U.S. 483 (1954)&#10;28 U.S.C. § 1331"
              rows={5}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-violet-500 font-mono text-sm" />
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
            {loading ? 'Formatting Citations...' : 'Format & Verify Citations'}
          </button>
        </form>

        {error && <div className="mt-6 bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300">{error}</div>}

        {output && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold text-violet-400">Formatted Citations</h2>
              <button onClick={() => navigator.clipboard.writeText(output)}
                className="text-sm text-gray-400 hover:text-white bg-gray-800 px-3 py-1 rounded">Copy</button>
            </div>
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 overflow-x-auto">
              <pre className="whitespace-pre-wrap text-sm font-mono text-gray-200">{output}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
