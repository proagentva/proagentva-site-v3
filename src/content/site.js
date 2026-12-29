// Only facts Saif has confirmed go here. See claude/website-launch-checklist.md
// in the Project for what still needs a source.
export const CLIENTS = ["Executive Pro Home Buyers", "Taylor Made Property Solutions", "Executive Home Group", "Vista Property Solutions"];

// `top` and `face` say how far down the frame the person is, in percent, so the
// crop shows them and leaves out the captions burned into the video.
export const VIDEOS = [
  { name: "Ryan Byrd", role: "Executive Pro Home Buyers", id: "RoUD_lPQTaY", top: 13, face: 30, short: "Much easier now.", quote: ["Before Pro Agent VA, we were definitely in a bottleneck with our wholesaling company. ", "Much easier now.", ""] },
  { name: "Norman Taylor", role: "Co-owner, sellmymdhousefast.com", id: "Tb2PbMV-I18", top: 2, face: 29, short: "Communication is top-notch.", quote: ["The best part of this was they were able to do that ", "without me being there.", " Communication is top-notch."] },
  { name: "Rebecca Garcia", role: "Realtor, Coldwell Banker", id: "CwO6wLiohFU", top: 26, face: 55, short: "We're getting a steady flow of leads directly into our CRM…", quote: ["We're getting ", "a steady flow of leads", " directly into our CRM, and many of those leads have turned into real opportunities and deals."] },
];

export const NOTES = [
  { name: "Joseph Tipa", role: "U.S. real estate wholesaler", quote: ["I started out as a total newbie in this industry — back then it was just me and Saif. Now we're ", "a team of six, closing deals every month.", ""] },
  { name: "Simon Davey", role: "Vista Property Solutions", quote: ["They took over my systems and automated everything, which ", "freed up my time to close more deals.", ""] },
];

export const PLATE = [
  "Answering seller calls", "Following up with old leads", "Cold calling", "Underwriting and comps", "Finding buyers",
  "Contracts and closings", "Ads and SEO", "CRM cleanup", "Custom software", "Bookkeeping",
];

export const TEAM = [
  { name: "Hassan Qureshi", role: "Operations and quality", text: "Checks the work before it reaches you." },
  { name: "Harris Ullah Khan", role: "Web and AI search", text: "Leads websites, SEO and AI answers." },
  { name: "Wajeeh Ul Hassan", role: "Performance marketing", text: "Runs Google and Meta campaigns." },
  { name: "Faryal Arif", role: "Operations and accounts", text: "Keeps invoicing and admin accurate." },
];

export const SECURITY = [
  "Everyone signs a confidentiality agreement",
  "Only your team gets access to your account",
  "Access is removed when the work ends",
  "Your CRM and lead data always belong to you",
];
