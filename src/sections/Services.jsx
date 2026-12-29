import { useRef, useState } from "react";
import House, { Check } from "../ui/House";
import { useLead } from "../lib/lead";

const SERVICES = [
  {
    id: "operations", name: "Operations", sub: "Calls, follow-up and closings", tone: "amber", pick: "Answering seller calls",
    title: "Every lead worked. Every deal tracked.",
    items: ["Lead response and qualification", "Cold calling and appointments", "Follow-up and CRM", "Underwriting and dispositions", "Transaction coordination and bookkeeping"],
  },
  {
    id: "growth", name: "Growth", sub: "Ads, SEO, websites and outreach", tone: "orange", pick: "Ads and SEO",
    title: "Marketing judged by deals, not clicks.",
    items: ["Google and Meta ads", "SEO and AI search", "Websites and landing pages", "Texts, email and outbound calls", "Social media and content"],
  },
  {
    id: "technology", name: "Technology", sub: "Custom apps, AI and automation", tone: "blue", pick: "Custom software",
    title: "Software that fits how you work.",
    items: ["Internal apps and portals", "CRM setup and cleanup", "AI workflows and automation", "Integrations and dashboards", "Fixes and updates after launch"],
  },
];

function LeadCard() {
  return (
    <div className="ui">
      <div className="ui-head"><span className="ava"><House tone="orange" /></span><div><b>128 Maple St</b><small>Seller lead, called back today</small></div><span className="pill good">Qualified</span></div>
      <dl><div><dt>Why they're selling</dt><dd>Relocating for work</dd></div><div><dt>Timeline</dt><dd>30 days</dd></div><div><dt>Asking price</dt><dd>$185,000</dd></div><div><dt>Condition</dt><dd>Roof needs work</dd></div></dl>
      <div className="ui-next"><small>Next step</small><b>Appointment, 4:00 PM</b></div>
    </div>
  );
}
function AdsCard() {
  const rows = [["sell my house fast", 92, "Raise budget"], ["cash home buyers", 64, "Keep"], ["house value estimate", 18, "Pause"]];
  return (
    <div className="ui">
      <div className="ui-head"><span className="ava"><House tone="blue" /></span><div><b>Weekly ad check</b><small>Leads by search</small></div><span className="pill">Google Ads</span></div>
      <ul className="terms">{rows.map(([t, w, a], i) => <li key={t}><span><b>{t}</b><em className={i === 2 ? "stop" : ""}>{a}</em></span><i style={{ "--w": `${w}%` }} /></li>)}</ul>
      <div className="ui-next"><small>Next step</small><b>Move budget to what sells</b></div>
    </div>
  );
}
function FlowCard() {
  const steps = [["New web lead comes in", "orange"], ["Seller gets a text back", "amber"], ["Caller sees the full story", "blue"], ["CRM fills itself in", "green"]];
  return (
    <div className="ui">
      <div className="ui-head"><span className="ava"><House tone="green" /></span><div><b>Lead routing</b><small>Runs on its own, all day</small></div><span className="pill good">On</span></div>
      <ol className="flow">{steps.map(([t, c]) => <li key={t}><House tone={c} />{t}</li>)}</ol>
    </div>
  );
}
const CARDS = { operations: LeadCard, growth: AdsCard, technology: FlowCard };

export default function Services() {
  const [i, setI] = useState(0);
  const tabs = useRef([]);
  const { add } = useLead();
  const s = SERVICES[i];
  const Card = CARDS[s.id];
  const key = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = (i + d + 3) % 3;
    setI(n);
    tabs.current[n].focus();
  };
  return (
    <section className="sec sky" id="services">
      <div className="wrap">
        <div className="head"><h2>What we run.</h2><p>Start with the one that's costing you the most. Add the others when you're ready.</p></div>
        <div className="explore">
          <div className="explore-tabs" role="tablist" aria-label="Services" onKeyDown={key}>
            {SERVICES.map((x, k) => (
              <button key={x.id} ref={(el) => (tabs.current[k] = el)} role="tab" id={`tab-${x.id}`} aria-selected={k === i} aria-controls="service-panel" tabIndex={k === i ? 0 : -1} type="button" onClick={() => setI(k)}>
                <House tone={x.tone} /><span><b>{x.name}</b><small>{x.sub}</small></span>
              </button>
            ))}
          </div>
          <div className="explore-panel deep" role="tabpanel" id="service-panel" aria-labelledby={`tab-${s.id}`} key={s.id}>
            <div>
              <h3>{s.title}</h3>
              <ul className="ticks">{s.items.map((t) => <li key={t}><Check tone={s.tone} />{t}</li>)}</ul>
              <a className="btn white" href="#audit" onClick={() => add(s.pick)}>Ask about {s.name}</a>
            </div>
            <div className="ui-wrap"><Card /><p className="example">Example</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}
