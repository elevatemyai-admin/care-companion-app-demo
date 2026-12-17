"use client";
import React, { useState } from "react";

// Sample screen only. Nothing is sent and no access is really given.
const SEES = [
  ["Symptoms", "View only"],
  ["Medications", "View only"],
  ["PDF summary", "View and save"],
  ["Contacts", "Add and edit"],
  ["Vent", "Never"]
];

export default function Sharing({ profile }) {
  const [helpers, setHelpers] = useState([
    { id: "h1", name: "Sam", who: "Family" },
    { id: "h2", name: "Pat", who: "Neighbor" }
  ]);
  const [name, setName] = useState("");
  const [sent, setSent] = useState("");

  function invite() {
    if (!name.trim()) return;
    setHelpers([...helpers, { id: `h${Date.now()}`, name: name.trim(), who: "Sample invite" }]);
    setSent(name.trim());
    setName("");
  }

  return (
    <div>
      <h1 className="cc-display" style={{ fontSize: 24, marginBottom: 4 }}>Sharing</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: 20 }}>
        You don't have to do this alone, {profile.her}. Let someone you trust see how things are going. Your Vent stays yours.
      </p>

      <div className="cc-card" style={{ marginBottom: 20 }}>
        <div className="cc-label">What a helper can do</div>
        {SEES.map(([what, level]) => (
          <div key={what} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid var(--line)" }}>
            <span style={{ fontWeight: 600 }}>{what}</span>
            <span style={{ color: level === "Never" ? "var(--brick)" : "var(--muted)", fontWeight: level === "Never" ? 700 : 400 }}>{level}</span>
          </div>
        ))}
      </div>

      <div className="cc-card" style={{ marginBottom: 20 }}>
        <div className="cc-label">Your helpers (sample)</div>
        {helpers.map((h) => (
          <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "8px 0" }}>
            <div>
              <div style={{ fontWeight: 600 }}>{h.name}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{h.who}</div>
            </div>
            <button className="cc-btn cc-btn-ghost" onClick={() => setHelpers(helpers.filter((x) => x.id !== h.id))}>Remove</button>
          </div>
        ))}
        {helpers.length === 0 && <p style={{ color: "var(--muted)" }}>No helpers yet.</p>}
      </div>

      <div className="cc-card">
        <div className="cc-label">Invite someone</div>
        <input className="cc-input" style={{ marginBottom: 12 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Their first name (made up is fine)" />
        <button className="cc-btn cc-btn-primary" disabled={!name.trim()} onClick={invite}>Send sample invite</button>
        {sent && <p role="status" style={{ marginBottom: 0, fontSize: 14 }}>This is a sample, so nothing was sent to {sent}.</p>}
      </div>
    </div>
  );
}
