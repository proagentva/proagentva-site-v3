import { useEffect, useState } from "react";
import { CTA } from "../lib/contact";
import { calm } from "../lib/hooks";
import { CLIENTS, VIDEOS } from "../content/site";
import House from "../ui/House";
import Icon from "../ui/Icon";

// Four blocks that build a house, then rearrange into the work we take over.
const SCENES = [
  { key: "home", word: "rest.", tab: null },
  { key: "calls", word: "calls.", tab: "Calls" },
  { key: "follow", word: "follow-up.", tab: "Follow-up" },
  { key: "ads", word: "marketing.", tab: "Marketing" },
  { key: "close", word: "paperwork.", tab: "Closings" },
];

function Blocks() {
  return (
    <>
      <div className="b b-roof"><p className="on close">Sold</p></div>
      <div className="b b-body">
        <div className="on calls">
          <p className="tiny">Seller calling</p>
          <p className="mid">128 Maple St</p>
          <p className="say">“We're relocating and need to sell in 30 days.”</p>
        </div>
        <div className="on follow"><p className="say">Hi Dana, are you still thinking about selling?</p></div>
        <div className="on ads">
          <p className="tiny">Qualified seller leads</p>
          <div className="bars"><i /><i /><i /><i /><i /><i /></div>
        </div>
        <div className="on close">
          <p className="tiny">128 Maple St</p>
          <ul><li>Contract signed</li><li>Title ordered</li><li>Buyer confirmed</li></ul>
        </div>
      </div>
      <div className="b b-door">
        <p className="on calls">Answered by your team</p>
        <p className="on follow">Yes. Can you call me at 4?</p>
        <p className="on ads">Cost per lead checked weekly</p>
        <p className="on close">Closing on Friday</p>
      </div>
      <div className="b b-win">
        <p className="on follow">Booked for 4:00 PM</p>
        <Icon name="phone" className="on calls" /><Icon name="up" className="on ads" /><Icon name="key" className="on close" />
      </div>
    </>
  );
}

export default function Hero() {
  const [i, setI] = useState(0);
  const [q, setQ] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (hold || calm()) return;
    const t = setTimeout(() => { if (!document.hidden) setI((n) => (n + 1) % SCENES.length); }, i === 0 ? 2200 : 3800);
    return () => clearTimeout(t);
  }, [i, hold]);
  useEffect(() => {
    if (calm()) return;
    const t = setInterval(() => setQ((n) => (n + 1) % VIDEOS.length), 6000);
    return () => clearInterval(t);
  }, []);

  const s = SCENES[i];
  const v = VIDEOS[q];
  return (
    <section className="hero deep" id="top">
      <div className="wrap hero-grid">
        <div>
          <h1>
            <span className="sr">You close the deals. We run the rest.</span>
            <span aria-hidden="true">You close the deals. <br />We run the <br /><span className="word" key={s.word}>{s.word}</span></span>
          </h1>
          <p className="lead">We're the managed team behind U.S. wholesalers, investors and agents. We handle seller calls, follow-up, marketing, closings and the software that ties it all together.</p>
          <div className="row">
            <a className="btn white" href="#audit">{CTA}</a>
            <a className="more" href="#process">See how it works</a>
          </div>
          <a className="proof" href="#reviews">
            <span className="avatar"><img src={`https://i.ytimg.com/vi/${v.id}/hq2.jpg`} alt="" width="480" height="360" style={{ "--face": v.face / 100 }} /></span>
            <span key={v.id} className="fade"><b>“{v.short}”</b><span>{v.name}, {v.role}</span></span>
          </a>
        </div>
        <div className="stage-col">
          <div className={`stage s-${s.key}`} aria-hidden="true"><Blocks /></div>
          <div className="tabs" role="group" aria-label="See what we take over">
            {SCENES.slice(1).map((x, k) => <button key={x.key} type="button" aria-pressed={i === k + 1} onClick={() => { setHold(true); setI(k + 1); }}>{x.tab}</button>)}
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="strip">
          <p>Trusted by real estate teams at</p>
          <ul>{CLIENTS.map((c, k) => <li key={c}><House tone={["blue", "orange", "amber", "green"][k]} />{c}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
