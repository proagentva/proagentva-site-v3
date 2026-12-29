import { useEffect, useState } from "react";
import { US_STATES } from "../content/usMap";
import { HOUSE } from "../ui/House";

const ZONES = [["Eastern", "America/New_York"], ["Central", "America/Chicago"], ["Pacific", "America/Los_Angeles"], ["Lahore", "Asia/Karachi"]];
const LABEL = { NJ: [30, -4], DE: [32, 16], MD: [-30, 22] };
const SMALL = { NJ: "translate(3 -4) scale(.62)", DE: "translate(6 8) scale(.62)", MD: "translate(-10 4) scale(.62)" };

function Clock({ name, tz, now }) {
  const p = now ? Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value])) : { hour: 10, minute: 10 };
  const h = +p.hour, m = +p.minute;
  return (
    <li>
      <svg viewBox="0 0 24 24" aria-hidden="true" className={name === "Lahore" ? "home" : ""}>
        <path d={HOUSE} />
        <g transform="translate(12 13.6)"><line y2="-3.7" transform={`rotate(${(h % 12) * 30 + m / 2})`} /><line y2="-6" className="min" transform={`rotate(${m * 6})`} /><circle r=".9" /></g>
      </svg>
      <span><b>{name}</b>{now ? new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "numeric", minute: "2-digit" }).format(now) : "\u00a0"}</span>
    </li>
  );
}

export default function Where() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  const on = US_STATES.filter((s) => s.a);
  return (
    <section className="sec deep where">
      <div className="wrap">
        <div className="where-top">
          <div><h2>Your hours. Your market.</h2><p className="lead">Our team is in Lahore and works your business hours, in every U.S. time zone. We've supported real estate teams in these 10 states.</p></div>
          <ul className="clocks">{ZONES.map(([n, tz]) => <Clock key={n} name={n} tz={tz} now={now} />)}</ul>
        </div>
        <svg viewBox="0 0 975 610" className="map" role="img" aria-label={`States we've worked in: ${on.map((s) => s.n).join(", ")}`}>
          {US_STATES.map((s) => <path key={s.n} d={s.d} className={s.a ? "on" : ""} />)}
          {on.map((s, i) => (
            <g key={s.a} transform={`translate(${s.c[0]} ${s.c[1]})`}>
              <g transform={SMALL[s.a]}><path d={HOUSE} transform="translate(-19 -36) scale(1.58)" className={`pin t-${["amber", "orange"][i % 2]}`} /></g>
              <text x={(LABEL[s.a] || [0, 22])[0]} y={(LABEL[s.a] || [0, 22])[1]} textAnchor="middle">{s.a}</text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
