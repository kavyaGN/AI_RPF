import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav style={{ padding: 12, background: '#eee' }}>
      <Link to="/" style={{ marginRight: 12 }}>Create RFP</Link>
      <Link to="/vendors" style={{ marginRight: 12 }}>Vendors</Link>
      <Link to="/send" style={{ marginRight: 12 }}>Send RFP</Link>
      <Link to="/proposals" style={{ marginRight: 12 }}>Proposals</Link>
      <Link to="/compare">Compare</Link>
    </nav>
  );
}
