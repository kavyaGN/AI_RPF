import React, { useState } from 'react';
import api from '../api/axios';

export default function Proposals() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchEmails() {
    setLoading(true);
    setError(null); // reset previous errors
    try {
      const res = await api.post('/email/fetch'); // make sure this path matches your backend
      if (res.data && Array.isArray(res.data.messages)) {
        setMessages(res.data.messages);
      } else {
        setMessages([]);
        setError('Unexpected response from server');
      }
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to fetch emails');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Proposals (Vendor replies)</h2>
      <button onClick={fetchEmails} disabled={loading}>
        {loading ? 'Fetching...' : 'Fetch new emails'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!loading && messages.length === 0 && !error && <p>No new messages</p>}

      {messages.map((m, i) => (
        <div key={i} style={{ border: '1px solid #ddd', margin: 8, padding: 8 }}>
          <b>From:</b> {m.from} <br />
          <b>Subject:</b> {m.subject} <br />
          <b>Parsed proposal:</b>
          <pre>{JSON.stringify(m.parsedProposal, null, 2)}</pre>
        </div>
      ))}
    </div>
  );
}
