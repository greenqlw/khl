const KEY = "khl-draft", CONFS = ["Запад", "Восток"];
const clone = o => JSON.parse(JSON.stringify(o));
let D;
try { D = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
D = D || clone(window.KHL_DATA);
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NUM = ["gp", "w", "wo", "lo", "l", "gf", "ga", "pts"];

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); $("status").textContent = "Черновик сохранён"; }
  catch (e) { $("status").textContent = "Не удалось сохранить: слишком большие логотипы"; }
}
function lists() {
  $("dl-teams").innerHTML = D.teams.map(t => `<option value="${esc(t.name)}">`).join("");
  $("dl-divs").innerHTML = [...new Set(D.teams.map(t => t.div))].map(d => `<option value="${esc(d)}">`).join("");
}

function teamRow(t, i, pos) {
  const n = k => `<td class="n"><input type="number" min="0" data-i="${i}" data-k="${k}" value="${t[k]}"></td>`;
  return `<tr>
    <td>${pos}</td>
    <td><div class="lg">${t.logo ? `<img class="logo" src="${esc(t.logo)}" alt=""><button data-act="nologo" data-i="${i}" title="Убрать логотип">×</button>` : `<span class="logo ph">${esc((t.name || "?")[0])}</span>`}
      <label>Логотип<input type="file" accept="image/*" data-logo="${i}" hidden></label></div></td>
    <td class="nm"><input data-i="${i}" data-k="name" value="${esc(t.name)}"></td>
    <td><select data-i="${i}" data-k="conf" data-re="1">${CONFS.map(c => `<option${c === t.conf ? " selected" : ""}>${c}</option>`).join("")}</select></td>
    <td class="dv"><input list="dl-divs" data-i="${i}" data-k="div" value="${esc(t.div)}"></td>
    ${["gp","w","wo","lo","l","gf","ga","pts"].map(n).join("")}
    <td><button data-act="up" data-i="${i}" title="Выше">↑</button><button data-act="down" data-i="${i}" title="Ниже">↓</button><button class="del" data-act="del" data-i="${i}" title="Удалить">✕</button></td></tr>`;
}
function renderTeams() {
  lists();
  $("tab-teams").innerHTML = CONFS.map(c => {
    const rows = D.teams.map((t, i) => [t, i]).filter(([t]) => t.conf === c);
    return `<h2>${c}</h2><div class="scroll"><table><thead><tr><th>#</th><th>Лого</th><th>Клуб</th><th>Конф.</th><th>Дивизион</th><th>И</th><th>В</th><th>ВО</th><th>ПО</th><th>П</th><th>ШЗ</th><th>ШП</th><th>О</th><th></th></tr></thead>
      <tbody>${rows.map(([t, i], p) => teamRow(t, i, p + 1)).join("")}</tbody></table></div>
      <div class="bar"><button class="btn sm" data-act="add" data-conf="${c}">+ Добавить команду</button>
      <button class="btn sm ghost" data-act="sort" data-conf="${c}">Отсортировать по очкам</button>
      <button class="btn sm ghost" data-act="calc" data-conf="${c}">Пересчитать И и О</button></div>`;
  }).join("") + `<p class="howto">«Пересчитать»: И = В + ВО + ПО + П; О = 2×(В + ВО) + ПО. Если у вас другая система очков, правьте значения вручную.</p>`;
}
function renderGames() {
  lists();
  $("tab-games").innerHTML = D.games.map((g, i) => `<div class="f">
    <input data-g="${i}" data-k="when" value="${esc(g.when)}" placeholder="Когда">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input list="dl-teams" data-g="${i}" data-k="home" value="${esc(g.home)}" placeholder="Хозяева"><input list="dl-teams" data-g="${i}" data-k="away" value="${esc(g.away)}" placeholder="Гости"></div>
    <button data-act="delg" data-i="${i}">✕</button></div>`).join("") + `<div class="bar"><button class="btn sm" data-act="addg">+ Добавить матч</button></div>`;
}
function renderNews() {
  $("tab-news").innerHTML = D.news.map((n, i) => `<div class="f news">
    <input data-n="${i}" data-k="title" value="${esc(n.title)}" placeholder="Заголовок">
    <input data-n="${i}" data-k="date" value="${esc(n.date)}" placeholder="Дата">
    <input data-n="${i}" data-k="url" value="${esc(n.url)}" placeholder="Ссылка (необязательно)">
    <button data-act="deln" data-i="${i}">✕</button>
    <textarea data-n="${i}" data-k="text" placeholder="Текст">${esc(n.text)}</textarea></div>`).join("") + `<div class="bar"><button class="btn sm" data-act="addn">+ Добавить новость</button></div>`;
}
const renderAll = () => { renderTeams(); renderGames(); renderNews(); };

function swap(i, dir) {
  const c = D.teams[i].conf; let j = i + dir;
  while (D.teams[j] && D.teams[j].conf !== c) j += dir;
  if (!D.teams[j]) return;
  [D.teams[i], D.teams[j]] = [D.teams[j], D.teams[i]];
}
function reorderConf(conf, fn) {
  const idx = D.teams.map((t, i) => t.conf === conf ? i : -1).filter(i => i >= 0);
  const sorted = fn(idx.map(i => D.teams[i]));
  idx.forEach((i, k) => D.teams[i] = sorted[k]);
}
function toLogo(file, cb) {
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => {
    const s = 96, c = document.createElement("canvas"); c.width = c.height = s;
    const k = Math.min(s / im.width, s / im.height), w = im.width * k, h = im.height * k;
    c.getContext("2d").drawImage(im, (s - w) / 2, (s - h) / 2, w, h); cb(c.toDataURL("image/png"));
  }; im.src = r.result; };
  r.readAsDataURL(file);
}

document.addEventListener("input", e => {
  const el = e.target, k = el.dataset.k; if (!k) return;
  const src = el.dataset.i !== undefined ? D.teams[+el.dataset.i] : el.dataset.g !== undefined ? D.games[+el.dataset.g] : D.news[+el.dataset.n];
  src[k] = NUM.includes(k) ? (+el.value || 0) : el.value;
  if (el.dataset.re) renderTeams();
  save();
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.dataset.logo !== undefined && el.files[0]) toLogo(el.files[0], url => { D.teams[+el.dataset.logo].logo = url; save(); renderTeams(); });
  if (el.id === "import" && el.files[0]) el.files[0].text().then(txt => {
    try { const o = JSON.parse(txt.replace(/^[^{]*/, "").replace(/;\s*$/, "")); if (!o.teams || !o.games || !o.news) throw 0; D = o; save(); renderAll(); $("status").textContent = "Файл загружен"; }
    catch (err) { $("status").textContent = "Не удалось прочитать файл"; }
  });
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.tab) {
    document.querySelectorAll("[data-tab]").forEach(x => { x.classList.toggle("on", x === b); $("tab-" + x.dataset.tab).hidden = x !== b; });
    return;
  }
  const a = b.dataset.act, i = +b.dataset.i, c = b.dataset.conf;
  if (a === "up" || a === "down") { swap(i, a === "up" ? -1 : 1); renderTeams(); }
  else if (a === "del") { if (!confirm("Удалить «" + D.teams[i].name + "»?")) return; D.teams.splice(i, 1); renderTeams(); }
  else if (a === "nologo") { D.teams[i].logo = ""; renderTeams(); }
  else if (a === "add") { const last = [...D.teams].reverse().find(t => t.conf === c);
    D.teams.push({ id: "team" + Date.now(), name: "Новая команда", conf: c, div: last ? last.div : "Дивизион", logo: "", url: "", gp: 0, w: 0, wo: 0, lo: 0, l: 0, gf: 0, ga: 0, pts: 0 }); renderTeams(); }
  else if (a === "sort") { reorderConf(c, l => [...l].sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga))); renderTeams(); }
  else if (a === "calc") { D.teams.filter(t => t.conf === c).forEach(t => { t.gp = t.w + t.wo + t.lo + t.l; t.pts = 2 * (t.w + t.wo) + t.lo; }); renderTeams(); }
  else if (a === "addg") { D.games.push({ when: "", home: "", away: "" }); renderGames(); }
  else if (a === "delg") { D.games.splice(i, 1); renderGames(); }
  else if (a === "addn") { D.news.unshift({ title: "", date: "", text: "", url: "" }); renderNews(); }
  else if (a === "deln") { D.news.splice(i, 1); renderNews(); }
  else return;
  save();
});
const dataText = () => "window.KHL_DATA = " + JSON.stringify(D, null, 1) + ";\n";
$("download").addEventListener("click", () => {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([dataText()], { type: "text/javascript" })); a.download = "data.js"; a.click();
});

// Публикация через GitHub API
const CK = "khl-gh", C = { owner: "", repo: "", branch: "main", path: "data.js", token: "" };
try { Object.assign(C, JSON.parse(localStorage.getItem(CK))); } catch (e) {}
if (!C.owner && /\.github\.io$/.test(location.hostname)) {
  C.owner = location.hostname.split(".")[0];
  const seg = location.pathname.split("/")[1];
  C.repo = seg && !seg.endsWith(".html") ? seg : C.owner + ".github.io";
}
["owner", "repo", "branch", "path", "token"].forEach(k => {
  const el = $("c-" + k); el.value = C[k];
  el.addEventListener("input", () => { C[k] = el.value.trim(); try { localStorage.setItem(CK, JSON.stringify(C)); } catch (e) {} });
});
const b64 = s => btoa(unescape(encodeURIComponent(s)));
const apiErr = async r => {
  let m = ""; try { m = (await r.json()).message; } catch (e) {}
  const hint = r.status === 401 ? "токен неверный или истёк" : r.status === 403 ? "у токена нет права Contents: Read and write" : r.status === 404 ? "репозиторий не найден или токен не имеет к нему доступа" : r.status === 409 || r.status === 422 ? "файл изменился на GitHub, попробуйте ещё раз" : m;
  return new Error(r.status + ": " + hint);
};
async function publish() {
  if (!C.owner || !C.repo || !C.token) {
    document.querySelector('[data-tab="publish"]').click();
    $("status").textContent = "Заполните настройки публикации"; return;
  }
  const btn = $("publish"); btn.disabled = true; $("status").textContent = "Публикую…";
  const url = `https://api.github.com/repos/${encodeURIComponent(C.owner)}/${encodeURIComponent(C.repo)}/contents/${C.path.split("/").map(encodeURIComponent).join("/")}`;
  const h = { Authorization: "Bearer " + C.token, Accept: "application/vnd.github+json" };
  try {
    let sha;
    const g = await fetch(url + "?ref=" + encodeURIComponent(C.branch), { headers: h, cache: "no-store" });
    if (g.ok) sha = (await g.json()).sha; else if (g.status !== 404) throw await apiErr(g);
    const body = { message: "Обновление данных через админ-панель", content: b64(dataText()), branch: C.branch };
    if (sha) body.sha = sha;
    const p = await fetch(url, { method: "PUT", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!p.ok) throw await apiErr(p);
    $("status").textContent = "Опубликовано. Сайт обновится через 1–2 минуты";
  } catch (e) { $("status").textContent = "Ошибка: " + e.message; }
  finally { btn.disabled = false; }
}
$("publish").addEventListener("click", publish);
$("reset").addEventListener("click", () => {
  if (!confirm("Сбросить все правки в браузере?")) return;
  try { localStorage.removeItem(KEY); } catch (e) {}
  D = clone(window.KHL_DATA); renderAll(); $("status").textContent = "Черновик сброшен";
});
renderAll();
