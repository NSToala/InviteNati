// ====== Datos del evento (edita aquí) ======
const EVENT = {
  title: "Cumpleaños de Natalia Ramirez Salado",
  description: "¡Yujujui! Estás invitado a la fiesta de Naty. Te esperamos para celebrar juntos.",
  location: "Unidad Deportiva Soraya Jiménez, Manzana 048, 56508 Los Reyes Acaquilpan, Méx.",
  start: { y: 2027, m: 1, d: 10, hh: 16, mm: 0 }, // 4:00 p. m.
  end:   { y: 2027, m: 1, d: 10, hh: 20, mm: 0 }, // 8:00 p. m.
  tz: "America/Mexico_City",
};

const pad = (n) => String(n).padStart(2, "0");
const stamp = (t) => `${t.y}${pad(t.m)}${pad(t.d)}T${pad(t.hh)}${pad(t.mm)}00`;
const toDate = (t) => new Date(t.y, t.m - 1, t.d, t.hh, t.mm);
const fmtTime = (t) => {
  const h12 = t.hh % 12 || 12;
  return `${h12}:${pad(t.mm)} ${t.hh >= 12 ? "p. m." : "a. m."}`;
};
const icsEscape = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

document.getElementById("timeText").textContent = `${fmtTime(EVENT.start)} a ${fmtTime(EVENT.end)}`;

// ====== Mapa ======
document.getElementById("mapLink").href =
  "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(EVENT.location);

// ====== Google Calendar y Outlook ======
document.getElementById("googleCal").href =
  "https://calendar.google.com/calendar/render?action=TEMPLATE" +
  `&text=${encodeURIComponent(EVENT.title)}` +
  `&dates=${stamp(EVENT.start)}/${stamp(EVENT.end)}` +
  `&ctz=${encodeURIComponent(EVENT.tz)}` +
  `&details=${encodeURIComponent(EVENT.description)}` +
  `&location=${encodeURIComponent(EVENT.location)}`;

const iso = (t) => `${t.y}-${pad(t.m)}-${pad(t.d)}T${pad(t.hh)}:${pad(t.mm)}:00`;
document.getElementById("outlookCal").href =
  "https://outlook.live.com/calendar/0/deeplink/compose?path=/calendar/action/compose&rru=addevent" +
  `&subject=${encodeURIComponent(EVENT.title)}` +
  `&startdt=${encodeURIComponent(iso(EVENT.start))}` +
  `&enddt=${encodeURIComponent(iso(EVENT.end))}` +
  `&body=${encodeURIComponent(EVENT.description)}` +
  `&location=${encodeURIComponent(EVENT.location)}`;

// ====== Archivo .ics (Apple Calendar, iCal, Outlook, etc.) ======
function buildICS() {
  const now = new Date();
  const dtstamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T` +
                  `${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}Z`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitacion Natalia//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VTIMEZONE",
    "TZID:America/Mexico_City",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:-0600",
    "TZOFFSETTO:-0600",
    "TZNAME:CST",
    "END:STANDARD",
    "END:VTIMEZONE",
    "BEGIN:VEVENT",
    `UID:natalia-cumple-${stamp(EVENT.start)}@invitacion`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=${EVENT.tz}:${stamp(EVENT.start)}`,
    `DTEND;TZID=${EVENT.tz}:${stamp(EVENT.end)}`,
    `SUMMARY:${icsEscape(EVENT.title)}`,
    `DESCRIPTION:${icsEscape(EVENT.description)}`,
    `LOCATION:${icsEscape(EVENT.location)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    "DESCRIPTION:Mañana es el cumpleaños de Natalia",
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:En 2 horas es el cumpleaños de Natalia",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadICS(e) {
  e.preventDefault();
  const blob = new Blob([buildICS()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "cumpleanos-natalia.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document.getElementById("icsApple").addEventListener("click", downloadICS);
document.getElementById("icsFile").addEventListener("click", downloadICS);

// ====== Cuenta regresiva ======
const target = toDate(EVENT.start);
const $ = (id) => document.getElementById(id);
function tick() {
  let diff = Math.max(0, target - new Date());
  if (diff === 0) {
    $("countdown").innerHTML = "<p style='margin:0;font-weight:600'>🎉 ¡Hoy es la fiesta!</p>";
    return clearInterval(timer);
  }
  const s = Math.floor(diff / 1000);
  $("cdD").textContent = Math.floor(s / 86400);
  $("cdH").textContent = Math.floor((s % 86400) / 3600);
  $("cdM").textContent = Math.floor((s % 3600) / 60);
  $("cdS").textContent = s % 60;
}
const timer = setInterval(tick, 1000);
tick();

// ====== Diversión: globos flotantes, confeti y apertura ======
const COLORS = ["#4b1fb8", "#ff2e93", "#ffc700", "#8a3ffc", "#1fc77e", "#ffffff"];
const FLOATERS = ["🎈", "⭐", "💖", "🎵", "🎉", "🎂", "✨", "🎈"];
const rand = (a, b) => a + Math.random() * (b - a);

(function spawnFloaters() {
  const box = $("floaters");
  for (let i = 0; i < 16; i++) {
    const el = document.createElement("span");
    el.className = "floater";
    el.textContent = FLOATERS[i % FLOATERS.length];
    el.style.left = rand(0, 96) + "%";
    el.style.fontSize = rand(1.4, 2.6) + "rem";
    el.style.animationDuration = rand(9, 18) + "s";
    el.style.animationDelay = rand(-18, 0) + "s";
    box.appendChild(el);
  }
})();

function burst(count = 90) {
  const box = $("confetti");
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = "piece";
    p.style.left = rand(0, 100) + "%";
    p.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    p.style.setProperty("--dx", rand(-120, 120) + "px");
    p.style.setProperty("--rot", rand(300, 1000) + "deg");
    p.style.animationDuration = rand(2, 4) + "s";
    p.style.animationDelay = rand(0, .6) + "s";
    box.appendChild(p);
    setTimeout(() => p.remove(), 5000);
  }
}

$("openBtn").addEventListener("click", () => {
  const intro = $("intro");
  burst(140);
  intro.classList.add("leave");
  $("invite").hidden = false;
  $("topbar").hidden = false;
  document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  requestAnimationFrame(() => $("invite").classList.add("open"));
  setTimeout(() => (intro.hidden = true), 800);
});

$("partyBtn").addEventListener("click", () => burst(120));
