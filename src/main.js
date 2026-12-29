import "@fontsource-variable/sofia-sans";
import "@fontsource-variable/sofia-sans-extra-condensed";
import "./style.css";
import { createScene } from "./scene.js";
import meta from "./scene-meta.json";

const $ = (s, el = document) => el.querySelector(s);
const main = $("#stage"), sceneEl = $(".scene");
const panels = { ringing: $(".ringing"), talking: $(".talking"), losing: $(".losing"), "missed-end": $(".missed-end"), "answered-end": $(".answered-end") };
const RING_SECONDS = 15;
const HINTS = { 6: "Still ringing.", 11: "About to hang up." };

// Example call. Each answer fills in a note and lights part of the house.
const CALL = [
  { ask: "“What has you thinking about selling?”", reply: "“I’m relocating for work.”", note: ["Motivation", "Relocating"], lights: ["porch", "main"] },
  { ask: "“How soon would you like to be out?”", reply: "“Within 30 days.”", note: ["Timeline", "30 days"], lights: ["up1"] },
  { ask: "“Do you have a price in mind?”", reply: "“I’d take $185,000.”", note: ["Asking price", "$185,000"], lights: ["up2"] },
  { ask: "“Does anything need fixing?”", reply: "“The roof needs work.”", note: ["Condition", "Roof needs work"], lights: ["garage"] },
];

let scene = null, timers = [], run = 0;
const after = (ms, fn) => { const id = run; timers.push(setTimeout(() => id === run && fn(), ms)); };
const clear = () => { run++; timers.forEach(clearTimeout); timers = []; main.classList.remove("buzz"); ring(false); };
const wanted = {}; // last level asked for, so a scene that loads late catches up
const lights = (levels, speed) => { for (const [k, v] of Object.entries(levels)) { wanted[k] = v; scene?.light(k, v, speed); } };
// Without WebGL the story is told with still pictures.
const STILLS = { ringing: "ringing", "missed-end": "sold-poster", "answered-end": "lit" };
function still(name) {
  if (scene || !name) return;
  $(".scene source").srcset = `/scene/p-${name}.webp`;
  $(".scene .poster").src = `/scene/l-${name}.webp`;
}
function show(state, focus) {
  main.dataset.state = state;
  still(STILLS[state]);
  $("[data-do=skip]").textContent = state === "talking" ? "Skip to the end" : "Skip intro";
  for (const [k, el] of Object.entries(panels)) el.hidden = k !== state;
  if (focus) { const h = $("h1, h2, .btn", panels[state]); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); h.style.outline = "none"; } }
}

/* Sound: a North American ringback tone, made in the browser. Off until asked for. */
let audio = null, gain = null, soundOn = false;
function ring(on) { if (gain) gain.gain.setTargetAtTime(on && soundOn ? 0.05 : 0, audio.currentTime, 0.02); }
function toggleSound(btn) {
  soundOn = !soundOn;
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    for (const hz of [440, 480]) { const o = audio.createOscillator(); o.frequency.value = hz; o.connect(gain); o.start(); }
  }
  audio.resume();
  btn.setAttribute("aria-pressed", soundOn);
  btn.textContent = soundOn ? "Turn sound off" : "Turn sound on";
  ring(main.classList.contains("buzz"));
}

function ringing() {
  clear();
  show("ringing");
  lights({ base: 1, call: 1, porch: 0, main: 0, up1: 0, up2: 0, garage: 0, sold: 0 });
  scene?.zoom(1.17);
  const timer = $(".timer"), hint = $(".hint");
  for (let s = 0; s <= RING_SECONDS; s++) after(s * 1000, () => { timer.textContent = `0:${String(s).padStart(2, "0")}`; if (HINTS[s]) hint.textContent = HINTS[s]; });
  for (let s = 0.4; s < RING_SECONDS - 1; s += 2.6) {
    after(s * 1000, () => { main.classList.add("buzz"); ring(true); });
    after((s + 1.25) * 1000, () => { main.classList.remove("buzz"); ring(false); });
  }
  after(RING_SECONDS * 1000, () => missed(false));
}

function missed(byUser = true) {
  clear();
  show("losing");
  const beat = (text) => { const old = $(".beat"), p = document.createElement("p"); p.className = "beat"; p.textContent = text; old.replaceWith(p); };
  scene?.zoom(1);
  beat("Missed call.");
  lights({ porch: 0, main: 0, up1: 0, up2: 0, garage: 0, sold: 0 }, 7);
  after(900, () => lights({ call: 0 }, 14));
  after(1900, () => beat("The seller called the next buyer."));
  after(4300, () => { lights({ sold: 1 }, 26); after(90, () => lights({ sold: 0.25 }, 40)); after(190, () => lights({ sold: 1 }, 30)); });
  after(5700, () => show("missed-end", byUser));
}

function answered(byUser = true) {
  clear();
  show("talking");
  lights({ sold: 0, call: 1, porch: 0, main: 0, up1: 0, up2: 0, garage: 0 }, 7);
  scene?.zoom(1.08);
  const notes = $(".notes");
  notes.innerHTML = CALL.map((c) => `<div><dt>${c.note[0]}</dt><dd>&nbsp;</dd></div>`).join("");
  let i = -1;
  const step = () => {
    i++;
    if (i >= CALL.length) return finish();
    const c = CALL[i], ask = $(".ask"), reply = $(".reply");
    ask.textContent = c.ask;
    reply.textContent = "\u00a0";
    ask.classList.remove("now"); void ask.offsetWidth; ask.classList.add("now");
    after(1050, () => {
      reply.textContent = c.reply;
      reply.classList.remove("now"); void reply.offsetWidth; reply.classList.add("now");
      const row = notes.children[i];
      row.classList.add("got");
      $("dd", row).textContent = c.note[1];
      lights(Object.fromEntries(c.lights.map((l) => [l, 1])), 4.5);
    });
    after(3500, step);
  };
  const finish = () => {
    clear();
    lights({ call: 1, porch: 1, main: 1, up1: 1, up2: 1, garage: 1, sold: 0 }, 5);
    scene?.zoom(1);
    show("answered-end", byUser);
  };
  main.skipCall = finish;
  if (byUser) $("[data-do=skip]").focus({ preventScroll: true });
  after(500, step);
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const act = b.dataset.do;
  if (act === "answer") answered();
  else if (act === "ignore") missed();
  else if (act === "sound") toggleSound(b);
  else if (act === "skip" && main.dataset.state === "talking") main.skipCall?.();
  else if (act === "skip") { clear(); lights({ call: 0, porch: 0, main: 0, up1: 0, up2: 0, garage: 0, sold: 1 }, 9); scene?.zoom(1); show("missed-end", true); }
});

ringing();
createScene(sceneEl, meta).then((s) => {
  scene = s;
  if (!s) return;
  const st = main.dataset.state;
  if (st === "ringing") { s.zoom(1, true); s.zoom(1.17); }
  else lights({ ...wanted });
}).catch((err) => console.warn("Scene fell back to a still picture:", err.message));
