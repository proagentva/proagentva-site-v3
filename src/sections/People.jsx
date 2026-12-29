import House from "../ui/House";
import Icon from "../ui/Icon";
import { SECURITY, TEAM } from "../content/site";

const initials = (n) => { const p = n.split(" "); return p[0][0] + p[p.length - 1][0]; };

export default function People() {
  return (
    <section className="sec sky2" id="team">
      <div className="wrap">
        <h2>The people behind the work.</h2>
        <div className="founder">
          <div className="portrait">
            <House tone="blue" className="p1" /><House tone="amber" className="p2" />
            <img src="/img/saif.webp" alt="Saif Shah" width="560" height="560" loading="lazy" />
            <House tone="orange" className="p3" />
          </div>
          <div>
            <h3>Saif Shah</h3>
            <p className="role">Founder and CEO <a href="https://www.linkedin.com/in/saifshah24/" target="_blank" rel="noopener noreferrer">LinkedIn</a></p>
            <p>Saif has spent <b>seven years inside U.S. real estate operations</b> and worked across <b>16+ real estate companies</b>.</p>
            <p>He kept seeing the same gap. Teams were still running the old way while AI was changing the game daily. So he built Pro Agent VA to bring <b>automation and clear numbers into every process</b>.</p>
            <blockquote>“You can’t fix what you can’t see.”</blockquote>
          </div>
        </div>
        <ul className="team">
          {TEAM.map((m, i) => <li key={m.name}><span className="face"><House tone={["orange", "blue", "amber", "green"][i]} /><i>{initials(m.name)}</i></span><b>{m.name}</b><small>{m.role}</small><p>{m.text}</p></li>)}
        </ul>
        <div className="secure"><h3><Icon name="lock" />Your data stays yours</h3><ul>{SECURITY.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
    </section>
  );
}
