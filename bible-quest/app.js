/* Verse Quest — a Bible memory adventure for kids.
 * Everything runs in the browser; progress is saved on this device.
 */
(function () {
  "use strict";

  const D = window.VQ_DATA;
  const KEY = "verseQuest.v1";
  const STAGES = [
    { key: "read", icon: "👀", name: "Read & Listen", desc: "Hear it and read it out loud 3 times" },
    { key: "blanks", icon: "🧩", name: "Missing Words", desc: "Tap the words that fill the blanks" },
    { key: "build", icon: "🔀", name: "Verse Builder", desc: "Put the pieces in the right order" },
    { key: "path", icon: "🧠", name: "Memory Path", desc: "Only first letters! Pick each next word" }
  ];
  const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];
  const AVATARS = ["🦁", "🐑", "🦅", "🐟", "🕊️", "🐻", "🦊", "🐢", "🦄", "🐰", "🐯", "🐼"];
  const CHEERS = [
    "Hide God's Word in your heart — let's play!",
    "Every verse you learn is a treasure!",
    "You're doing amazing. Keep going!",
    "A little practice every day makes it stick!",
    "Ready for an adventure in the Bible?"
  ];

  const $ = (s) => document.querySelector(s);
  const app = $("#app");

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const norm = (w) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']/g, "");
  const clean = (w) => w.replace(/^[^\w']+|[^\w']+$/g, "");
  const words = (t) => t.trim().split(/\s+/);
  function today() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const addDays = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
  const starStr = (n, max = 3) => '<span class="stars">' + "★".repeat(n) + '<span class="off">' + "★".repeat(Math.max(0, max - n)) + "</span></span>";

  /* ---------- state ---------- */
  const fresh = () => ({
    name: "", avatar: "🦁", xp: 0, streak: { count: 0, last: null }, v: {}, reading: {},
    badges: [], custom: [], journal: {}, studyOpens: 0, reviews: 0, perfect: false,
    sound: true, unlockAll: false, daily: { date: null, done: 0, bonus: false }
  });
  let S;
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* private mode */ }
    S = Object.assign(fresh(), saved || {});
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  /* ---------- content access ---------- */
  function verse(id) {
    if (D.verses[id]) return Object.assign({ id }, D.verses[id]);
    const c = S.custom.find((x) => x.id === id);
    return c ? Object.assign({ custom: true }, c) : null;
  }
  function worlds() {
    const ws = D.worlds.slice();
    if (S.custom.length) ws.push({ id: "mine", name: "My Bible Verses", icon: "✍️", color: "#e2557a", verses: S.custom.map((c) => c.id) });
    return ws;
  }
  const prog = (id) => (S.v[id] = S.v[id] || { stars: [0, 0, 0, 0], box: 0, due: null });
  const mastered = (id) => !!(S.v[id] && S.v[id].stars.every((s) => s > 0));
  const totalStars = (id) => (S.v[id] ? S.v[id].stars.reduce((a, b) => a + b, 0) : 0);
  function worldUnlocked(i) {
    const ws = worlds();
    if (S.unlockAll || i === 0 || ws[i].id === "mine") return true;
    const prev = ws[i - 1].verses;
    return prev.filter(mastered).length >= Math.min(3, prev.length);
  }
  function verseUnlocked(id) {
    if (S.unlockAll) return true;
    const ws = worlds();
    for (let i = 0; i < ws.length; i++) {
      const idx = ws[i].verses.indexOf(id);
      if (idx < 0) continue;
      if (!worldUnlocked(i)) return false;
      return ws[i].id === "mine" || idx === 0 || mastered(ws[i].verses[idx - 1]);
    }
    return false;
  }
  const stageUnlocked = (id, k) => k === 0 || prog(id).stars[k - 1] > 0 || S.unlockAll;
  function allVerseIds() { return worlds().flatMap((w) => w.verses); }
  function dueReviews() {
    const t = today();
    return allVerseIds().filter((id) => mastered(id) && S.v[id].due && S.v[id].due <= t);
  }
  function nextPlay() {
    for (const id of allVerseIds()) {
      if (!verseUnlocked(id) || mastered(id)) continue;
      const k = prog(id).stars.findIndex((s) => s === 0);
      return { id, k };
    }
    return null;
  }
  function nextStory() {
    return D.stories.find((s) => !S.reading[s.id]) || null;
  }
  const storyUnlocked = (i) => S.unlockAll || i === 0 || !!S.reading[D.stories[i - 1].id];
  function rank(xp = S.xp) {
    let r = D.ranks[0], next = null;
    for (let i = 0; i < D.ranks.length; i++) {
      if (xp >= D.ranks[i].xp) { r = D.ranks[i]; next = D.ranks[i + 1] || null; }
    }
    return { r, next };
  }
  function streakNow() {
    if (!S.streak.last) return 0;
    return dayDiff(S.streak.last, today()) <= 1 ? S.streak.count : 0;
  }

  /* ---------- feedback: sound, toast, confetti, speech ---------- */
  let AC;
  function tone(freqs, dur) {
    if (!S.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * dur;
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
      });
    } catch (e) { /* no audio */ }
  }
  const sfx = { good: () => tone([660, 880], 0.07), bad: () => tone([200], 0.2), win: () => tone([523, 659, 784, 1047], 0.12) };

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function confetti() {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#confetti"), x = c.getContext("2d");
    c.width = innerWidth; c.height = innerHeight;
    const colors = ["#4a90e2", "#4cb85c", "#f5a623", "#e25555", "#9b59b6", "#f7c948"];
    const P = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
      vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4, r: Math.random() * 6.28,
      s: 6 + Math.random() * 7, c: pick(colors)
    }));
    const t0 = performance.now();
    (function f(t) {
      x.clearRect(0, 0, c.width, c.height);
      P.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.r += 0.1;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
        x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore();
      });
      if (t - t0 < 3000) requestAnimationFrame(f); else x.clearRect(0, 0, c.width, c.height);
    })(t0);
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) { toast("Reading aloud isn't available on this device"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\bLORD\b/g, "Lord"));
    u.rate = 0.85; u.pitch = 1.05;
    speechSynthesis.speak(u);
  }

  /* ---------- progress & rewards ---------- */
  function addXP(n) {
    const before = rank().r;
    S.xp += n;
    const after = rank().r;
    if (after !== before) { setTimeout(() => { toast(`Level up! You're now a ${after.name} ${after.icon}`); confetti(); sfx.win(); }, 900); }
  }
  function activity() {
    const t = today();
    if (S.streak.last !== t) {
      const gap = S.streak.last ? dayDiff(S.streak.last, t) : 99;
      S.streak.count = gap === 1 ? S.streak.count + 1 : 1;
      S.streak.last = t;
    }
    if (S.daily.date !== t) S.daily = { date: t, done: 0, bonus: false };
    S.daily.done++;
    if (S.daily.done >= 3 && !S.daily.bonus) {
      S.daily.bonus = true; addXP(20);
      setTimeout(() => toast("Daily goal complete! +20 XP 🎯"), 1500);
    }
    checkBadges(); save(); renderStats();
  }
  function checkBadges() {
    const ids = allVerseIds();
    const m = ids.filter(mastered).length;
    const read = Object.keys(S.reading).length;
    const st = streakNow();
    const has = {
      first: Object.values(S.v).some((p) => p.stars.some((s) => s > 0)) || read > 0,
      master1: m >= 1, master5: m >= 5,
      world: D.worlds.some((w) => w.verses.every(mastered)),
      perfect: S.perfect, streak3: st >= 3, streak7: st >= 7,
      review: S.reviews >= 5, reader5: read >= 5, reader15: read >= D.stories.length,
      study5: S.studyOpens >= 5, custom: S.custom.length > 0
    };
    D.badges.forEach((b, i) => {
      if (has[b.id] && !S.badges.includes(b.id)) {
        S.badges.push(b.id);
        setTimeout(() => { toast(`New badge: ${b.icon} ${b.name}!`); confetti(); sfx.win(); }, 1800 + i * 50);
      }
    });
  }

  /* ---------- chrome ---------- */
  function renderStats() {
    const { r } = rank();
    $("#stats").innerHTML =
      `<span class="pill" title="Day streak">🔥 ${streakNow()}</span>` +
      `<span class="pill" title="Experience points">⭐ ${S.xp}</span>` +
      `<span class="pill" title="Rank">${r.icon}</span>`;
  }
  function setTab(name) {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.go === name));
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); }
    const sp = e.target.closest("[data-speak]");
    if (sp) { const v = verse(sp.dataset.speak); if (v) speak(v.text + ". " + v.ref); }
  });
  function go(h) { if (location.hash === "#" + h) route(); else location.hash = h; }

  /* ---------- views ---------- */
  function viewOnboard() {
    setTab("");
    let av = S.avatar;
    app.innerHTML = `
      <div class="card center">
        <div style="font-size:4rem">📖✨</div>
        <h1>Welcome to Verse Quest!</h1>
        <p class="muted">Play games, earn stars, and hide God's Word in your heart.</p>
      </div>
      <div class="card">
        <label for="nm">What's your name?</label>
        <input type="text" id="nm" maxlength="20" placeholder="Type your name" autocomplete="off">
        <label>Pick your buddy</label>
        <div class="avatars" id="avs">${AVATARS.map((a) => `<button type="button" data-a="${a}" class="${a === av ? "on" : ""}">${a}</button>`).join("")}</div>
        <p></p>
        <button class="btn green wide" id="start">Start my quest! 🚀</button>
      </div>`;
    $("#avs").onclick = (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      av = b.dataset.a; document.querySelectorAll("#avs button").forEach((x) => x.classList.toggle("on", x === b));
    };
    $("#start").onclick = () => {
      const n = $("#nm").value.trim();
      if (!n) { toast("Type your name first!"); $("#nm").focus(); return; }
      S.name = n; S.avatar = av; save(); go("home");
    };
  }

  function viewHome() {
    setTab("home");
    const { r, next } = rank();
    const pct = next ? Math.round(((S.xp - r.xp) / (next.xp - r.xp)) * 100) : 100;
    const due = dueReviews();
    const np = nextPlay();
    const ns = nextStory();
    const doneToday = S.daily.date === today() ? S.daily.done : 0;
    const tasks = [];
    if (due.length) tasks.push(`<button class="verse-btn" data-go="review/${due[0]}"><span>🔁 <b>Review:</b> ${esc(verse(due[0]).ref)}</span><span class="badge-done">${due.length} due</span></button>`);
    if (np) tasks.push(`<button class="verse-btn" data-go="play/${np.id}/${np.k}"><span>${STAGES[np.k].icon} <b>${STAGES[np.k].name}:</b> ${esc(verse(np.id).ref)}</span><span>▶️</span></button>`);
    if (ns) tasks.push(`<button class="verse-btn" data-go="story/${ns.id}"><span>📖 <b>Read:</b> ${esc(ns.title)}</span><span>▶️</span></button>`);
    if (!tasks.length) tasks.push(`<p>You've finished everything! 🎉 Add a verse from your own Bible on the Grown-ups page.</p>`);

    const pool = allVerseIds();
    const dayNum = Math.floor(Date.parse(today()) / 864e5);
    const vod = verse(pool[dayNum % pool.length]);

    app.innerHTML = `
      <div class="mascot card">
        <div class="avatar">${S.avatar}</div>
        <div class="grow"><h2>Hi, ${esc(S.name)}!</h2><p class="muted">🐑 Lumi says: ${pick(CHEERS)}</p></div>
      </div>
      <div class="card">
        <div class="spread"><b>${r.icon} ${r.name}</b><span class="muted small">${next ? `${next.xp - S.xp} XP to ${next.name} ${next.icon}` : "Top rank!"}</span></div>
        <div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div>
      </div>
      <div class="card">
        <div class="spread"><h2>🎯 Today's Quest</h2><span class="muted small">${Math.min(doneToday, 3)}/3 done</span></div>
        <div class="bar" style="margin-bottom:12px"><i style="width:${Math.min(doneToday, 3) / 3 * 100}%"></i></div>
        <div class="verse-list">${tasks.join("")}</div>
        <p class="muted small">Finish 3 activities today for a +20 XP bonus.</p>
      </div>
      <div class="card">
        <div class="section-title">Verse of the Day</div>
        <div class="verse">${esc(vod.text)} <span class="ref">— ${esc(vod.ref)}</span></div>
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" data-speak="${vod.id}">🔊 Listen</button>
          <button class="btn ghost" data-go="study/${vod.id}">🔍 Deep Study</button>
        </div>
      </div>`;
  }

  function viewMap() {
    setTab("map");
    const ws = worlds();
    app.innerHTML = `<h1>🗺️ Quest Map</h1><p class="muted">Master verses to unlock new worlds!</p>` +
      ws.map((w, i) => {
        const open = worldUnlocked(i);
        const done = w.verses.filter(mastered).length;
        return `<div class="card world" style="--c:${w.color}">
          <div class="world-head"><span class="big">${open ? w.icon : "🔒"}</span>
            <div class="grow"><h2 style="margin:0">${esc(w.name)}</h2><span class="muted small">${done}/${w.verses.length} mastered${open ? "" : " · Master 3 verses in the last world to open"}</span></div></div>
          <div class="verse-list">${w.verses.map((id) => {
            const v = verse(id), un = open && verseUnlocked(id);
            return `<button class="verse-btn ${un ? "" : "locked"}" ${un ? `data-go="verse/${id}"` : "disabled"}>
              <span>${un ? "" : "🔒 "}<b>${esc(v.ref)}</b></span>
              <span class="nowrap">${mastered(id) ? '<span class="badge-done">Mastered</span> ' : ""}<span class="stars">★</span> ${totalStars(id)}/12</span></button>`;
          }).join("")}</div></div>`;
      }).join("");
  }

  function viewVerse(id) {
    setTab("map");
    const v = verse(id);
    if (!v) return go("map");
    const p = prog(id);
    const isM = mastered(id);
    app.innerHTML = `
      <button class="btn ghost" data-go="map">← Map</button>
      <div class="card" style="margin-top:12px">
        <h1>${esc(v.ref)}</h1>
        <div class="verse">${esc(v.text)}</div>
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" data-speak="${id}">🔊 Listen</button>
          <button class="btn purple" data-go="study/${id}">🔍 Deep Study</button>
        </div>
        ${isM ? `<p class="small" style="margin-top:10px">🧠 <b>Mastered!</b> Next memory check: ${p.due && p.due <= today() ? "<b>today</b>" : esc(p.due || "soon")}</p>` : ""}
      </div>
      <h2>Challenges</h2>
      ${STAGES.map((s, k) => {
        const un = stageUnlocked(id, k);
        return `<button class="stage ${un ? "" : "locked"}" ${un ? `data-go="play/${id}/${k}"` : "disabled"}>
          <span class="num">${un ? s.icon : "🔒"}</span>
          <span class="grow"><b>${k + 1}. ${s.name}</b><br><span class="muted small">${s.desc}</span></span>
          ${starStr(p.stars[k])}</button>`;
      }).join("")}
      ${isM ? `<button class="btn orange wide" data-go="review/${id}">🔁 Memory check now</button>` : ""}`;
  }

  /* ---------- games ---------- */
  function wordPool(exclude) {
    const ex = new Set(exclude.map(norm));
    const seen = new Set(), out = [];
    allVerseIds().concat(Object.keys(D.verses)).forEach((id) => {
      const v = verse(id); if (!v) return;
      words(v.text).forEach((w) => {
        const n = norm(w);
        if (n.length >= 2 && !ex.has(n) && !seen.has(n)) { seen.add(n); out.push(clean(w)); }
      });
    });
    return out;
  }
  function gameShell(v, title, inner) {
    return `<div class="spread"><button class="btn ghost" data-go="verse/${v.id}">✖ Quit</button><span class="muted small" id="mist"></span></div>
      <div class="card" style="margin-top:12px"><div class="spread"><h2>${title}</h2><span class="ref">${esc(v.ref)}</span></div>${inner}</div>`;
  }
  function mistakesLabel(m) { const el = $("#mist"); if (el) el.textContent = m ? `Oops: ${m}` : ""; }

  function playRead(v, done) {
    let taps = 0;
    app.innerHTML = gameShell(v, "👀 Read & Listen", `
      <div class="verse">${esc(v.text)}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" data-speak="${v.id}">🔊 Read it to me</button></div>
      <p style="margin-top:14px"><b>Read it out loud 3 times.</b> Tap the star each time you finish!</p>
      <div class="taps" id="taps">⭐<span class="off">⭐</span><span class="off">⭐</span></div>
      <button class="btn green wide" id="tap">I read it! ⭐</button>`);
    const draw = () => { $("#taps").innerHTML = [0, 1, 2].map((i) => `<span class="${i < taps ? "" : "off"}">⭐</span>`).join(""); };
    draw();
    $("#tap").onclick = () => {
      taps++; sfx.good(); draw();
      if (taps >= 3) done(0);
    };
  }

  function playBlanks(v, done) {
    const ws = words(v.text);
    const cand = ws.map((w, i) => i).filter((i) => norm(ws[i]).length >= 3);
    const count = Math.max(1, Math.round(ws.length * 0.35));
    const hidden = shuffle(cand.length ? cand : ws.map((w, i) => i)).slice(0, count).sort((a, b) => a - b);
    const decoys = shuffle(wordPool(hidden.map((i) => ws[i]))).slice(0, 2);
    const bank = shuffle(hidden.map((i) => clean(ws[i])).concat(decoys));
    let pos = 0, mist = 0;
    app.innerHTML = gameShell(v, "🧩 Missing Words", `
      <div class="verse" id="vt"></div>
      <div class="bank" id="bank">${bank.map((w, i) => `<button class="chip" data-i="${i}">${esc(w)}</button>`).join("")}</div>`);
    const draw = () => {
      $("#vt").innerHTML = ws.map((w, i) => {
        const h = hidden.indexOf(i);
        if (h < 0) return esc(w);
        if (h < pos) return `<span class="slot filled">${esc(w)}</span>`;
        return `<span class="slot ${h === pos ? "cur" : ""}">&nbsp;</span>`;
      }).join(" ");
    };
    draw();
    $("#bank").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b || b.classList.contains("used") || pos >= hidden.length) return;
      if (norm(bank[+b.dataset.i]) === norm(ws[hidden[pos]])) {
        sfx.good(); b.classList.add("used"); pos++; draw();
        if (pos >= hidden.length) setTimeout(() => done(mist), 400);
      } else {
        sfx.bad(); mist++; mistakesLabel(mist);
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
      }
    };
  }

  function chunksOf(text) {
    const out = []; let cur = [];
    words(text).forEach((w) => {
      cur.push(w);
      if (/[,;:.?!]$/.test(w) || cur.length >= 3) { out.push(cur.join(" ")); cur = []; }
    });
    if (cur.length) out.push(cur.join(" "));
    return out;
  }
  function playBuild(v, done) {
    const parts = chunksOf(v.text);
    const order = shuffle(parts.map((p, i) => i));
    let pos = 0, mist = 0;
    app.innerHTML = gameShell(v, "🔀 Verse Builder", `
      <p class="muted small">Tap the pieces in order to build the verse.</p>
      <div class="verse built" id="built"><span class="muted">Start tapping…</span></div>
      <div class="bank" id="bank">${order.map((i) => `<button class="chip" data-i="${i}">${esc(parts[i])}</button>`).join("")}</div>`);
    $("#bank").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b || b.classList.contains("used") || pos >= parts.length) return;
      if (norm(parts[+b.dataset.i]) === norm(parts[pos])) {
        sfx.good(); b.classList.add("used"); pos++;
        $("#built").innerHTML = `<span class="shown">${esc(parts.slice(0, pos).join(" "))}</span>`;
        if (pos >= parts.length) setTimeout(() => done(mist), 400);
      } else {
        sfx.bad(); mist++; mistakesLabel(mist);
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
      }
    };
  }

  function playPath(v, done, title) {
    const ws = words(v.text);
    const pool = wordPool([]);
    let pos = 0, mist = 0, refStep = false, finished = false;
    app.innerHTML = gameShell(v, title || "🧠 Memory Path", `
      <p class="muted small">Only first letters are showing. Pick the next word!</p>
      <div class="verse" id="vt"></div>
      <div class="bank" id="bank"></div>`);
    const hint = (w) => { const c = clean(w); const tail = w.slice(w.indexOf(c) + c.length); return c.charAt(0) + "_".repeat(Math.min(Math.max(c.length - 1, 1), 4)) + tail; };
    let choices = [];
    const draw = () => {
      $("#vt").innerHTML = ws.map((w, i) =>
        i < pos ? `<span class="shown">${esc(w)}</span>` :
        i === pos && !refStep ? `<span class="slot cur">${esc(hint(w))}</span>` :
        `<span class="hint-word">${esc(hint(w))}</span>`).join(" ") +
        (refStep ? ` <span class="slot cur">— ?</span>` : "");
      if (refStep) {
        const refs = allVerseIds().map((id) => verse(id).ref).filter((r) => r !== v.ref);
        choices = shuffle([v.ref].concat(shuffle(Array.from(new Set(refs))).slice(0, 3)));
        $("#bank").innerHTML = `<p class="center" style="width:100%"><b>Where is this verse found?</b></p>` +
          choices.map((c, i) => `<button class="chip" data-i="${i}">${esc(c)}</button>`).join("");
      } else {
        const target = clean(ws[pos]), tn = norm(target);
        const same = pool.filter((w) => norm(w) !== tn && norm(w)[0] === tn[0]);
        const other = pool.filter((w) => norm(w) !== tn && norm(w)[0] !== tn[0]);
        const d1 = same.length ? pick(same) : pick(other);
        const d2 = pick(other.filter((w) => norm(w) !== norm(d1))) || pick(pool.filter((w) => norm(w) !== tn && norm(w) !== norm(d1)));
        choices = shuffle([target, d1, d2].filter(Boolean));
        $("#bank").innerHTML = choices.map((c, i) => `<button class="chip" data-i="${i}">${esc(c)}</button>`).join("");
      }
    };
    draw();
    $("#bank").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b || finished) return;
      const c = choices[+b.dataset.i];
      const ok = refStep ? c === v.ref : norm(c) === norm(ws[pos]);
      if (ok) {
        sfx.good();
        if (refStep) { finished = true; $("#vt").innerHTML = `<span class="shown">${esc(v.text)}</span> <span class="ref">— ${esc(v.ref)}</span>`; $("#bank").innerHTML = ""; setTimeout(() => done(mist), 500); return; }
        pos++;
        if (pos >= ws.length) refStep = true;
        draw();
      } else {
        sfx.bad(); mist++; mistakesLabel(mist);
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
      }
    };
  }

  const starsFor = (m) => (m === 0 ? 3 : m <= 2 ? 2 : 1);

  function viewPlay(id, k) {
    setTab("map");
    const v = verse(id);
    if (!v || !verseUnlocked(id) || !stageUnlocked(id, k)) return go("map");
    const games = [playRead, playBlanks, playBuild, playPath];
    games[k](v, (mist) => {
      const p = prog(id);
      const stars = starsFor(mist);
      const wasMastered = mastered(id);
      const first = p.stars[k] === 0;
      let xp = stars * 10 + (first ? 10 : 0);
      if (stars > p.stars[k]) p.stars[k] = stars;
      if (k > 0 && mist === 0) S.perfect = true;
      let msg = "";
      if (!wasMastered && mastered(id)) {
        xp += 50; p.box = 0; p.due = addDays(today(), REVIEW_DAYS[0]);
        msg = `🧠 <b>Verse mastered!</b> +50 bonus XP. I'll remind you to check it tomorrow so it sticks forever.`;
      }
      addXP(xp); activity();
      sfx.win(); if (stars === 3 || msg) confetti();
      const nk = k + 1 < STAGES.length ? k + 1 : null;
      const np = nextPlay();
      const next = nk !== null ? { href: `play/${id}/${nk}`, label: `Next: ${STAGES[nk].name} ▶` }
        : np ? { href: `verse/${np.id}`, label: `Next verse: ${verse(np.id).ref} ▶` } : { href: "home", label: "Home ▶" };
      showResult(v, stars, xp, mist, msg, next, `play/${id}/${k}`);
    });
  }

  function viewReview(id) {
    setTab("home");
    const v = verse(id);
    if (!v || !mastered(id)) return go("home");
    playPath(v, (mist) => {
      const p = prog(id);
      const ok = mist <= 2;
      if (ok) p.box = Math.min(p.box + 1, REVIEW_DAYS.length - 1); else p.box = 0;
      p.due = addDays(today(), REVIEW_DAYS[p.box]);
      S.reviews++;
      const xp = ok ? 15 + starsFor(mist) * 5 : 5;
      addXP(xp); activity(); sfx.win(); if (ok) confetti();
      const msg = ok ? `🔁 Great remembering! Next check in <b>${REVIEW_DAYS[p.box]} day${REVIEW_DAYS[p.box] > 1 ? "s" : ""}</b>.`
        : `💪 That one was tricky. Let's practice it again tomorrow!`;
      const more = dueReviews();
      const next = more.length ? { href: `review/${more[0]}`, label: `Next review: ${verse(more[0]).ref} ▶` } : { href: "home", label: "Home ▶" };
      showResult(v, starsFor(mist), xp, mist, msg, next, `review/${id}`);
    }, "🔁 Memory Check");
  }

  function showResult(v, stars, xp, mist, msg, next, again) {
    app.innerHTML = `<div class="card result">
      <div class="bigstars pop">${starStr(stars)}</div>
      <h1>${stars === 3 ? "Perfect!" : stars === 2 ? "Great job!" : "You did it!"}</h1>
      <p><b>+${xp} XP</b> · ${mist === 0 ? "No mistakes!" : `${mist} oops${mist > 1 ? "es" : ""}`}</p>
      <div class="verse" style="text-align:left">${esc(v.text)} <span class="ref">— ${esc(v.ref)}</span></div>
      ${msg ? `<p style="margin-top:12px">${msg}</p>` : ""}
      <div class="row" style="margin-top:14px;justify-content:center">
        <button class="btn ghost" data-go="${again}">↻ Play again</button>
        <button class="btn green" data-go="${next.href}">${esc(next.label)}</button>
      </div></div>`;
  }

  /* ---------- deep study ---------- */
  function viewStudy(id) {
    setTab("map");
    const v = verse(id);
    if (!v) return go("map");
    S.studyOpens++; checkBadges(); save();
    const j = S.journal[id] || {};
    const prompts = [
      ["see", "👀 What do I see?", "Which words stand out to you? Who is talking?"],
      ["learn", "💡 What does it teach me about God?", "What does this verse show about who God is?"],
      ["do", "🙌 What will I do?", "How can you live this out today?"],
      ["pray", "🙏 My prayer", "Write a short prayer using this verse."]
    ];
    app.innerHTML = `
      <button class="btn ghost" data-go="verse/${id}">← Back</button>
      <div class="card study" style="margin-top:12px">
        <h1>🔍 Deep Study</h1>
        <div class="verse">${esc(v.text)} <span class="ref">— ${esc(v.ref)}</span></div>
        <div class="row" style="margin-top:10px"><button class="btn ghost" data-speak="${id}">🔊 Listen</button></div>
        ${v.custom ? `
          <div class="section-title">Dig deeper in your Bible</div>
          <p>📖 Open your Bible to <b>${esc(v.ref)}</b>. Read the verses <b>before and after</b> it. What is happening?</p>
          ${v.note ? `<p>📝 ${esc(v.note)}</p>` : ""}` : `
          <div class="section-title">The story behind it</div><p>${esc(v.context)}</p>
          <div class="section-title">Word treasure</div>
          <dl>${v.words.map(([w, m]) => `<dt>${esc(w)}</dt><dd>${esc(m)}</dd>`).join("")}</dl>
          <div class="section-title">What it means</div><p>${esc(v.meaning)}</p>
          <div class="section-title">Think about it</div><p>🤔 ${esc(v.think)}</p>
          <div class="section-title">Try this</div><p>🎯 ${esc(v.tryThis)}</p>
          <div class="section-title">Connect the verses</div>
          <p>Look these up in your Bible: ${v.connect.map((c) => `<b>${esc(c)}</b>`).join(", ")}</p>`}
      </div>
      <div class="card">
        <h2>📓 My Study Journal</h2>
        <p class="muted small">Your answers save automatically on this device.</p>
        ${prompts.map(([k, t, ph]) => `<label for="j-${k}">${t}</label><textarea id="j-${k}" data-k="${k}" placeholder="${esc(ph)}">${esc(j[k] || "")}</textarea>`).join("")}
      </div>`;
    let tm;
    app.querySelectorAll("textarea[data-k]").forEach((ta) => ta.addEventListener("input", () => {
      S.journal[id] = S.journal[id] || {};
      S.journal[id][ta.dataset.k] = ta.value;
      clearTimeout(tm); tm = setTimeout(save, 300);
    }));
  }

  /* ---------- reading quest ---------- */
  function viewRead() {
    setTab("read");
    const n = Object.keys(S.reading).length;
    app.innerHTML = `<h1>📖 Reading Quest</h1>
      <p class="muted">Grab your Bible! Read each story in order, then answer a question to unlock the next one.</p>
      <div class="card"><div class="spread"><b>${n}/${D.stories.length} stories</b><span>${n === D.stories.length ? "🏆" : ""}</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:${n / D.stories.length * 100}%"></i></div></div>
      <div class="verse-list">${D.stories.map((s, i) => {
        const un = storyUnlocked(i), d = S.reading[s.id];
        return `<button class="verse-btn ${un ? "" : "locked"}" ${un ? `data-go="story/${s.id}"` : "disabled"}>
          <span>${un ? s.icon : "🔒"} <b>${i + 1}. ${esc(s.title)}</b><br><span class="muted small">${esc(s.ref)}</span></span>
          ${d ? '<span class="badge-done">Done ✓</span>' : "<span>▶️</span>"}</button>`;
      }).join("")}</div>`;
  }

  function viewStory(sid) {
    setTab("read");
    const i = D.stories.findIndex((s) => s.id === sid);
    if (i < 0 || !storyUnlocked(i)) return go("read");
    const s = D.stories[i];
    let readIt = !!S.reading[s.id];
    app.innerHTML = `
      <button class="btn ghost" data-go="read">← Stories</button>
      <div class="card" style="margin-top:12px">
        <div class="center" style="font-size:3.5rem">${s.icon}</div>
        <h1 class="center">${esc(s.title)}</h1>
        <p class="center">📖 Open your Bible to <b class="ref">${esc(s.ref)}</b></p>
        <div class="section-title">Step 1</div>
        <p>Read the story (or ask a grown-up to read it with you).</p>
        <button class="btn ${readIt ? "green" : "ghost"} wide" id="did">${readIt ? "✓ I read it!" : "☐ I read it!"}</button>
        <div id="quiz" style="${readIt ? "" : "display:none"}">
          <div class="section-title">Step 2</div>
          <p><b>${esc(s.q)}</b></p>
          ${shuffle(s.opts).map((o) => `<button class="btn ghost opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}
          <p id="fb"></p>
        </div>
        <div class="section-title">Bonus</div>
        <p>🗣️ Tell the story back to someone in your own words!</p>
      </div>`;
    $("#did").onclick = () => {
      readIt = true; $("#did").className = "btn green wide"; $("#did").textContent = "✓ I read it!";
      $("#quiz").style.display = ""; sfx.good();
    };
    $("#quiz").onclick = (e) => {
      const b = e.target.closest("[data-o]"); if (!b) return;
      if (b.dataset.o === s.a) {
        b.className = "btn green opt";
        const first = !S.reading[s.id];
        S.reading[s.id] = today();
        if (first) { addXP(25); activity(); }
        sfx.win(); confetti();
        const nx = D.stories[i + 1];
        $("#fb").innerHTML = `🎉 <b>Correct!</b> ${first ? "+25 XP" : ""}<br><br>` +
          (nx ? `<button class="btn green wide" data-go="story/${nx.id}">Next story: ${esc(nx.title)} ▶</button>` : `<button class="btn green wide" data-go="read">🏆 You finished the Reading Quest!</button>`);
      } else {
        sfx.bad(); b.classList.add("red");
        $("#fb").innerHTML = "Not quite — peek back in your Bible and try again! 📖";
      }
    };
  }

  /* ---------- badges ---------- */
  function viewBadges() {
    setTab("badges");
    const ids = allVerseIds();
    app.innerHTML = `<h1>🏅 My Badges</h1>
      <div class="card"><div class="spread">
        <div><b>${ids.filter(mastered).length}</b> verses mastered</div>
        <div><b>${ids.reduce((a, id) => a + totalStars(id), 0)}</b> ⭐ stars</div>
        <div><b>${streakNow()}</b> 🔥 streak</div></div></div>
      <div class="grid">${D.badges.map((b) => {
        const got = S.badges.includes(b.id);
        return `<div class="tile ${got ? "" : "locked"}"><div class="big">${got ? b.icon : "🔒"}</div><b>${esc(b.name)}</b><div class="muted small">${esc(b.desc)}</div></div>`;
      }).join("")}</div>
      <h2 style="margin-top:20px">Ranks</h2>
      <div class="card">${D.ranks.map((r) => `<div class="spread" style="padding:4px 0;${S.xp >= r.xp ? "" : "opacity:.45"}"><span>${r.icon} ${r.name}</span><span class="muted small">${r.xp} XP</span></div>`).join("")}</div>`;
  }

  /* ---------- grown-ups ---------- */
  function viewParent() {
    setTab("parent");
    const ids = allVerseIds();
    const m = ids.filter(mastered);
    app.innerHTML = `<h1>👪 Grown-ups</h1>
      <div class="card">
        <h2>Progress for ${esc(S.name)} ${S.avatar}</h2>
        <p>⭐ ${S.xp} XP · ${rank().r.icon} ${rank().r.name}<br>
        🧠 ${m.length}/${ids.length} verses mastered · 🔁 ${S.reviews} reviews done · 🔔 ${dueReviews().length} due today<br>
        📖 ${Object.keys(S.reading).length}/${D.stories.length} stories read · 🔥 ${streakNow()}-day streak</p>
        ${m.length ? `<p class="small muted">Mastered: ${m.map((id) => esc(verse(id).ref)).join(", ")}</p>` : ""}
      </div>
      <div class="card">
        <h2>✍️ Add a verse from your Bible</h2>
        <p class="muted small">Type a verse from any translation your family uses. Verse Quest builds all 4 games and the study journal for it automatically.</p>
        <label for="cref">Reference</label><input type="text" id="cref" placeholder="e.g. Romans 8:28" maxlength="40">
        <label for="ctext">Verse text</label><textarea id="ctext" placeholder="Type the verse exactly as it reads in your Bible" maxlength="600"></textarea>
        <label for="cnote">Note for your child (optional)</label><input type="text" id="cnote" maxlength="200" placeholder="e.g. We're learning this for church this month!">
        <p></p><button class="btn green" id="cadd">Add verse</button>
        ${S.custom.length ? `<div class="section-title">Your verses</div>` + S.custom.map((c) => `<div class="spread" style="padding:6px 0"><span><b>${esc(c.ref)}</b></span><button class="btn ghost" data-del="${c.id}">Remove</button></div>`).join("") : ""}
      </div>
      <div class="card">
        <h2>⚙️ Settings</h2>
        <label><input type="checkbox" id="snd" ${S.sound ? "checked" : ""}> Sound effects</label>
        <label><input type="checkbox" id="unl" ${S.unlockAll ? "checked" : ""}> Unlock all worlds, stages and stories</label>
        <label for="pname">Child's name</label><input type="text" id="pname" maxlength="20" value="${esc(S.name)}">
        <p></p>
        <div class="row"><button class="btn" id="psave">Save name</button><button class="btn red" id="reset">Reset all progress</button></div>
      </div>
      <div class="card small muted">
        <b>How it works:</b> each verse has 4 challenges that get harder, from reading to recalling with only first letters.
        After a verse is mastered, Verse Quest automatically schedules memory checks (1, 3, 7, 14, 30 and 60 days later) so verses stay remembered.
        Built-in verses use the King James Version (public domain). Progress is saved only on this device.
      </div>`;
    $("#cadd").onclick = () => {
      const ref = $("#cref").value.trim(), text = $("#ctext").value.trim().replace(/\s+/g, " "), note = $("#cnote").value.trim();
      if (!ref || words(text).length < 3) { toast("Add a reference and at least 3 words"); return; }
      S.custom.push({ id: "c" + Date.now().toString(36), ref, text, note });
      checkBadges(); save(); toast(`Added ${ref}! Find it in "My Bible Verses" on the map.`); viewParent();
    };
    app.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
      if (!confirm("Remove this verse and its progress?")) return;
      S.custom = S.custom.filter((c) => c.id !== b.dataset.del); delete S.v[b.dataset.del]; save(); viewParent();
    });
    $("#snd").onchange = (e) => { S.sound = e.target.checked; save(); };
    $("#unl").onchange = (e) => { S.unlockAll = e.target.checked; save(); };
    $("#psave").onclick = () => { const n = $("#pname").value.trim(); if (n) { S.name = n; save(); toast("Saved!"); } };
    $("#reset").onclick = () => {
      if (!confirm("This erases all stars, XP, badges and journal notes. Are you sure?")) return;
      S = fresh(); save(); renderStats(); go("home");
    };
  }

  /* ---------- router ---------- */
  function route() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    renderStats();
    const [name, a, b] = location.hash.replace(/^#/, "").split("/");
    if (!S.name) { viewOnboard(); return; }
    switch (name) {
      case "map": viewMap(); break;
      case "verse": viewVerse(a); break;
      case "play": viewPlay(a, Math.max(0, Math.min(3, parseInt(b, 10) || 0))); break;
      case "review": viewReview(a); break;
      case "study": viewStudy(a); break;
      case "read": viewRead(); break;
      case "story": viewStory(a); break;
      case "badges": viewBadges(); break;
      case "parent": viewParent(); break;
      default: viewHome();
    }
    window.scrollTo(0, 0);
  }

  load();
  window.addEventListener("hashchange", route);
  route();
})();
