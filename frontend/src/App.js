import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import CreateRFP from './pages/CreateRFP';
import Vendors from './pages/Vendors';
import SendRFP from './pages/SendRFP';
import Proposals from './pages/Proposals';
import Compare from './pages/Compare';
import Navbar from './components/Navbar';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<CreateRFP />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/send" element={<SendRFP />} />
        <Route path="/proposals" element={<Proposals />} />
        <Route path="/compare" element={<Compare />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
