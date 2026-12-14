"use strict";
// 오볼 폰: 데이터는 data/*.json 을 탭을 처음 열 때 한 번만 받아 온다(이후 오프라인 캐시).
const $ = s => document.querySelector(s);
const infoEl = $("#info"), q = $("#q"), f1 = $("#f1"), f2 = $("#f2"), list = $("#list"), meta = $("#meta"), more = $("#more");
const PAGE = 60;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s).toLowerCase();

// 부위 이름(영문 → 한글). 확인 못 한 이름은 영문 그대로 둔다.
const CLS = { Amulets: "목걸이", Belts: "허리띠", Body_Armours: "갑옷", Boots: "장화", Bows: "활", Bucklers: "버클러", Charms: "호신부",
  Crossbows: "석궁", Diamond: "다이아몬드 주얼", Emerald: "에메랄드 주얼", Ruby: "루비 주얼", Sapphire: "사파이어 주얼", Flails: "도리깨",
  Foci: "집중구", Gloves: "장갑", Helmets: "투구", One_Hand_Maces: "한손 철퇴", Quarterstaves: "육척봉", Quivers: "화살통", Rings: "반지",
  Sceptres: "셉터", Shields: "방패", Spears: "창", Staves: "지팡이", Talismans: "부적", Traps: "덫", Two_Hand_Maces: "양손 철퇴", Wands: "마법봉" };
const PCAT = { Idols: "우상", SoulCores: "영혼 핵" };   // 시세 분류(영문으로 온 것만). 용어 DB 의 거래·아이템 이름 기준
const catName = c => PCAT[c] || c;
const ATTR = { str: "힘", dex: "민첩", int: "지능" };
function clsName(c) {
  const m = c.match(/^(.*?)((?:_(?:str|dex|int))+)$/);
  if (!m) return CLS[c] || c;
  const a = m[2].slice(1).split("_").map(x => ATTR[x]).join("/");
  return `${CLS[m[1]] || m[1]}(${a})`;
}
const KIND = { keystone: "핵심", notable: "중요", small: "일반", mastery: "마스터리", jewel_socket: "주얼 슬롯" };
const TYPE = { prefix: "접두", suffix: "접미" };

const fmtNum = n => n >= 100 ? Math.round(n).toLocaleString() : n >= 10 ? n.toFixed(1) : n.toFixed(2).replace(/0+$/, "").replace(/[.]$/, "");
const fmtDiv = n => n >= 10 ? fmtNum(n) : n >= 1 ? n.toFixed(2) : n.toFixed(3);
function ago(t) {
  const m = Math.max(0, Math.round((Date.now() / 1000 - t) / 60));
  return m < 60 ? `${m}분 전` : m < 2880 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`;
}
let priceInfo = null;
const cache = {};
async function load(name) {
  if (!cache[name]) {
    const r = await fetch(`data/${name}.json`, { cache: "no-cache" });
    if (!r.ok) throw new Error(name);
    cache[name] = await r.json();
  }
  return cache[name];
}

// 탭 정의: file, 검색 대상 텍스트, 필터 목록, 한 줄 그리기
const TABS = {
  affix: {
    file: "affixes", ph: "접사 검색 (예: 생명력, 화염 저항)",
    text: r => r[3] + " " + r[4] + " " + clsName(r[0]),
    filters: d => [["전체 부위", [...new Set(d.map(r => r[0]))].sort((a, b) => clsName(a).localeCompare(clsName(b), "ko")).map(c => [c, clsName(c)])],
                   ["접두·접미 전체", [["prefix", "접두"], ["suffix", "접미"]]]],
    test: (r, a, b) => (!a || r[0] === a) && (!b || r[1] === b),
    sort: (x, y) => y[2] - x[2],
    row: (r, h) => `<li class="r"><div class="l"><div class="eff1">${h(r[4])}</div><div class="sub"><span class="tag">${esc(clsName(r[0]))}</span><span class="tag ${r[1]}">${TYPE[r[1]] || r[1]}</span>${r[3] ? h(r[3]) : ""}</div></div><div class="p"><small>요구 레벨</small><strong>${r[2]}</strong></div></li>`,
  },
  passive: {
    file: "passives", ph: "패시브 검색 (한글·영문·효과)",
    text: r => r[0] + " " + r[1] + " " + r[4].join(" ") + " " + r[3] + " " + (r[5] || ""),
    filters: d => [["전체 종류", Object.entries(KIND)], ["전체 승천", [...new Map(d.filter(r => r[3]).map(r => [r[3], r[5] || r[3]])).entries()].sort((a, b) => a[0].localeCompare(b[0]))]],
    test: (r, a, b) => (!a || r[2] === a) && (!b || r[3] === b),
    sort: null,
    row: (r, h) => `<li><b>${h(r[0])}</b><div class="sub"><span class="tag k-${r[2]}">${KIND[r[2]] || r[2]}</span>${r[3] ? `<span class="tag">${esc(r[5] || r[3])}</span>` : ""}${h(r[1])}</div><div class="eff">${r[4].map(x => `<div>${h(x)}</div>`).join("")}</div></li>`,
  },
  emotion: {
    file: "emotions", ph: "액체 감정 검색 (이름·감정·효과)",
    text: r => r[0] + " " + r[1].join(" ") + " " + r[2].join(" "),
    filters: d => [["감정 전체", [...new Set(d.flatMap(r => r[1]))].sort().map(x => [x, x])]],
    test: (r, a) => !a || r[1].includes(a),
    sort: null,
    row: (r, h) => `<li><b>${h(r[0])}</b><div class="sub">${r[1].map(e => `<span class="tag">${esc(e)}</span>`).join("")}</div><div class="eff">${r[2].map(x => `<div>${h(x)}</div>`).join("")}</div></li>`,
  },
  price: {
    file: "prices", ph: "시세 검색 (예: 신성한 오브, 카오스, 룬)",
    text: r => r[0] + " " + r[1] + " " + catName(r[1]),
    filters: () => [null, null],                      // 분류 필터는 쓰지 않는다(검색창만)
    test: () => true,
    sort: (x, y) => y[2] - x[2],
    row: (r, h) => {                                  // 큰 숫자는 보기 편한 단위(디바인 ≥1, 아니면 카오스, 아니면 엑잘)
      const u = r[2] >= 1 ? ["디바인", fmtDiv(r[2]), `카오스 ${fmtNum(r[3])}`] : r[3] >= 1 ? ["카오스", fmtNum(r[3]), `엑잘 ${fmtNum(r[4])}`] : ["엑잘", fmtNum(r[4]), ""];
      return `<li class="r">${pimg(r, "ico sm")}<div class="l"><b>${h(r[0])}</b><div class="sub"><span class="tag">${esc(catName(r[1]))}</span>거래량 ${fmtNum(r[5])}</div></div><div class="p"><strong>${u[1]}</strong><small>${u[0]}</small>${u[2] ? `<small>${u[2]}</small>` : ""}</div></li>`;
    },
  },
  term: {
    file: "terms", ph: "용어 검색 (영문 ↔ 한글)",
    text: r => r[0] + " " + r[1],
    filters: d => [["분류 전체", [...new Set(d.map(r => r[2]))].sort().map(x => [x, x])]],
    test: (r, a) => !a || r[2] === a,
    sort: null,
    row: (r, h) => `<li class="r"><div class="l"><b>${h(r[1])}</b><div class="sub">${h(r[0])}</div></div><div class="p"><span class="tag">${esc(r[2])}</span></div></li>`,
  },
};

// 화면에 쓰는 탭은 시세·닌자 둘뿐이다. affix·passive·emotion·term 정의는 나중에 다른 탭으로 채울 때 참고하려 남겨 둔다(화면에서는 뺌).
let cur = "price", data = [], hits = [], shown = 0, words = [];
function hl(s) {                                      // 검색어 강조: 원문에서 위치를 찾아 구간별로 이스케이프(정규식 안 씀)
  s = String(s);
  const low = s.toLowerCase(), rg = [];
  for (const w of words) for (let i = low.indexOf(w); w && i >= 0; i = low.indexOf(w, i + w.length)) rg.push([i, i + w.length]);
  if (!rg.length) return esc(s);
  rg.sort((a, b) => a[0] - b[0]);
  let out = "", pos = 0;
  for (const [a, b] of rg) {
    if (b <= pos) continue;
    const st = Math.max(a, pos);
    out += esc(s.slice(pos, st)) + "<mark>" + esc(s.slice(st, b)) + "</mark>";
    pos = b;
  }
  return out + esc(s.slice(pos));
}
const pimg = (r, cls) => r[6] ? `<img class="${cls}" src="https://web.poecdn.com/gen/image/${esc(r[6])}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
function top9() {                                     // 검색어가 없을 때의 시세 화면: 가격 1~9위를 그림과 함께 3×3 으로
  const rows = hits.slice(0, 9);
  list.className = "top9";
  list.innerHTML = rows.map((r, i) => {
    const u = r[2] >= 1 ? [fmtDiv(r[2]), "디바인"] : r[3] >= 1 ? [fmtNum(r[3]), "카오스"] : [fmtNum(r[4]), "엑잘"];
    return `<li class="t9"><span class="rk">${i + 1}</span>${pimg(r, "t9img")}<b>${esc(r[0])}</b><strong>${u[0]}</strong><small>${u[1]}</small></li>`;
  }).join("");
  more.hidden = true;
  meta.textContent = "";
  infoEl.innerHTML = priceInfo ? priceChips(priceInfo) : "";
}
function draw(append) {
  const T = TABS[cur];
  list.className = "";
  if (cur === "price" && !words.length) return top9();   // 시세는 검색어가 없으면 1~9위만 보여 주고 아래 목록은 없다
  if (!append) { list.innerHTML = ""; shown = 0; }
  const part = hits.slice(shown, shown + PAGE);
  list.insertAdjacentHTML("beforeend", part.map(r => T.row(r, hl)).join(""));
  shown += part.length;
  more.hidden = shown >= hits.length;
  meta.textContent = hits.length ? `${hits.length.toLocaleString()}건${shown < hits.length ? ` 중 ${shown}건 표시` : ""}` : "결과 없음";
  infoEl.innerHTML = priceInfo ? priceChips(priceInfo) : "";
}
function priceChips(p) {                              // 시세는 만든 시각을 항상 보여 준다(낡은 값을 모르고 쓰지 않게)
  const old = Date.now() / 1000 - p.t > 6 * 3600;
  return `<span class="chip">${esc(p.league)}</span><span class="chip ${old ? "warn" : ""}">poe.ninja ${ago(p.t)} 기준${old ? " · 오래됨" : ""}</span><span class="chip">1디바인 = 카오스 ${fmtNum(p.chaos_per_div)}</span>`;
}
function search() {
  if (!TABS[cur]) return;                             // 닌자 화면에서는 목록 검색 없음
  const T = TABS[cur];
  words = norm(q.value).split(/\s+/).filter(Boolean);
  const a = f1.hidden ? "" : f1.value, b = f2.hidden ? "" : f2.value;
  hits = data.filter(r => T.test(r, a, b) && (() => { const s = norm(T.text(r)); return words.every(w => s.includes(w)); })());
  if (T.sort && !words.length) hits.sort(T.sort);
  draw(false);
}
function fill(sel, def) {
  sel.hidden = !def; sel.innerHTML = "";
  if (!def) return;
  sel.insertAdjacentHTML("beforeend", `<option value="">${def[0]}</option>` + def[1].map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join(""));
}
const ninja = $("#ninja"), browse = $("#browse"), nurl = $("#nurl"), nmsg = $("#nmsg");
// 닌자 탭: poe.ninja 는 다른 사이트 안에 끼워 넣는 것(iframe)을 막고 스크립트 접근도 막아 두어, 앱 안에 띄우지 않고 브라우저 새 탭으로 연다.
const NINJA_HOST = "poe.ninja";
function ninjaUrl(s) {                                // 입력을 poe.ninja 주소로 바꾼다. 다른 사이트 주소는 거부(빈 문자열)
  s = s.trim();
  if (!s) return "";
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) {           // 주소 머리가 없으면: poe.ninja/… 이거나 poe2/… 같은 poe.ninja 안의 경로일 때만 받아 준다(아무 글이나 주소로 보지 않는다)
    if (/^(www\.)?poe\.ninja(\/|$)/i.test(s)) s = "https://" + s;
    else if (/^\/?poe2?(\/|$)/i.test(s)) s = "https://" + NINJA_HOST + "/" + s.replace(/^\/+/, "");
    else return "";
  }
  try {
    const u = new URL(s);
    if (u.hostname !== NINJA_HOST && !u.hostname.endsWith("." + NINJA_HOST)) return "";
    u.protocol = "https:";
    return u.href;
  } catch (e) { return ""; }
}
function nrecent() {                                   // 최근 주소: 문자열이고 300자 이하인 poe.ninja 주소만(예전 시험에서 코드가 붙은 긴 글이 저장돼 있어도 버린다)
  try { return JSON.parse(localStorage.getItem("nrecent") || "[]").filter(u => typeof u === "string" && u.length <= 300 && ninjaUrl(u)); } catch (e) { return []; }
}
async function myCharCode() {                         // PC 에서 올려 둔 내 캐릭터 코드(data/mychar.txt, save_mychar.py). 없으면 ""
  try { const r = await fetch("data/mychar.txt", { cache: "no-store" }); const t = r.ok ? (await r.text()).trim() : ""; return POB.looksLikeCode(t) ? t : ""; } catch (e) { return ""; }
}
$("#mychar").addEventListener("click", async () => { const c = await myCharCode(); if (c) { nurl.value = ""; showBuild(c); } else nmsg.textContent = "올려 둔 캐릭터가 없습니다. PC 에서 내캐릭터올리기.bat 을 실행하세요."; });
function drawNinja() {
  myCharCode().then(c => { $("#mychar").hidden = !c; });
  const l = nrecent();
  $("#nrecent").innerHTML = l.length ? `<h2>최근 연 주소</h2><div class="chips">${l.map(u => `<button data-u="${esc(u)}">${esc(u.replace(/^https:\/\/poe\.ninja\/?/, "") || "poe.ninja")}</button>`).join("")}</div>` : "";
}
function openNinja(u) {
  nmsg.textContent = "열린 화면에서 \"Path of Building 가져오기 코드\" 옆 \"클립보드에 복사\"를 누른 뒤, 여기 입력창에 붙여넣으세요.";
  rememberNinja(u);
  drawNinja();
  window.open(u, "_blank", "noopener");
}
async function openTab(tab) {                         // 이름을 open 으로 하면 window.open 을 덮어써 닌자 '열기'가 깨진다
  cur = tab;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === tab));
  ninja.hidden = tab !== "ninja"; browse.hidden = tab === "ninja";
  scrollTo(0, 0);
  if (tab === "ninja") { drawNinja(); return; }
  const T = TABS[tab];
  q.placeholder = T.ph; q.value = ""; list.innerHTML = ""; infoEl.innerHTML = ""; more.hidden = true; meta.textContent = "불러오는 중…";
  try { data = await load(T.file); } catch (e) { meta.textContent = "데이터를 못 불러왔습니다. 연결을 확인하세요."; return; }
  if (cur !== tab) return;                            // 불러오는 사이 다른 탭으로 옮긴 경우
  if (!Array.isArray(data)) { priceInfo = data; data = data.rows; } else priceInfo = null;   // 시세는 {t, league, rows}
  const defs = T.filters(data);
  fill(f1, defs[0]); fill(f2, defs[1]);
  try { localStorage.setItem("tab", tab); } catch (e) {}
  search();
}
let tm;
q.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(search, 120); });
async function showBuild(code) {                      // PoB 코드를 폰 안에서 풀어 카드로 그린다(pobview.js)
  nmsg.textContent = "코드를 푸는 중…";
  try {
    let doc, err;
    for (let k = 0; k < 120 && !doc; k++) {            // 코드 앞에 주소 조각이 붙어 있으면(예: …/character/이름%90 + 코드) 앞에서부터 한 글자씩 떼며 풀어 본다
      try { doc = await POB.decode(code.slice(k)); if (k) nurl.value = code.slice(k); } catch (e) { err = err || e; }
    }
    if (!doc) throw err;
    await POB.prep(load);
    $("#nbuild").innerHTML = POB.html(POB.read(doc));
    nmsg.textContent = "";
    $("#nbuild").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { $("#nbuild").innerHTML = ""; nmsg.textContent = e.message || "코드를 읽지 못했습니다."; }
}
// 입력 글 안에 PoB 코드(영문·숫자·_-+/= 로만 된 200자 이상 덩어리)가 있으면 그것을 꺼낸다. 앞에 주소가 남은 채 붙여넣어도 코드로 본다.
const codeIn = s => { const m = s.match(/[A-Za-z0-9_\-+/=]{200,}/g); return m ? m.sort((a, b) => b.length - a.length)[0] : ""; };
function showGuide(u) {                               // 주소를 넣었을 때: 앱 안에서는 못 보니, 코드 받는 순서와 '열기' 버튼(새 탭)을 보여 준다
  nmsg.textContent = "";
  $("#nbuild").innerHTML = `<div class="guide flash"><b>주소만으로는 앱 안에서 캐릭터를 볼 수 없습니다</b>
    <p class="gnote">poe.ninja 가 외부에서 캐릭터 정보를 가져가는 것과 앱 안에 끼워 넣는 것을 막고 있습니다. 대신 <b>PoB 코드</b>를 붙여넣으면 보여 줄 수 있습니다.</p>
    <ol><li>아래 버튼으로 poe.ninja 를 엽니다(새 탭).</li>
    <li>화면을 아래로 내려 <b>PATH OF BUILDING 가져오기 코드</b> 칸의 <b>클립보드에 복사</b>를 누릅니다.</li>
    <li>이 앱으로 돌아와 입력창을 눌러 붙여넣으면 장비·스킬·스탯이 바로 나옵니다.</li></ol>
    <a class="go" href="${esc(u)}" target="_blank" rel="noopener" data-rec="${esc(u)}">poe.ninja 열기 ↗</a></div>`;
}
function rememberNinja(u) { try { localStorage.setItem("nrecent", JSON.stringify([u, ...nrecent().filter(x => x !== u)].slice(0, 6))); } catch (e) {} }
function go() {
  const v = nurl.value.trim();
  const flat = v.replace(/\s+/g, "");                  // 코드가 줄바꿈·공백으로 끊겨 들어와도 이어 붙여서 본다
  if (!v) { nmsg.textContent = "poe.ninja 주소나 PoB 코드를 넣어 주세요."; return; }
  const code = codeIn(flat);
  if (code && POB.looksLikeCode(code)) { nurl.value = code; return showBuild(code); }
  const u = ninjaUrl(v);
  if (u) { showGuide(u); }   // 주소는 자동으로 열지 않는다(앱을 떠나 버리므로). 안내 카드의 '열기' 링크를 눌러야 열린다
  else nmsg.textContent = "poe.ninja 주소나 PoB 코드만 넣을 수 있습니다.";
}
$("#nform").addEventListener("submit", e => { e.preventDefault(); go(); });
nurl.addEventListener("focus", () => nurl.select());   // 눌러 붙여넣으면 남아 있던 글을 덮어쓴다
nurl.addEventListener("paste", e => {                 // 코드를 붙여넣으면 입력창 전체를 코드로 바꾸고 바로 보여 준다
  const txt = (e.clipboardData && e.clipboardData.getData("text")) || "";
  const code = codeIn(txt.replace(/\s+/g, ""));
  if (code && POB.looksLikeCode(code)) { e.preventDefault(); nurl.value = code; showBuild(code); return; }
  const u = /^https?:\/\//i.test(txt.trim()) ? ninjaUrl(txt) : "";
  if (u) { e.preventDefault(); nurl.value = txt.trim(); showGuide(u); }       // 주소를 붙여넣으면 바로 안내(이동하지 않음)
});
document.addEventListener("click", e => {
  const r = e.target.closest("[data-rec]");           // 안내의 '열기' 버튼(링크): 이동은 링크가 하고, 여기서는 최근 목록만 적는다
  if (r) { rememberNinja(r.dataset.rec); return; }
  const b = e.target.closest("[data-u]");             // 바로가기·최근 주소 버튼(직접 누른 것이라 새 탭으로 연다)
  if (b) openNinja(b.dataset.u);
});
f1.addEventListener("change", search); f2.addEventListener("change", search);
more.addEventListener("click", () => draw(true));
$("#tabs").addEventListener("click", e => { const t = e.target.dataset && e.target.dataset.t; if (t) openTab(t); });
const netEl = $("#net");
const net = () => { netEl.textContent = navigator.onLine ? "" : "오프라인"; };
addEventListener("online", net); addEventListener("offline", net); net();
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
if (new URLSearchParams(location.search).get("theme") === "dark") document.documentElement.dataset.theme = "dark";   // ?theme=dark 로 어두운 화면 강제(시험용)
const AD_SLOT = true;                                  // 광고 자리(지금은 자리만, 실제 광고 없음). 끄려면 false. 광고 네트워크가 정해지면 #ad 안에 연결한다
$("#ad").hidden = !AD_SLOT;
const first = new URLSearchParams(location.search).get("tab");     // ?tab=ninja 로 바로 열기(시험용). 없으면 시세
openTab(first === "ninja" || TABS[first] ? first : "price");

// ---- 업데이트 버튼: 최신 화면(app.js 등)과 시세를 다시 받는다. 새 버전·새 시세가 있으면 버튼이 금색으로 바뀐다 ----
const APP_V = "obolphone-v28";                          // sw.js 의 V 와 같게 둔다(화면을 바꿀 때 둘 다 올린다)
const updBtn = $("#upd");
async function checkNew() {                             // 서버의 sw.js 버전·시세 시각을 지금 화면과 비교
  try {
    const [s, p] = await Promise.all([fetch("sw.js", { cache: "no-store" }).then(r => r.text()),
                                      fetch("data/prices.json", { cache: "no-store" }).then(r => r.json())]);
    const v = (s.match(/const V = "([^"]+)"/) || [])[1];
    const newApp = v && v !== APP_V, newPrice = priceInfo && p.t > priceInfo.t;
    if (newApp || newPrice) { updBtn.classList.add("new"); updBtn.textContent = newApp ? "⬆ 새 버전 · 업데이트" : "⬆ 새 시세 · 업데이트"; }
  } catch (e) { /* 오프라인이면 조용히 넘어간다 */ }
}
updBtn.addEventListener("click", async () => {
  if (!navigator.onLine) { updBtn.textContent = "오프라인 — 연결 후 다시"; return; }
  updBtn.disabled = true; updBtn.textContent = "업데이트 중…";
  try {                                                 // 브라우저 임시 저장본(10분 보관)을 먼저 새로 받아 둔다
    await Promise.all(["./", "index.html", "styles.css", "app.js", "pobview.js", "sw.js", "data/prices.json"].map(u => fetch(u, { cache: "reload" }).catch(() => {})));
  } catch (e) {}
  try {
    if ("serviceWorker" in navigator) for (const reg of await navigator.serviceWorker.getRegistrations()) await reg.unregister();
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
  } catch (e) { /* 지우지 못해도 아래에서 새로 받는다 */ }
  location.replace(location.pathname + "?u=" + Date.now() + (location.search.includes("tab=ninja") ? "&tab=ninja" : ""));
});
setTimeout(checkNew, 2500);
