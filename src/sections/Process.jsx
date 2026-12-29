import House, { Check } from "../ui/House";
import { useSeen } from "../lib/hooks";

const STEPS = [
  { tone: "amber", tag: "Free, 30 minutes", title: "Audit", items: ["How your leads are answered today", "Where follow-up stops", "What to fix first, and why"], out: "Clear next steps, whether or not you hire us." },
  { tone: "orange", tag: "Before we start", title: "Plan", items: ["Agree exactly what we take over", "Work in the tools you already use", "Choose the numbers we'll be judged on"], out: "A written scope and price before you commit." },
  { tone: "blue", tag: "Launch", title: "Take over", items: ["Set up the process and scripts", "Train the team on your business", "Start running the daily work"], out: "The work gets done without you chasing it." },
  { tone: "green", tag: "Ongoing", title: "Report and improve", items: ["Regular reports on the agreed numbers", "Quality checks on calls and follow-up", "Fix what isn't working"], out: "You always know what's happening." },
];

const Head = ({ t, p, good }) => <div className="ui-head"><b>{t}</b><span className={`pill ${good ? "good" : ""}`}>{p}</span></div>;
const CARDS = [
  <><Head t="Audit notes" p="30 minutes" /><ul className="rows">{[["Web leads", "Answered the next day", "Fix first", "hot"], ["Old leads", "No follow-up after a week", "Fix first", "hot"], ["Buyers list", "In good shape", "Keep", "ok"]].map(([a, b, c, k]) => <li key={a}><span><b>{a}</b><small>{b}</small></span><em className={k}>{c}</em></li>)}</ul></>,
  <><Head t="Who does what" p="Agreed" good /><div className="duo"><div><small>You keep</small><p>Your offers</p><p>Your prices</p><p>Your deals</p></div><div><small>We run</small><p><Check tone="orange" />Seller calls</p><p><Check tone="orange" />Follow-up</p><p><Check tone="orange" />CRM</p><p><Check tone="orange" />Buyers list</p></div></div></>,
  <><Head t="Today's leads" p="Live" good /><div className="board">{[["New", ["9 Cedar Ct"]], ["Contacted", ["51 Elm Ave", "14 Birch Ln"]], ["Appointment", ["128 Maple St"]]].map(([h, c]) => <div key={h}><small>{h}</small>{c.map((x) => <p key={x}><House tone={h === "Appointment" ? "green" : "blue"} />{x}</p>)}</div>)}</div></>,
  <><Head t="Weekly report" p="This week" /><div className="report"><small>Follow-ups done on time</small><div className="rep-bars">{[52, 61, 58, 72, 80, 88].map((h, i) => <i key={i} style={{ "--h": `${h}%` }} />)}</div></div><ul className="rows"><li><span><b>Fixed this week</b><small>Second call now goes out the same day</small></span><em className="ok">Done</em></li></ul></>,
];

function Step({ s, i }) {
  const [ref, seen] = useSeen("0px 0px -28% 0px");
  return (
    <li ref={ref} className={`step ${seen ? "in" : ""}`}>
      <div className="step-card"><div className="ui">{CARDS[i]}</div><p className="example">Example</p></div>
      <span className="step-dot"><House tone={s.tone} /></span>
      <div className="step-text">
        <p className="tag">{s.tag}</p>
        <h3>{s.title}</h3>
        <ul className="dash">{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className={`out c-${s.tone}`}><b>What you get</b>{s.out}</p>
      </div>
    </li>
  );
}

export default function Process() {
  return (
    <section className="sec deep" id="process">
      <div className="wrap">
        <h2>How we take over.</h2>
        <p className="lead">Four steps, starting with a free call. You keep every decision about your deals.</p>
        <ol className="steps">{STEPS.map((s, i) => <Step key={s.title} s={s} i={i} />)}</ol>
      </div>
    </section>
  );
}
