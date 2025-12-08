import React, { useState } from 'react';
import api from '../api/axios';

export default function CreateRFP() {
  const [text, setText] = useState('');
  const [structured, setStructured] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate() {
    if (!text) return alert('Enter request text');
    setLoading(true);
    setStructured(null);

    try {
      const res = await api.post('/rfp/generate', { text });
      setStructured(res.data.structured);
    } catch (e) {
      alert(e?.response?.data?.error || e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Create RFP</h2>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        rows={8}
        cols={80}
        placeholder="Enter RFP description here..."
      />
      <br />
      <button onClick={handleGenerate} disabled={loading}>
        {loading ? 'Generating...' : 'Generate'}
      </button>

      {structured && (
        <div style={{ marginTop: 20 }}>
          <h3>Structured RFP</h3>
          <pre>{JSON.stringify(structured, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
