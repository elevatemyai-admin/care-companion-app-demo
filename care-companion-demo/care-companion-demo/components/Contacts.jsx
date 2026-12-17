"use client";
import React, { useState } from "react";
import { saveKey } from "../lib/storage";
import { todayStr, fmtDate, fmtTime, uid } from "../lib/format";

const EMPTY_PERSON = { name: "", specialty: "", office: "", phone: "", address: "", notes: "" };
const PERSON_FIELDS = [
  ["name", "Name", "e.g. Dr. Rivera"],
  ["specialty", "Specialty", "e.g. Primary care, Physical therapy"],
  ["office", "Office or clinic", ""],
  ["phone", "Phone", ""],
  ["address", "Address", ""],
  ["notes", "Notes", "e.g. Ask for the nurse line after hours"]
];

export default function Contacts({ contacts, setContacts, appointments, setAppointments }) {
  const [person, setPerson] = useState(null); // the doctor being added or edited
  const [visit, setVisit] = useState(null); // the appointment being added or edited

  async function store(list, setList, key, item) {
    const next = item.id ? list.map((x) => (x.id === item.id ? item : x)) : [...list, { ...item, id: uid() }];
    setList(next);
    await saveKey(key, next);
  }
  async function savePerson() {
    await store(contacts, setContacts, "contacts", person);
    setPerson(null);
  }
  async function saveVisit() {
    await store(appointments, setAppointments, "appointments", visit);
    setVisit(null);
  }

  const who = (id) => contacts.find((c) => c.id === id);
  const sorted = [...appointments].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const upcoming = sorted.filter((a) => a.date >= todayStr());
  const past = sorted.filter((a) => a.date < todayStr()).reverse();

  function visitForm() {
    const set = (k) => (e) => setVisit({ ...visit, [k]: e.target.value });
    return (
      <div className="cc-card" style={{ marginBottom: 10 }}>
        <label className="cc-label">With</label>
        <select className="cc-input" style={{ marginBottom: 12 }} value={visit.contactId} onChange={set("contactId")}>
          {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <label className="cc-label">Appointment type</label>
        <input className="cc-input" style={{ marginBottom: 12 }} value={visit.type} onChange={set("type")} placeholder="e.g. Checkup, Follow-up, Lab work" />
        <label className="cc-label">Date</label>
        <input type="date" className="cc-input" style={{ marginBottom: 12 }} value={visit.date} onChange={set("date")} />
        <label className="cc-label">Time</label>
        <input type="time" className="cc-input" style={{ marginBottom: 12 }} value={visit.time} onChange={set("time")} />
        <label className="cc-label">Notes</label>
        <input className="cc-input" style={{ marginBottom: 16 }} value={visit.notes} onChange={set("notes")} placeholder="What to bring or ask" />
        <div style={{ display: "flex", gap: 10 }}>
          <button className="cc-btn cc-btn-primary" disabled={!visit.type.trim() || !visit.date} onClick={saveVisit}>Save appointment</button>
          <button className="cc-btn cc-btn-ghost" onClick={() => setVisit(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  function personForm() {
    return (
      <div className="cc-card" style={{ marginBottom: 10 }}>
        {PERSON_FIELDS.map(([key, label, hint]) => (
          <div key={key} style={{ marginBottom: 12 }}>
            <label className="cc-label">{label}</label>
            <input className="cc-input" value={person[key]} placeholder={hint} onChange={(e) => setPerson({ ...person, [key]: e.target.value })} />
          </div>
        ))}
        <div style={{ display: "flex", gap: 10 }}>
          <button className="cc-btn cc-btn-primary" disabled={!person.name.trim()} onClick={savePerson}>Save doctor</button>
          <button className="cc-btn cc-btn-ghost" onClick={() => setPerson(null)}>Cancel</button>
        </div>
      </div>
    );
  }

  function visitCard(a) {
    if (visit && visit.id === a.id) return <React.Fragment key={a.id}>{visitForm()}</React.Fragment>;
    const c = who(a.contactId);
    return (
      <div key={a.id} className="cc-card" style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 600 }}>{a.type}</div>
            <div className="cc-mono" style={{ fontSize: 12, color: "var(--muted)" }}>{fmtDate(a.date)}{a.time ? ` · ${fmtTime(a.time)}` : ""}</div>
            {c && <div style={{ fontSize: 14, marginTop: 6 }}>{c.name}{c.specialty ? `, ${c.specialty}` : ""}</div>}
            {a.notes && <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{a.notes}</div>}
          </div>
          <button className="cc-btn cc-btn-ghost" onClick={() => setVisit({ ...a })}>Edit</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="cc-display" style={{ fontSize: 24, marginBottom: 4 }}>Contacts</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: 20 }}>
        Doctors and appointments in one place, so nobody has to hunt for a number. Everyone here is made up.
      </p>

      <div className="cc-label">Coming up</div>
      {upcoming.map(visitCard)}
      {upcoming.length === 0 && <p style={{ color: "var(--muted)" }}>Nothing scheduled.</p>}
      {visit && !visit.id ? visitForm() : (
        <button className="cc-btn cc-btn-primary" style={{ marginBottom: 24 }} disabled={contacts.length === 0}
          onClick={() => setVisit({ contactId: contacts[0].id, type: "", date: todayStr(), time: "09:00", notes: "" })}>
          Add an appointment
        </button>
      )}

      <div className="cc-label">Doctors and care team</div>
      {contacts.map((c) => (person && person.id === c.id ? <React.Fragment key={c.id}>{personForm()}</React.Fragment> : (
        <div key={c.id} className="cc-card" style={{ marginBottom: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
            <div>
              <div style={{ fontWeight: 600 }}>{c.name}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{[c.specialty, c.office].filter(Boolean).join(" · ")}</div>
              {c.phone && <div style={{ fontSize: 14, marginTop: 6 }}>{c.phone}</div>}
              {c.address && <div style={{ fontSize: 14 }}>{c.address}</div>}
              {c.notes && <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>{c.notes}</div>}
            </div>
            <button className="cc-btn cc-btn-ghost" onClick={() => setPerson({ ...c })}>Edit</button>
          </div>
        </div>
      )))}
      {person && !person.id ? personForm() : (
        <button className="cc-btn cc-btn-primary" onClick={() => setPerson({ ...EMPTY_PERSON })}>Add a doctor</button>
      )}

      {past.length > 0 && (
        <>
          <div className="cc-label" style={{ marginTop: 24 }}>Past appointments</div>
          {past.map(visitCard)}
        </>
      )}
    </div>
  );
}
