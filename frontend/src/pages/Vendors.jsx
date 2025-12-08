import React, { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await api.get('/vendors'); // no /api here
      setVendors(res.data);
    } catch (e) {
      console.error(e);
      alert('Error loading vendors');
    } finally {
      setLoading(false);
    }
  }

  async function addVendor() {
    if (!name || !email) return alert('Enter all fields');
    setLoading(true);

    try {
      await api.post('/vendors', { name, email }); // no /api here
      alert('Vendor added');
      setName('');
      setEmail('');
      load();
    } catch (e) {
      alert(e?.response?.data?.error || e.message);
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Vendors</h2>
      <input
        placeholder="Vendor Name"
        value={name}
        onChange={e => setName(e.target.value)}
        style={{ marginRight: 8 }}
      />
      <input
        placeholder="Vendor Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ marginRight: 8 }}
      />
      <button onClick={addVendor} disabled={loading}>
        {loading ? 'Processing...' : 'Add Vendor'}
      </button>

      <h3 style={{ marginTop: 20 }}>Vendor List</h3>
      <ul>
        {vendors.map(v => (
          <li key={v.id}>{v.name} - {v.email}</li>
        ))}
      </ul>
    </div>
  );
}
