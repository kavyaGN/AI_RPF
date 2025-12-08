import React, { useEffect, useState } from "react";
import api from "../api/axios";

export default function SendRFP() {
  const [vendors, setVendors] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  // Load vendor list
  async function loadVendors() {
    try {
      const res = await api.get("/vendors");  // ✅ correct endpoint
      setVendors(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load vendors");
    }
  }

  async function sendRFP() {
    if (!selectedVendor) return alert("Select a vendor");

    const vendor = vendors.find(v => v.id == selectedVendor);

    try {
      await api.post("/email/send", {
        to: vendor.email,
        subject,
        text: message,
      });

      alert("RFP Sent Successfully!");
    } catch (err) {
      console.error(err);
      alert("Sending failed: " + err.message);
    }
  }

  useEffect(() => {
    loadVendors();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Send RFP</h2>

      <h3>Select Vendor</h3>
      <select
        value={selectedVendor}
        onChange={(e) => setSelectedVendor(e.target.value)}
      >
        <option value="">-- Select Vendor --</option>

        {vendors.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name} ({v.email})
          </option>
        ))}
      </select>

      <h3 style={{ marginTop: 20 }}>Subject</h3>
      <input
        style={{ width: "100%", padding: 6 }}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />

      <h3 style={{ marginTop: 20 }}>Message</h3>
      <textarea
        rows={5}
        style={{ width: "100%", padding: 6 }}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <button style={{ marginTop: 20 }} onClick={sendRFP}>
        Send RFP
      </button>
    </div>
  );
}
