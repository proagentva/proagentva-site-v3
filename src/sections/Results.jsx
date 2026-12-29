import { useState } from "react";
import House from "../ui/House";
import Icon from "../ui/Icon";
import { useSeen } from "../lib/hooks";
import { NOTES, VIDEOS } from "../content/site";

const Quote = ({ q, tone }) => <>“{q[0]}<mark className={`m-${tone}`}>{q[1]}</mark>{q[2]}”</>;

function Video({ v, tone }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="video">
      <div className="frame">
        {on ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={`${v.name} talks about working with Pro Agent VA`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : <button type="button" onClick={() => setOn(true)} aria-label={`Play ${v.name}'s video`}><img src={`https://i.ytimg.com/vi/${v.id}/oar2.jpg`} alt="" loading="lazy" width="1080" height="1920" style={{ "--top": `${-v.top}%` }} /><span className="playb"><Icon name="play" /></span></button>}
      </div>
      <blockquote><Quote q={v.quote} tone={tone} /></blockquote>
      <figcaption><b>{v.name}</b>{v.role}</figcaption>
    </figure>
  );
}

export default function Results() {
  const [ref, seen] = useSeen();
  return (
    <section className="sec sky2" id="results">
      <div className="wrap">
        <h2>What changed for our clients.</h2>
        <div ref={ref} className={`adcase ${seen ? "in" : ""}`}>
          <div>
            <p className="big">$20,000 in ads became <span>$150,000+</span> in commissions.</p>
            <p>One quarter of paid ads for a U.S. wholesaler, at $15–25 per qualified lead. We keep the client's name confidential.</p>
          </div>
          <div className="stacks" role="img" aria-label="2 houses of ad spend next to 15 houses of commissions. Each house is $10,000.">
            <div><div className="stack">{[0, 1].map((n) => <House key={n} tone="blue3" style={{ "--d": `${n * 90}ms` }} />)}</div><b>$20K</b><small>Ad spend</small></div>
            <div><div className="stack wide">{Array.from({ length: 15 }, (_, n) => <House key={n} tone={n > 4 ? "amber" : "orange"} style={{ "--d": `${300 + n * 70}ms` }} />)}</div><b>$150K+</b><small>Commissions</small></div>
          </div>
        </div>
        <p className="fine under">Each house is $10,000. These are one client's results. Yours depend on your market, budget and team.</p>

        <div className="videos" id="reviews">
          {VIDEOS.map((v, i) => <Video key={v.id} v={v} tone={["amber", "blue", "orange"][i]} />)}
        </div>
        <div className="notes">
          {NOTES.map((n, i) => <figure key={n.name}><House tone={["orange", "blue"][i]} /><blockquote><Quote q={n.quote} tone={["orange", "blue"][i]} /></blockquote><figcaption><b>{n.name}</b>{n.role}</figcaption></figure>)}
        </div>
      </div>
    </section>
  );
}
