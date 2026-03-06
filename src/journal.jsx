import { useState, useEffect } from "react";
import "./Journal.css";

// ── DATA ────────────────────────────────────────────────────────
const COURSES = [
  "Operating Systems",
  "Intro to Cybersecurity",
  "Numerical Methods",
  "Data Management",
  "CS Innovation & New Tech",
];

const TOTAL_WEEKS = 13;

const REFLECTION_PROMPTS = [
  "If I had to teach this week's hardest concept to a friend, what would I say?",
  "What would I do differently if I had this week again?",
  "Which moment this week felt like genuine understanding — not just completion?",
  "Where did I rely on AI when I should have struggled more?",
  "What's the one thing I'm most confident I could explain in an exam right now?",
  "Did I start work before the pressure hit, or did a deadline drag me in?",
  "What surprised me — something that challenged my assumptions?",
  "If I had one extra study hour next week, what would I use it on?",
];

const INTEGRITY_CHECKS = [
  "I made a genuine first attempt before asking AI for help",
  "I can explain everything I studied in my own words",
  "I tested my recall — I didn't just re-read the material",
  "I started this week's work before the pressure hit",
  "My AI use built my understanding, not bypassed it",
  "I updated my journal within 2 days of the week ending",
];

const blankEntry = () => ({
  concepts: "", clicked: "", fuzzy: "",
  ai_use: "", ai_ratio: "mixed",
  strategies: "", review: "",
  skill: "", aha: "",
  independent: "", next_goal: "",
  courses: [], confidence: 0,
  saved: false, savedAt: null,
});

const WEEK1 = {
  concepts: "Data modelling in Power BI — creating table relationships in Model view using a Regions lookup table. Also revisited the distinction between Power Query transformations and DAX calculated columns after getting them mixed up in an earlier session.",
  clicked: "The relationship between fact tables and lookup tables finally clicked when I thought of it like a SQL JOIN. The one-to-many direction made visual sense once I could see it in Model view.",
  fuzzy: "Still not fully confident knowing instinctively when to use a DAX measure vs a calculated column. I know the rule in theory but applying it without thinking needs more practice.",
  ai_use: "Asked Claude to quiz me on DAX measures vs calculated columns rather than just explain the difference. The back-and-forth made it stick much better than reading an explanation would have.",
  ai_ratio: "with-ai",
  strategies: "Drawing the table relationships on paper before building them in Power BI — seeing it visually first made Model view far less confusing.",
  review: "Need more CALCULATE() practice with complex filter arguments before moving on to SQL.",
  skill: "I can now explain the difference between a fact table and a dimension/lookup table, and why relationship direction matters for filter propagation.",
  aha: "Realising that Power BI table relationships work the same way as SQL JOINs — two separate things I had been learning suddenly collapsed into one concept.",
  independent: "Built the Regions table relationship in Model view myself before checking. Got the direction right on the first attempt.",
  next_goal: "Start SQL fundamentals: SELECT, FROM, WHERE — write at least 10 practice queries by end of next week.",
  courses: ["Data Management"],
  confidence: 4,
  saved: true,
  savedAt: "5 Mar 2026",
};

// ── HELPERS ─────────────────────────────────────────────────────
function weekStartDate(weekIndex) {
  const d = new Date(2026, 6, 1);
  d.setDate(d.getDate() + weekIndex * 7);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function SectionLabel({ text }) {
  return (
    <div className="section-label">
      <span>{text}</span>
      <div className="section-label-line" />
    </div>
  );
}

function FieldGroup({ label, hint, children }) {
  return (
    <div className="field-group">
      <span className="field-label">{label}</span>
      {hint && <span className="field-hint">{hint}</span>}
      {children}
    </div>
  );
}

// ── TABS ────────────────────────────────────────────────────────
const TABS = [
  { id: "write",          label: "✦  Write"          },
  { id: "track",          label: "◎  Track"          },
  { id: "history",        label: "⊟  History"        },
  { id: "accountability", label: "◈  Accountability" },
];

// ── MAIN COMPONENT ──────────────────────────────────────────────
export default function LearningJournal() {
  const [tab, setTab]             = useState("write");
  const [week, setWeek]           = useState(1);
  const [entries, setEntries]     = useState(() => {
    const saved = localStorage.getItem("journal_entries");
    return saved ? JSON.parse(saved) : { 1: WEEK1 };
  });
  const [checks, setChecks]       = useState({});
  const [saveFlash, setSaveFlash] = useState(false);
  const [copied, setCopied]       = useState(null);
  const [syntheses, setSyntheses] = useState({});

  useEffect(() => {
    localStorage.setItem("journal_entries", JSON.stringify(entries));
  }, [entries]);

  const entry = entries[week] || blankEntry();

  function update(field, value) {
    setEntries(prev => ({
      ...prev,
      [week]: { ...(prev[week] || blankEntry()), [field]: value },
    }));
  }

  function toggleCourse(c) {
    const list = entry.courses || [];
    update("courses", list.includes(c) ? list.filter(x => x !== c) : [...list, c]);
  }

  function saveEntry() {
    const now = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    setEntries(prev => ({
      ...prev,
      [week]: { ...(prev[week] || blankEntry()), saved: true, savedAt: now },
    }));
    setSaveFlash(true);
    setTimeout(() => setSaveFlash(false), 2200);
  }

  function addNewWeek() {
    const next = Math.max(...Object.keys(entries).map(Number), 0) + 1;
    if (next <= TOTAL_WEEKS) {
      setEntries(prev => ({ ...prev, [next]: blankEntry() }));
      setWeek(next);
    }
  }

  const savedEntries = Object.values(entries).filter(e => e.saved);
  const savedCount   = savedEntries.length;
  const avgConf      = savedEntries.length
    ? (savedEntries.map(e => e.confidence).reduce((a, b) => a + b, 0) / savedEntries.length).toFixed(1)
    : "—";
  const streak = (() => {
    let s = 0;
    for (let w = week; w >= 1; w--) { if (entries[w]?.saved) s++; else break; }
    return s;
  })();

  const confWords = ["—", "struggling", "finding my feet", "getting there", "solid", "confident"];

  const aiPillClass = (v) => {
    if (entry.ai_ratio !== v) return "ai-pill";
    if (v === "with-ai")      return "ai-pill active-ai";
    if (v === "no-ai")        return "ai-pill active-independent";
    return "ai-pill active-mixed";
  };

  // ── RENDER ───────────────────────────────────────────────────
  return (
    <div className="journal-root">
      <div className="journal-inner">

        {/* HEADER */}
        <div className="journal-header">
          <div>
            <h1 className="journal-title">
              Learning <em>Journal</em>
            </h1>
            <p className="journal-subtitle">
              CS &amp; Technology · 3rd Year · Semester 2026
            </p>
          </div>
          <div className="tabs">
            {TABS.map(t => (
              <button
                key={t.id}
                className={`tab-btn ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ══ WRITE TAB ══════════════════════════════════════════ */}
        {tab === "write" && (
          <div>
            <div className="week-bar">
              <button className="week-nav-btn" onClick={() => setWeek(w => Math.max(1, w - 1))}>‹</button>
              <span className="week-title">Week {week}</span>
              <span className="week-date">w/c {weekStartDate(week - 1)}</span>
              <button className="week-nav-btn" onClick={() => setWeek(w => Math.min(TOTAL_WEEKS, w + 1))}>›</button>
              <button className="new-week-btn" onClick={addNewWeek}>+ New week</button>
            </div>

            <SectionLabel text="Courses this week" />
            <div className="course-tags">
              {COURSES.map(c => (
                <button
                  key={c}
                  className={`course-tag ${(entry.courses || []).includes(c) ? "active" : ""}`}
                  onClick={() => toggleCourse(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="entry-grid">

              <FieldGroup label="Concepts I worked on" hint="Topics, lectures, problems — be specific">
                <textarea rows={3} value={entry.concepts} onChange={e => update("concepts", e.target.value)} placeholder="e.g. Process scheduling in OS, SQL JOINs in Data Management..." />
              </FieldGroup>

              <div className="two-col">
                <FieldGroup label="What clicked">
                  <textarea rows={3} value={entry.clicked} onChange={e => update("clicked", e.target.value)} placeholder="What made sense this week?" />
                </FieldGroup>
                <FieldGroup label="Still fuzzy">
                  <textarea rows={3} value={entry.fuzzy} onChange={e => update("fuzzy", e.target.value)} placeholder="What still needs more work?" />
                </FieldGroup>
              </div>

              <FieldGroup label="How I used AI to learn" hint="Describe the interaction — not just 'I asked Claude'">
                <textarea rows={3} value={entry.ai_use} onChange={e => update("ai_use", e.target.value)} placeholder="e.g. Asked Claude to quiz me on X rather than explain it..." />
                <div className="ai-ratio-row">
                  <span className="ai-ratio-label">This week was:</span>
                  {[["with-ai", "↑ Heavy AI use"], ["no-ai", "↑ Independent"], ["mixed", "~ Mixed"]].map(([v, l]) => (
                    <button key={v} className={aiPillClass(v)} onClick={() => update("ai_ratio", v)}>{l}</button>
                  ))}
                </div>
              </FieldGroup>

              <div className="two-col">
                <FieldGroup label="Study strategies that worked">
                  <textarea rows={3} value={entry.strategies} onChange={e => update("strategies", e.target.value)} placeholder="Techniques, timing, environment..." />
                </FieldGroup>
                <FieldGroup label="What to review or practise more">
                  <textarea rows={3} value={entry.review} onChange={e => update("review", e.target.value)} placeholder="Specific gaps to fill next week..." />
                </FieldGroup>
              </div>

              <FieldGroup label="One specific skill I developed" hint={'Be concrete — "I can now explain X in my own words"'}>
                <textarea rows={2} value={entry.skill} onChange={e => update("skill", e.target.value)} placeholder="I can now explain..." />
              </FieldGroup>

              <FieldGroup label="✦  Aha moments & breakthroughs" hint="The moments worth remembering">
                <textarea className="aha" rows={3} value={entry.aha} onChange={e => update("aha", e.target.value)} placeholder="The moment something suddenly made sense..." />
              </FieldGroup>

              <div className="two-col">
                <FieldGroup label="When I worked independently" hint="No AI — first attempts, solo problem-solving">
                  <textarea rows={3} value={entry.independent} onChange={e => update("independent", e.target.value)} placeholder="Problems I tried before asking for help..." />
                </FieldGroup>
                <FieldGroup label="Learning goal for next week" hint="One specific, actionable target">
                  <textarea rows={3} value={entry.next_goal} onChange={e => update("next_goal", e.target.value)} placeholder="By next Friday I will have..." />
                </FieldGroup>
              </div>

              <FieldGroup label="Confidence this week" hint="How well do you feel you understood the material?">
                <div className="confidence-row">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      key={n}
                      className={`conf-dot ${entry.confidence >= n ? "filled" : ""}`}
                      onClick={() => update("confidence", n)}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="conf-word">{confWords[entry.confidence] || "not rated"}</span>
                </div>
              </FieldGroup>

              <div className="save-row">
                <button className="save-btn" onClick={saveEntry}>Save entry</button>
                {saveFlash && <span className="save-flash">✓ Saved</span>}
                {entry.saved && !saveFlash && <span className="save-date">Last saved {entry.savedAt}</span>}
              </div>

            </div>
          </div>
        )}

        {/* ══ TRACK TAB ══════════════════════════════════════════ */}
        {tab === "track" && (
          <div>
            <div className="stats-row">
              {[["Entries written", savedCount], ["Week streak", streak], ["Avg confidence", avgConf]].map(([label, val]) => (
                <div key={label} className="stat-card">
                  <div className="stat-number">{val}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>

            {streak >= 2 && (
              <div className="streak-banner">
                <span className="streak-number">{streak}</span>
                <span className="streak-text">
                  <strong>{streak}-week streak.</strong><br />
                  Consistency is the habit you said you wanted to build.
                </span>
              </div>
            )}

            <SectionLabel text="Semester overview — 13 weeks" />
            <div className="week-grid">
              {Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1).map(w => (
                <div
                  key={w}
                  className={`week-cell ${entries[w]?.saved ? "done" : ""}`}
                  onClick={() => { setWeek(w); setTab("write"); }}
                >
                  {entries[w]?.saved ? "✓" : null}
                  <span className="week-cell-label">W{w}</span>
                </div>
              ))}
            </div>

            <div className="divider" />

            <SectionLabel text="Monthly synthesis" />
            {[
              { month: "March", weeks: "1–4", prompt: "What patterns are emerging in what I find hard vs easy? Am I starting earlier than before?" },
              { month: "April", weeks: "5–8", prompt: "What has genuinely changed in how I study compared to Week 1?" },
              { month: "May",   weeks: "9–13", prompt: "What skills can I point to that I've visibly built since the start of semester?" },
            ].map(({ month, weeks, prompt }) => (
              <div key={month} className="synthesis-card">
                <div className="synthesis-title">{month} — Weeks {weeks}</div>
                <div className="synthesis-prompt-label">Reflection prompt</div>
                <div className="synthesis-prompt-text">{prompt}</div>
                <textarea rows={4} value={syntheses[month] || ""} onChange={e => setSyntheses(p => ({ ...p, [month]: e.target.value }))} placeholder={`Your ${month} synthesis...`} />
              </div>
            ))}
          </div>
        )}

        {/* ══ HISTORY TAB ════════════════════════════════════════ */}
        {tab === "history" && (
          <div>
            <SectionLabel text="All saved entries" />
            {Object.entries(entries)
              .filter(([, e]) => e.saved)
              .sort((a, b) => Number(b[0]) - Number(a[0]))
              .map(([w, e]) => (
                <div key={w} className="history-card" onClick={() => { setWeek(Number(w)); setTab("write"); }}>
                  <div className="history-card-top">
                    <span className="history-week">Week {w}</span>
                    <span className="history-date">{e.savedAt}</span>
                  </div>
                  {e.concepts && <div className="history-concepts">{e.concepts}</div>}
                  {e.aha && <div className="history-aha">✦ {e.aha.slice(0, 120)}{e.aha.length > 120 ? "…" : ""}</div>}
                  <div className="history-tags">
                    {(e.courses || []).map(c => <span key={c} className="history-tag">{c}</span>)}
                    {e.confidence > 0 && <span className="history-tag">confidence {e.confidence}/5</span>}
                    {e.ai_ratio && <span className="history-tag">{e.ai_ratio}</span>}
                  </div>
                </div>
              ))}
            {savedCount === 0 && <p className="empty-state">No entries saved yet. Head to ✦ Write to create your first one.</p>}
          </div>
        )}

        {/* ══ ACCOUNTABILITY TAB ═════════════════════════════════ */}
        {tab === "accountability" && (
          <div>
            <SectionLabel text={`Weekly integrity check — Week ${week}`} />
            <div className="accountability-card">
              <p className="card-title">Before closing this week's entry, confirm:</p>
              <div className="checklist">
                {INTEGRITY_CHECKS.map((item, i) => {
                  const key = `${week}-${i}`;
                  const on  = !!checks[key];
                  return (
                    <div key={i} className="check-item" onClick={() => setChecks(p => ({ ...p, [key]: !p[key] }))}>
                      <div className={`check-box ${on ? "checked" : ""}`}>{on ? "✓" : ""}</div>
                      <span className={`check-text ${on ? "done" : ""}`}>{item}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="divider" />

            <SectionLabel text="Reflection prompts" />
            <div className="accountability-card">
              <p className="card-title">Click any prompt to copy it to your clipboard</p>
              <div className="prompt-list">
                {REFLECTION_PROMPTS.map((p, i) => (
                  <div
                    key={i}
                    className={`prompt-item ${copied === i ? "copied" : ""}`}
                    onClick={() => { navigator.clipboard?.writeText(p); setCopied(i); setTimeout(() => setCopied(null), 1500); }}
                  >
                    {copied === i ? "✓ Copied!" : `${i + 1}.  ${p}`}
                  </div>
                ))}
              </div>
            </div>

            <div className="divider" />

            <SectionLabel text="Before each exam — review your journal for" />
            <div className="accountability-card accent-left">
              <div className="numbered-list">
                {[
                  "Every 'still fuzzy' note — your highest-yield revision targets",
                  "All aha moments — how you actually learn, not just what you learned",
                  "Confidence scores — low-scoring weeks tell you where to double down",
                  "Next-week goals you set — did you follow through on them?",
                  "AI use entries — make sure you can do all of it without AI now",
                ].map((item, i) => (
                  <div key={i} className="numbered-item">
                    <div className="numbered-badge">{i + 1}</div>
                    <span className="numbered-text">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <SectionLabel text="Reminder schedule" />
            <div className="accountability-card tinted">
              <div className="reminder-list">
                {[
                  ["Every Sunday evening",       "Write or update your weekly entry"],
                  ["First Sunday of each month", "Write your monthly synthesis in the Track tab"],
                  ["One week before each exam",  "Read through your full journal for that module"],
                  ["End of semester",            "Read your Week 1 entry and compare it to now"],
                ].map(([when, what]) => (
                  <div key={when} className="reminder-item">
                    📅 <strong>{when}</strong> — {what}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}