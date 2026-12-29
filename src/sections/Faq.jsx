import { FAQ } from "../content/faq";
import House from "../ui/House";

const PICK = [0, 1, 5, 4, 2, 8];

export default function Faq() {
  return (
    <section className="sec sky" id="faq">
      <div className="wrap faq">
        <div><h2>A few questions.</h2><p>Still not sure? <a href="#audit">Book the free audit</a> and ask us directly.</p></div>
        <div>
          {PICK.map((n, i) => (
            <details key={FAQ[n].q} name="faq" open={i === 0}>
              <summary><House tone="blue" />{FAQ[n].q}</summary>
              <p>{FAQ[n].a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
