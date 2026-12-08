"use strict";
// PoB 코드(빌드 전체)를 폰 안에서 풀어 카드로 그린다. 서버·외부 요청 없음(코드는 base64+zlib 이라 브라우저가 직접 푼다).
// 이름 한글화는 data/terms.json(용어 DB)에 있는 것만 한다. 없으면 영문 그대로(옵션 줄은 영문 그대로).
const POB = (() => {
  const SLOT_KO = { "Weapon 1": "무기 1", "Weapon 2": "무기 2 / 보조", "Weapon 1 Swap": "무기 1 (교체)", "Weapon 2 Swap": "무기 2 (교체)",
    Helmet: "투구", "Body Armour": "갑옷", Gloves: "장갑", Boots: "장화", Amulet: "목걸이", Belt: "허리띠" };
  const SLOT_ORDER = ["Weapon 1", "Weapon 2", "Helmet", "Body Armour", "Gloves", "Boots", "Amulet", "Ring 1", "Ring 2", "Ring 3", "Belt",
    "Weapon 1 Swap", "Weapon 2 Swap", "Charm 1", "Charm 2", "Charm 3", "Flask 1", "Flask 2"];
  const META = ["Rarity:", "Unique ID:", "Item Level:", "LevelReq:", "Implicits:", "Quality:", "Sockets:", "Radius:", "Variant:",
    "Selected Variant:", "Requires Level", "Armour:", "Evasion:", "Energy Shield:", "Ward:", "Limited to:", "League:", "Crafted:",
    "Prefix:", "Suffix:", "Catalyst:", "CatalystQuality:", "Rune:", "Talisman Tier:", "Evasion Rating:"];
  const SKIP = new Set(["Corrupted", "Twice Corrupted", "Sanctified", "Mirrored", "Split", "Unmodifiable", "Fractured Item", "Synthesised Item", "New Item", "Selected"]);
  // 스탯 줄: [키, 한글, 표기]. 표기 f: 정수, p: 퍼센트(값이 이미 %), m: 배율(5.4 → 540%)
  const STATS = [["TotalDPS", "DPS", "f"], ["Life", "생명력", "f"], ["EnergyShield", "에너지 보호막", "f"], ["Mana", "마나", "f"], ["Spirit", "정신력", "f"],
    ["Armour", "방어도", "f"], ["Evasion", "회피", "f"], ["TotalEHP", "유효 체력", "f"],
    ["FireResist", "화염 저항", "p"], ["ColdResist", "냉기 저항", "p"], ["LightningResist", "번개 저항", "p"], ["ChaosResist", "카오스 저항", "p"],
    ["CritChance", "치명타 확률", "p"], ["CritMultiplier", "치명타 배율", "m"], ["Speed", "공격/시전 속도", "s"],
    ["Str", "힘", "f"], ["Dex", "민첩", "f"], ["Int", "지능", "f"]];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let KO = null, SK = {}, IC = {};
  const ICON_BASE = "https://cdn.poe2db.tw/image/";    // 그림은 poe2db CDN 을 그대로 불러 쓴다(인터넷이 되어야 보임). 이름→경로 표가 data/icons.json
  const NUM = /\d+(?:\.\d+)?/g;
  const nkey = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

  async function prep(load) {                          // 번역·그림 표를 처음 한 번만 받는다. 하나가 실패해도 나머지는 쓴다(영문·그림 없이 표시)
    if (KO) return;
    KO = new Map();
    const [terms, sk, ic] = await Promise.all(["terms", "statsko", "icons"].map(n => load(n).catch(() => null)));
    if (terms) for (const [en, ko] of terms) if (!KO.has(en)) KO.set(en, ko);
    if (sk) SK = sk;
    if (ic) IC = ic;
  }
  const tr = en => ({ en, ko: KO && KO.get(en) || "" });
  const iconUrl = (...names) => { for (const n of names) { const p = n && IC[nkey(n)]; if (p) return ICON_BASE + p; } return ""; };
  const img = (url, cls) => url ? `<img class="${cls}" src="${esc(url)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()">` : "";

  function koLine(line) {                              // 옵션 줄 한글화: 영어 줄의 숫자를 #로 바꾼 모양으로 표를 찾고, 숫자를 차례로 채운다. 못 찾으면 영문 그대로
    let l = line, pre = "";
    if (l.startsWith("Bonded:")) { pre = "Bonded: "; l = l.slice(7).trim(); }
    const g = l.match(/^Grants Skill: (?:Level (\d+) )?(.+)$/);
    if (g) return `스킬 부여: ${tr(g[2]).ko || g[2]}${g[1] ? ` (Lv ${g[1]})` : ""}`;
    const nums = l.match(NUM) || [], shape = l.replace(NUM, "#");
    for (const c of [shape, /^[+-]/.test(shape) ? shape.slice(1) : "+" + shape]) {
      const t = SK[c];
      if (t) { let i = 0; return pre + t.replace(/#/g, () => nums[i++] ?? "#"); }
    }
    return line;
  }
  const nameHtml = (en, big) => { const t = tr(en); return t.ko ? `${big ? `<b>${esc(t.ko)}</b>` : esc(t.ko)}<span class="en">${esc(en)}</span>` : (big ? `<b>${esc(en)}</b>` : esc(en)); };

  async function decode(code) {                        // PoB 코드 → XML 문서
    let c = code.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    c += "=".repeat((4 - c.length % 4) % 4);
    let bin;
    try { bin = Uint8Array.from(atob(c), ch => ch.charCodeAt(0)); } catch (e) { throw new Error("코드 형식이 맞지 않습니다."); }
    let xml;
    try { xml = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream("deflate"))).text(); }
    catch (e) { throw new Error("코드를 풀지 못했습니다. PoB 코드가 맞는지 확인해 주세요."); }
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    if (doc.querySelector("parsererror") || !doc.querySelector("Build")) throw new Error("PoB 코드 안에서 빌드 정보를 찾지 못했습니다.");
    return doc;
  }
  const looksLikeCode = s => s.replace(/\s+/g, "").length > 200 && /^[A-Za-z0-9_\-+/=\s]+$/.test(s);

  function cleanLine(raw) {                            // 태그 {…} 제거, (a-b) 범위는 굴림값(range)으로 계산하거나 평균
    const rng = raw.match(/\{range:([\d.]+)\}/);
    const line = raw.replace(/^(\{[^}]*\})+/, "").trim();
    const f = n => String(Math.round(n * 10) / 10);
    if (rng) { const x = parseFloat(rng[1]); return line.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => f(+a + (+b - +a) * x)); }
    return line.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => f((+a + +b) / 2));
  }
  function parseItem(text) {
    const L = text.split("\n").map(s => s.trim()).filter(Boolean);
    if (!L.length || !L[0].startsWith("Rarity:")) return null;
    const isMeta = l => META.some(m => l.startsWith(m));
    const names = [];
    let i = 1;
    while (i < L.length && !isMeta(L[i]) && names.length < 2) names.push(L[i++]);
    const ii = L.findIndex(l => l.startsWith("Implicits:"));
    const nImp = ii >= 0 ? parseInt(L[ii].split(":")[1]) || 0 : 0;
    const body = (ii >= 0 ? L.slice(ii + 1) : L.slice(i)).filter(l => !isMeta(l));
    const mods = body.map((l, k) => [cleanLine(l), ii >= 0 && k < nImp]).filter(([l]) => l && !SKIP.has(l));
    return { rarity: L[0].split(":")[1].trim().toUpperCase(), name: names[0] || "?", base: names.length > 1 ? names[1] : "", mods,
      runes: L.filter(l => l.startsWith("Rune:")).map(l => l.slice(5).trim()) };
  }

  function read(doc) {
    const b = doc.querySelector("Build");
    const stats = {};
    b.querySelectorAll("PlayerStat").forEach(e => { stats[e.getAttribute("stat")] = parseFloat(e.getAttribute("value")); });
    const items = doc.querySelector("Items");
    const texts = {};
    items.querySelectorAll(":scope > Item").forEach(e => { texts[e.getAttribute("id")] = e.textContent; });
    const sets = [...items.querySelectorAll(":scope > ItemSet")];
    const set = sets.find(s => s.getAttribute("id") === items.getAttribute("activeItemSet")) || sets[0];
    const placed = set ? [...set.querySelectorAll(":scope > Slot")].map(s => [s.getAttribute("name"), s.getAttribute("itemId")]) : [];
    const specs = [...doc.querySelectorAll("Tree > Spec")];
    const spec = specs[(parseInt(doc.querySelector("Tree")?.getAttribute("activeSpec")) || 1) - 1] || specs[0];
    if (spec) spec.querySelectorAll("Sockets > Socket").forEach(s => placed.push(["Jewel", s.getAttribute("itemId")]));
    const slots = [];
    for (const [slot, id] of placed) {
      if (!id || id === "0" || !texts[id]) continue;
      const it = parseItem(texts[id]);
      if (it) slots.push({ slot, ...it });
    }
    const rank = s => { const k = SLOT_ORDER.indexOf(s); return k < 0 ? 99 : k; };
    slots.sort((a, b) => rank(a.slot) - rank(b.slot));
    const skillSets = [...doc.querySelectorAll("Skills > SkillSet")];
    const ss = skillSets.find(s => s.getAttribute("id") === doc.querySelector("Skills")?.getAttribute("activeSkillSet")) || skillSets[0];
    const groups = ss ? [...ss.querySelectorAll(":scope > Skill")].map((s, k) => ({
      n: k + 1, slot: s.getAttribute("slot"), on: s.getAttribute("enabled") !== "false",
      gems: [...s.querySelectorAll(":scope > Gem")].filter(g => g.getAttribute("nameSpec")).map(g => ({ n: g.getAttribute("nameSpec"), lv: g.getAttribute("level"), on: g.getAttribute("enabled") !== "false" })),
    })).filter(g => g.gems.length) : [];
    return { cls: b.getAttribute("className") || "", asc: b.getAttribute("ascendClassName") || "", level: b.getAttribute("level") || "",
      main: parseInt(b.getAttribute("mainSocketGroup")) || 0, stats, slots, groups };
  }

  const slotLabel = s => SLOT_KO[s] || (s === "Jewel" ? "주얼" : s.replace(/^Ring (\d)$/, "반지 $1").replace(/^Charm (\d)$/, "호신부 $1").replace(/^Flask (\d)$/, "플라스크 $1"));
  const fmt = (v, t) => t === "p" ? `${Math.round(v * 10) / 10}%` : t === "m" ? `${Math.round(v * 100)}%` : t === "s" ? String(Math.round(v * 100) / 100) : Math.round(v).toLocaleString();

  function html(d) {
    const st = STATS.filter(([k]) => Number.isFinite(d.stats[k]) && !(k === "Evasion" && !d.stats[k]))
      .map(([k, ko, t]) => `<div class="st"><small>${ko}</small><strong>${fmt(d.stats[k], t)}</strong></div>`).join("");
    const items = d.slots.map(it => `<li class="item rar-${esc(it.rarity)}">${img(iconUrl(...(it.rarity === "UNIQUE" ? [it.name, it.base] : [it.base, it.name])), "ico")}<div class="ibody">
      <div class="sub"><span class="tag">${esc(slotLabel(it.slot))}</span></div>
      <div class="iname">${nameHtml(it.name, true)}</div>${it.base && it.base !== it.name ? `<div class="sub">${nameHtml(it.base)}</div>` : ""}
      ${it.runes.length ? `<div class="sub">${it.runes.map(r => `<span class="tag">${img(iconUrl(r), "tico")}${nameHtml(r)}</span>`).join("")}</div>` : ""}
      <div class="eff">${it.mods.map(([l, imp]) => { const k = koLine(l); return `<div class="${imp ? "imp" : ""}"${k !== l ? ` title="${esc(l)}"` : ""}>${esc(k)}</div>`; }).join("")}</div></div></li>`).join("");
    const skills = d.groups.map(g => `<li class="item">${img(iconUrl(g.gems[0].n), "ico")}<div class="ibody"><div class="sub">${g.n === d.main ? '<span class="tag k-notable">주력</span>' : ""}${g.slot ? `<span class="tag">${esc(slotLabel(g.slot))}</span>` : ""}</div>
      <div class="iname">${nameHtml(g.gems[0].n, true)} <span class="lv">Lv ${esc(g.gems[0].lv)}</span></div>
      <div class="sub">${g.gems.slice(1).map(m => `<span class="tag${m.on ? "" : " off"}">${img(iconUrl(m.n), "tico")}${nameHtml(m.n)}</span>`).join("")}</div></div></li>`).join("");
    const ascKo = SK["@asc:" + d.asc] || "";
    return `<div class="pobhead"><b>${esc(ascKo || d.asc || d.cls)}</b><span>${ascKo ? `${esc(d.asc)} · ` : ""}${esc(d.cls)}${d.level ? ` · Lv ${esc(d.level)}` : ""}</span></div>
      <h2>주요 스탯</h2><div class="stats">${st}</div>
      <h2>장비 (${d.slots.length})</h2><ul>${items}</ul>
      <h2>스킬 (${d.groups.length})</h2><ul>${skills}</ul>
      <p class="note">PoB 코드를 폰 안에서 풀어 보여 줍니다. 이름·옵션은 용어 DB에서 찾은 것만 한글이고 나머지는 영문 그대로입니다(옵션 줄을 누르면 원문). 그림은 poe2db 에서 불러옵니다.</p>`;
  }

  return { decode, looksLikeCode, read, html, prep };
})();
