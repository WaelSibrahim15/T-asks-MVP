"use client";

import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [deadline, setDeadline] = useState("");
  const [hours, setHours] = useState<number>(10);
  const [weeks, setWeeks] = useState<number>(0);
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setPlan(null);

    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic,
        deadline: deadline || undefined,
        hours,
        weeks
      })
    });

    const data = await res.json();
    setPlan(data);
    setLoading(false);
  }

  return (
    <main style={{ maxWidth: 900, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 28, fontWeight: 700 }}>Action Plan Generator</h1>

      <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Type a topic (e.g., Launch a podcast)"
          style={{ padding: 12, fontSize: 16 }}
        />

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <label>Deadline (optional):</label>
          <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <label style={{ marginLeft: 10 }}>Hours:</label>
          <input
            type="number"
            min={1}
            max={80}
            value={hours}
            onChange={(e) => setHours(parseInt(e.target.value || "10", 10))}
            style={{ width: 60 }}
          />
          <label style={{ marginLeft: 5 }}>Week:</label>
          <input
            type="number"
            min={0}
            max={52}
            value={weeks}
            onChange={(e) => setWeeks(parseInt(e.target.value || "0", 10))}
            style={{ width: 60 }}
          />
        </div>


        <button
          onClick={generate}
          disabled={!topic.trim() || loading}
          style={{ padding: 12, fontSize: 16, cursor: "pointer" }}
        >
          {loading ? "Generating..." : "Generate Plan"}
        </button>
      </div>

      {plan && (
        <section style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>{plan.topic}</h2>
          <p><b>Goal:</b> {plan.goal}</p>

          <h3 style={{ marginTop: 16 }}>Timeline</h3>
          <p>
            <b>Start:</b> {plan.startDate}
            {plan.deadline ? <> • <b>Deadline:</b> {plan.deadline}</> : null}
          </p>

          {plan.phases.map((p: any) => (
            <div key={p.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginTop: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <b>{p.name}</b>
                <span>{p.start} → {p.end}</span>
              </div>
              <p style={{ marginTop: 6 }}>{p.summary}</p>

              {p.tasks.map((t: any) => (
                <div key={t.id} style={{ marginTop: 10, paddingLeft: 8 }}>
                  <div><b>{t.title}</b> <span style={{ opacity: 0.7 }}>({t.start} → {t.end})</span></div>
                  <div style={{ opacity: 0.9 }}><i>Outcome:</i> {t.outcome}</div>
                  <ul>
                    {t.subtasks.map((s: any, i: number) => (
                      <li key={i}>{s.title} — <span style={{ opacity: 0.8 }}>{s.doneDefinition}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}

          <h3 style={{ marginTop: 16 }}>Milestones</h3>
          <ul>
            {plan.milestones.map((m: any, i: number) => (
              <li key={i}>{m.title} — <b>{m.date}</b></li>
            ))}
          </ul>

          <h3 style={{ marginTop: 16 }}>Risks</h3>
          <ul>
            {plan.risks.map((r: any, i: number) => (
              <li key={i}><b>{r.risk}</b> — {r.mitigation}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
