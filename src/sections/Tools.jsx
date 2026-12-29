import { siClickup, siGoogleads, siHubspot, siMeta, siN8n, siQuickbooks, siSalesforce, siSlack, siTrello, siTwilio, siZapier, siZoho } from "simple-icons";
import House from "../ui/House";

// Logos for the big platforms, the house for real estate tools.
const TOOLS = [
  "REsimpli", "Podio", "PropStream", "BatchLeads", "Mojo Dialer", "smrtPhone",
  "GoHighLevel", "REISift", "InvestorLift", "ReadyMode", "CallTools", "Launch Control",
  ["HubSpot", siHubspot], ["Salesforce", siSalesforce], ["Zoho", siZoho], ["Google Ads", siGoogleads], ["Meta Ads", siMeta], ["Twilio", siTwilio],
  ["Zapier", siZapier], ["n8n", siN8n], ["Slack", siSlack], ["Trello", siTrello], ["ClickUp", siClickup], ["QuickBooks", siQuickbooks],
];
// These brand colours are too dark to see on a dark tile.
const LIGHT = { Zoho: "#FF6B61", Slack: "#fff", Trello: "#4C9AFF", "Meta Ads": "#3B9BFF" };
const TONES = ["orange", "blue", "amber", "green"];

export default function Tools() {
  return (
    <section className="sec sky1">
      <div className="wrap">
        <div className="head"><h2>We work in your tools.</h2><p>Keep the CRM and dialer you already use. If one is new to us, we learn it at our cost.</p></div>
        <ul className="tools">
          {TOOLS.map((t, i) => {
            const [name, ic] = Array.isArray(t) ? t : [t];
            return <li key={name}>{ic ? <svg viewBox="0 0 24 24" aria-hidden="true" fill={LIGHT[name] || `#${ic.hex}`}><path d={ic.path} /></svg> : <House tone={TONES[(i + Math.floor(i / 6)) % 4]} />}{name}</li>;
          })}
        </ul>
      </div>
    </section>
  );
}
