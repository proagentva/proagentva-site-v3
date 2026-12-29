const P = {
  phone: "M6.6 3.5h2.6l1.5 4-2 1.5a12 12 0 0 0 6.300 6.300l1.500-2 4 1.500v2.600a2 2 0 0 1-2.200 2A17 17 0 0 1 4.600 5.700a2 2 0 0 1 2-2.200z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  calendar: "M4 6h16v14H4zM4 10.500h16M8.500 3.500V7M15.500 3.500V7",
  play: "M8.500 5.500v13l10.500-6.500z",
  menu: "M4 8h16M4 16h16",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 5v14M5 12h14",
  up: "M5 16l5-5 3.500 3.500L19.500 8M14.500 8h5v5",
  key: "M14.500 9.500a4 4 0 1 0-3.300 3.940L13 15.500h2v2h2V20h3v-3l-5.700-5.700a4 4 0 0 0 .2-1.800zM9.500 8.500h.01",
  lock: "M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3",
};
export default function Icon({ name, className = "" }) {
  return <svg viewBox="0 0 24 24" className={`icon ${className}`} aria-hidden="true"><path d={P[name]} className={name === "play" ? "fill" : ""} /></svg>;
}
