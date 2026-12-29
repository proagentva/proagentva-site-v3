import { useLead } from "../lib/lead";

const APPS = [
  { name: "Get ARV", img: "/apps/get-arv.webp", h: 800, alt: "Get ARV showing a sample property with an after-repair value of $285,000 and an offer price", text: "Type in an address. Get an after-repair value, comps and an offer price." },
  { name: "CRM Pro", img: "/apps/crm-pro.webp", h: 787, alt: "CRM Pro task board with sample tasks for new leads, follow-up and dispositions", text: "Your leads, tasks, deals and numbers in one place, built for real estate teams." },
];

export default function Apps() {
  const { add } = useLead();
  return (
    <section className="sec sky" id="apps">
      <div className="wrap">
        <div className="head"><h2>We build our own software too.</h2><p>Real screens from our apps, shown with sample data. Free to use while you work with us.</p></div>
        <div className="apps">
          {APPS.map((a) => (
            <article key={a.name}>
              <div className="shot"><img src={a.img} alt={a.alt} width="1376" height={a.h} loading="lazy" /></div>
              <h3>{a.name}</h3><p>{a.text}</p>
            </article>
          ))}
        </div>
        <div className="bar deep"><p><b>Need something that doesn't exist yet?</b> We design, build and maintain custom apps for your business.</p><a className="btn amber small" href="#audit" onClick={() => add("Custom software")}>Tell us about it</a></div>
      </div>
    </section>
  );
}
