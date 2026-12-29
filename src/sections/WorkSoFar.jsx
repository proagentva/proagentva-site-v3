import House, { HOUSE } from "../ui/House";
import { useSeen } from "../lib/hooks";

const COLS = 16;
const TONES = ["amber", "amber2", "orange", "orange2", "blue", "blue2", "blue3", "deep"];
// Colour drifts from amber at the top to deep blue at the bottom, slightly mixed.
const tone = (n) => {
  const row = Math.floor(n / COLS), jitter = ((n * 37) % 11) / 11 - 0.5;
  return TONES[Math.max(0, Math.min(7, Math.round((row / 9) * 7 + jitter * 2)))];
};

const ROWS = [
  ["orange", "160", "Seller leads a month for Executive Pro Home Buyers, from 3 cold callers"],
  ["amber", "16+", "Real estate companies we've worked with"],
  ["blue", "10", "States where we've supported real estate teams"],
  ["deep", "7 years", "Our founder's experience in U.S. real estate operations"],
];

export default function WorkSoFar() {
  const [ref, seen] = useSeen();
  return (
    <section className="sec sky">
      <div className="wrap split">
        <figure ref={ref} className={`village ${seen ? "in" : ""}`}>
          <svg viewBox="0 0 520 322" role="img" aria-label="160 small houses, one for every seller lead in a month">
            {Array.from({ length: 160 }, (_, n) => (
              <g key={n} transform={`translate(${(n % COLS) * 32.6} ${Math.floor(n / COLS) * 32.2}) scale(1.24)`}>
                <path d={HOUSE} className={`h t-${tone(n)}`} style={{ "--d": `${(9 - Math.floor(n / COLS)) * 70 + ((n * 53) % 16) * 22}ms` }} />
              </g>
            ))}
          </svg>
          <figcaption>Each house is one seller lead. This is one client's month.</figcaption>
        </figure>
        <div>
          <h2>Our work so far.</h2>
          <dl className="facts">
            {ROWS.map(([t, n, d]) => <div key={n}><dd><House tone={t} />{n}</dd><dt>{d}</dt></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
