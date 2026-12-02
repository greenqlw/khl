const draft = (() => { try { return location.search.includes("preview") && JSON.parse(localStorage.getItem("khl-draft")); } catch (e) { return null; } })();
const D = draft || window.KHL_DATA;
if (draft) document.getElementById("preview").hidden = false;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const safeUrl = u => /^https?:\/\//.test(u) ? u : "";
const logo = t => t.logo ? `<img class="logo" src="${esc(t.logo)}" alt="">` : `<span class="logo ph">${esc(t.name.slice(0, 1))}</span>`;

document.getElementById("scoreboard").innerHTML = D.games.map(g =>
  `<div class="game"><div class="when">${esc(g.when)}</div><div class="teams"><span>${esc(g.home)}</span><span>${esc(g.away)}</span></div></div>`).join("");

document.getElementById("news-list").innerHTML = D.news.map(n => {
  const u = safeUrl(n.url), t = esc(n.title);
  return `<article><time>${esc(n.date)}</time><h3>${u ? `<a href="${esc(u)}">${t}</a>` : t}</h3><p>${esc(n.text)}</p></article>`;
}).join("");

const groups = {};
D.teams.forEach(t => (groups[t.conf + "|" + t.div] ??= []).push(t));
document.getElementById("clubs-list").innerHTML = Object.entries(groups).map(([k, list]) => {
  const [conf, div] = k.split("|");
  return `<section><h3>${esc(div)}</h3><small>Конференция «${esc(conf)}»</small><ul>${list.map(t => {
    const u = safeUrl(t.url), inner = `${logo(t)}${esc(t.name)}`;
    return `<li>${u ? `<a href="${esc(u)}">${inner}</a>` : `<span class="pill">${inner}</span>`}</li>`;
  }).join("")}</ul></section>`;
}).join("");

function renderTable(conf) {
  document.getElementById("standings").innerHTML = D.teams.filter(t => t.conf === conf).map((t, i) =>
    `<tr><td>${i + 1}</td><td><span class="cell">${logo(t)}${esc(t.name)}</span></td><td>${t.gp}</td><td>${t.w}</td><td>${t.wo}</td><td>${t.lo}</td><td>${t.l}</td><td>${t.gf}–${t.ga}</td><td><b>${t.pts}</b></td></tr>`).join("");
}
renderTable("Запад");
document.querySelectorAll(".tabs button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
  renderTable(b.dataset.conf === "west" ? "Запад" : "Восток");
}));

const root = document.documentElement;
try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch (e) {}
document.getElementById("theme").addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
});
const burger = document.querySelector(".burger"), nav = document.getElementById("nav");
burger.addEventListener("click", () => burger.setAttribute("aria-expanded", nav.classList.toggle("open")));
nav.addEventListener("click", () => { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
