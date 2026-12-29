// The hour in Lexington, before anything is drawn. The street on the home page and the shops on the other pages follow it:
// day, dusk (also for sunrise) or night. In the weeks around Tết the street is decorated.
// To look at another hour, add ?hour=night to the address. For the Tết street, add ?tet=1.

// The first day of Tết, by the Vietnamese lunar calendar
const TET = ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-02", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08", "2036-01-28", "2037-02-15", "2038-02-04", "2039-01-24", "2040-02-12", "2041-02-01", "2042-01-22", "2043-02-10", "2044-01-30"];

const LEXINGTON = (() => {
  const now = new Date(), root = document.documentElement, ask = new URLSearchParams(location.search);
  const part = type => +new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", [type]: "numeric" }).formatToParts(now).find(p => p.type === type).value;
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now), mins = part("hour") * 60 + now.getUTCMinutes();
  // Sunrise and sunset for this date in Lexington, to within a few minutes
  const utc = now.getUTCHours() * 60 + now.getUTCMinutes(), zone = ((mins - utc + 2160) % 1440) - 720, day = (Date.parse(date) - Date.parse(date.slice(0, 4) + "-01-01")) / 864e5;
  const g = 2 * Math.PI / 365 * day, rad = Math.PI / 180, lat = 38.04 * rad;
  const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
  const dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
  const half = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat) * Math.cos(dec)) - Math.tan(lat) * Math.tan(dec)) / rad;
  const noon = 720 + 4 * 84.5 - eq + zone, rise = noon - 4 * half, set = noon + 4 * half;
  let hour = mins < rise - 35 || mins > set + 40 ? "night" : mins < rise + 25 || mins > set - 45 ? "dusk" : "day", picked = null;
  try { picked = sessionStorage.getItem("ps_hour"); } catch (_) { /* storage is blocked */ }
  for (const h of [picked, ask.get("hour")]) if (["day", "dusk", "night"].includes(h)) hour = h;
  // Decorated from three weeks before Tết until a week after
  const near = TET.some(t => { const d = (Date.parse(t) - Date.parse(date)) / 864e5; return d <= 21 && d >= -7; });
  if (near || ask.get("tet") === "1") root.dataset.tet = "";
  root.dataset.hour = hour;
  return { date, rise, set };
})();

// Puts the right picture in an <img data-scene="menu">, as soon as it is on the page
function scene(img) {
  const hour = document.documentElement.dataset.hour, name = img.dataset.scene;
  if (name !== "street") { img.src = `images/street/${name}-${hour}.webp`; return; }
  const file = `images/street/${"tet" in document.documentElement.dataset ? "tet-" : ""}${hour}`;
  img.srcset = `${file}-phone.webp 1680w, ${file}.webp 2400w`;
  img.src = file + ".webp";
}
