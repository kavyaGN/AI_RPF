import React, { useState } from 'react';
import api from '../api/axios';

export default function Compare() {
  const [proposalsText, setProposalsText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function compare() {
    setLoading(true);
    setResult(null);

    try {
      const proposals = JSON.parse(proposalsText);
      if (!Array.isArray(proposals)) throw new Error("JSON must be an array");

      const res = await api.post('/rfp/1/compare', { proposals });
      setResult(res.data);
    } catch (e) {
      alert(`Error: ${e.message || 'Check console for details'}`);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Compare Proposals</h2>
      <p>Paste proposals JSON array (example below):</p>
      <textarea
        value={proposalsText}
        onChange={e => setProposalsText(e.target.value)}
        rows={10}
        cols={80}
        placeholder={`[
  {"vendor": "Vendor A", "price": 10000, "features": ["feature1","feature2"]},
  {"vendor": "Vendor B", "price": 9500, "features": ["feature1","feature3"]}
]`}
      />
      <br />
      <button onClick={compare} disabled={loading}>
        {loading ? 'Comparing...' : 'Compare'}
      </button>

      {result && (
        <div style={{ marginTop: 20 }}>
          <h3>AI Result</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
