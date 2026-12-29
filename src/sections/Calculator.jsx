import { useState } from "react";
import { useLead } from "../lib/lead";
import { trackEvent } from "../lib/analytics";

const FIELDS = [
  { k: "leads", label: "Seller leads a month", min: 10, max: 200, step: 10, fmt: (v) => v },
  { k: "missed", label: "Leads you never reach or follow up", min: 5, max: 50, step: 5, fmt: (v) => `${v}%` },
  { k: "close", label: "Reached leads you close", min: 1, max: 8, step: 1, fmt: (v) => `${v}%` },
  { k: "fee", label: "Average profit per deal", min: 2500, max: 25000, step: 2500, fmt: (v) => `$${v.toLocaleString("en-US")}` },
];
const usd = (n) => `$${(Math.round(n / 1000) * 1000).toLocaleString("en-US")}`;
const count = (n) => (n < 3 ? n.toFixed(1).replace(/\.0$/, "") : String(Math.round(n)));

// Missed leads in a year × close rate × profit per deal. The low end assumes
// missed leads close half as often as the ones that were reached.
export default function Calculator() {
  const [v, setV] = useState({ leads: 80, missed: 30, close: 4, fee: 10000 });
  const { setCalc, calc } = useLead();
  const work = (x) => {
    const high = x.leads * (x.missed / 100) * (x.close / 100) * 12;
    return { deals: `${count(high / 2)} to ${count(high)}`, money: `${usd((high / 2) * x.fee)} to ${usd(high * x.fee)}` };
  };
  const { deals, money } = work(v);
  const change = (k) => (e) => {
    const next = { ...v, [k]: +e.target.value };
    if (!calc) trackEvent("calculator_used");
    setV(next);
    const w = work(next);
    setCalc(`${next.leads} leads a month, ${next.missed}% missed, ${next.close}% close rate, $${next.fee.toLocaleString("en-US")} per deal. Estimate: ${w.deals} deals, ${w.money} a year.`);
  };
  return (
    <section className="sec sky tight">
      <div className="wrap">
        <div className="calc deep">
          <div>
            <h2>What are missed leads costing you?</h2>
            <p className="soft">Move the sliders to match your business.</p>
            <div className="calc-out" aria-live="polite">
              <small>Estimated profit lost each year</small>
              <strong>{money}</strong>
              <p>About {deals} deals, from leads you already paid for.</p>
            </div>
            <a className="btn amber" href="#audit">Review my numbers for free</a>
          </div>
          <div className="sliders">
            {FIELDS.map((f) => (
              <div key={f.k}>
                <label htmlFor={`c-${f.k}`}>{f.label}<output htmlFor={`c-${f.k}`}>{f.fmt(v[f.k])}</output></label>
                <input id={`c-${f.k}`} type="range" min={f.min} max={f.max} step={f.step} value={v[f.k]} aria-valuetext={String(f.fmt(v[f.k]))} onChange={change(f.k)} style={{ "--p": `${((v[f.k] - f.min) / (f.max - f.min)) * 100}%` }} />
              </div>
            ))}
            <p className="fine">This is an estimate from your own numbers, not a promise. The low end assumes missed leads close half as often as the ones you reach.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
