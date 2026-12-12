/* Verse Quest — a Bible memory adventure for kids.
 * Everything runs in the browser; progress is saved on this device.
 */
(function () {
  "use strict";

  const D = window.VQ_DATA;
  const KEY = "verseQuest.v2";
  const OLD_KEY = "verseQuest.v1";
  const STAGES = [
    { icon: "👀", name: "Read & Listen", desc: "Hear it and read it out loud 3 times" },
    { icon: "🧩", name: "Missing Words", desc: "Tap the words that fill the blanks" },
    { icon: "🔀", name: "Verse Builder", desc: "Put the pieces in the right order" },
    { icon: "🧠", name: "Memory Path", desc: "Only first letters! Pick each next word" },
    { icon: "⌨️", name: "Type It! (bonus)", desc: "Type the whole verse from memory" }
  ];
  const MODES = {
    little: { icon: "🐣", name: "Little Explorer", ages: "Ages 4–7", desc: "I listen and tap. Everything is read out loud." },
    big: { icon: "🦅", name: "Big Explorer", ages: "Ages 8–12", desc: "I read, tap, and type verses from memory." }
  };
  const REVIEW_DAYS = [1, 3, 7, 14, 30, 60];
  const AVATARS = ["🦁", "🐑", "🦅", "🐟", "🕊️", "🐻", "🦊", "🐢", "🦄", "🐰", "🐯", "🐼"];
  const PATH_X = [50, 78, 50, 22];
  const CHEERS = [
    "Hide God's Word in your heart. Let's go!",
    "Every verse you learn is a treasure!",
    "You're doing amazing. Keep going!",
    "A little practice every day makes it stick!",
    "Ready for today's adventure?"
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

  /* ---------- state: a family (DB) holds several explorer profiles ---------- */
  const fresh = () => ({
    id: "", name: "", avatar: "🦁", mode: "big", xp: 0, streak: { count: 0, last: null }, v: {}, reading: {},
    badges: [], journal: {}, studyOpens: 0, explored: null, reviews: 0, perfect: false,
    sound: true, unlockAll: false, daily: { date: null, done: 0, bonus: false }
  });
  let DB, S;
  function load() {
    let db = null;
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* private mode */ }
    if (!db) {
      db = { current: null, profiles: {}, custom: [] };
      let old = null;
      try { old = JSON.parse(localStorage.getItem(OLD_KEY)); } catch (e) { /* ignore */ }
      if (old && old.name) { // bring over progress from the first version
        db.custom = old.custom || []; delete old.custom;
        old.id = "p1"; old.mode = "big";
        db.profiles.p1 = old; db.current = "p1";
      }
    }
    DB = Object.assign({ current: null, profiles: {}, custom: [] }, db);
    useProfile(DB.current);
    save();
  }
  function useProfile(id) {
    if (id && DB.profiles[id]) {
      S = Object.assign(fresh(), DB.profiles[id]);
      DB.profiles[id] = S; DB.current = id;
    } else { S = null; DB.current = null; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* ignore */ } }
  const little = () => S && S.mode === "little";

  /* ---------- content access ---------- */
  function verse(id) {
    if (D.verses[id]) return Object.assign({ id }, D.verses[id]);
    const c = DB.custom.find((x) => x.id === id);
    return c ? Object.assign({ custom: true }, c) : null;
  }
  const stops = D.chapters.flatMap((c) => c.stops.map((id) => D.stories.find((s) => s.id === id)));
  const stopIndexOfVerse = (id) => stops.findIndex((s) => s.verse === id);
  const chapterOf = (sid) => D.chapters.find((c) => c.stops.includes(sid));
  function prog(id) {
    const p = (S.v[id] = S.v[id] || { stars: [0, 0, 0, 0, 0], box: 0, due: null });
    while (p.stars.length < 5) p.stars.push(0);
    return p;
  }
  const mastered = (id) => !!(S.v[id] && S.v[id].stars.slice(0, 4).every((s) => s > 0));
  const totalStars = (id) => (S.v[id] ? S.v[id].stars.slice(0, 4).reduce((a, b) => a + b, 0) : 0);
  const storyDone = (sid) => !!S.reading[sid];
  /* A stop opens when the one before it is learned. Stops a child already started stay open,
     so new stops added to the journey never lock someone out of their progress. */
  const stopUnlocked = (i) => S.unlockAll || i === 0 || mastered(stops[i - 1].verse) || storyDone(stops[i].id);
  const stopDone = (i) => storyDone(stops[i].id) && mastered(stops[i].verse);
  function verseUnlocked(id) {
    if (DB.custom.some((c) => c.id === id)) return true;
    const i = stopIndexOfVerse(id);
    return i >= 0 && stopUnlocked(i);
  }
  function stageUnlocked(id, k) {
    if (k === 4) return S.mode === "big" && (mastered(id) || S.unlockAll);
    if (S.unlockAll) return true;
    if (k === 0) { const i = stopIndexOfVerse(id); return i < 0 || storyDone(stops[i].id); }
    return prog(id).stars[k - 1] > 0;
  }
  const allVerseIds = () => stops.map((s) => s.verse).concat(DB.custom.map((c) => c.id));
  function dueReviews() {
    const t = today();
    return allVerseIds().filter((id) => mastered(id) && S.v[id].due && S.v[id].due <= t);
  }
  /* What should this explorer do next? A story, or the next verse challenge. */
  function nextStep() {
    for (let i = 0; i < stops.length; i++) {
      if (!stopUnlocked(i)) break;
      const s = stops[i];
      if (!storyDone(s.id)) return { type: "story", s, href: `story/${s.id}`, icon: s.icon, label: `Read: ${s.title}` };
      if (!mastered(s.verse)) {
        const k = prog(s.verse).stars.findIndex((x) => x === 0);
        return { type: "play", href: `play/${s.verse}/${k}`, icon: STAGES[k].icon, label: `${STAGES[k].name}: ${verse(s.verse).ref}` };
      }
    }
    for (const c of DB.custom) {
      if (!mastered(c.id)) {
        const k = prog(c.id).stars.findIndex((x) => x === 0);
        return { type: "play", href: `play/${c.id}/${k}`, icon: STAGES[k].icon, label: `${STAGES[k].name}: ${c.ref}` };
      }
    }
    return null;
  }
  function currentStop() {
    for (let i = 0; i < stops.length; i++) if (stopUnlocked(i) && !stopDone(i)) return i;
    return stops.length - 1;
  }
  function rank(xp = S.xp) {
    let r = D.ranks[0], next = null;
    for (let i = 0; i < D.ranks.length; i++) if (xp >= D.ranks[i].xp) { r = D.ranks[i]; next = D.ranks[i + 1] || null; }
    return { r, next };
  }
  const streakOf = (p) => (p.streak.last && dayDiff(p.streak.last, today()) <= 1 ? p.streak.count : 0);

  /* ---------- feedback: sound, toast, confetti, speech ---------- */
  let AC;
  function tone(freqs, dur) {
    if (!S || !S.sound) return;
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
  function speak(text, quick) {
    if (!("speechSynthesis" in window)) { if (!quick) toast("Reading aloud isn't available on this device"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\bLORD\b/g, "Lord"));
    u.rate = quick ? 0.95 : 0.85; u.pitch = 1.05;
    speechSynthesis.speak(u);
  }
  const sayLittle = (text) => { if (little()) speak(text, true); };

  /* ---------- progress & rewards ---------- */
  function addXP(n) {
    const before = rank().r;
    S.xp += n;
    const after = rank().r;
    if (after !== before) setTimeout(() => { toast(`Level up! You're now a ${after.name} ${after.icon}`); confetti(); sfx.win(); }, 900);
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
      setTimeout(() => toast("Today's adventure complete! +20 XP 🎯"), 1500);
    }
    checkBadges(); save(); renderTop();
  }
  function checkBadges() {
    const ids = allVerseIds();
    const m = ids.filter(mastered).length;
    const read = Object.keys(S.reading).length;
    const st = streakOf(S);
    const has = {
      first: Object.values(S.v).some((p) => p.stars.some((s) => s > 0)) || read > 0,
      master1: m >= 1, master5: m >= 5,
      world: D.chapters.some((c) => c.stops.every((sid) => mastered(stops.find((s) => s.id === sid).verse))),
      perfect: S.perfect, streak3: st >= 3, streak7: st >= 7,
      review: S.reviews >= 5, reader5: read >= 5, reader15: read >= stops.length,
      study5: S.studyOpens >= 5, custom: DB.custom.length > 0,
      master15: m >= 15, typeit: Object.values(S.v).some((p) => p.stars[4] > 0),
      journey: stops.every((s, i) => stopDone(i))
    };
    D.badges.forEach((b, i) => {
      if (has[b.id] && !S.badges.includes(b.id)) {
        S.badges.push(b.id);
        setTimeout(() => { toast(`New badge: ${b.icon} ${b.name}!`); confetti(); sfx.win(); }, 1800 + i * 50);
      }
    });
  }

  /* ---------- chrome ---------- */
  function renderTop() {
    $("#stats").innerHTML = S ?
      `<span class="pill" title="Day streak">🔥 ${streakOf(S)}</span>` +
      `<span class="pill" title="Experience points">⭐ ${S.xp}</span>` +
      `<button class="pill me" data-go="who" title="Switch explorer" aria-label="Switch explorer">${S.avatar}</button>` : "";
    $("#tabs").style.display = S ? "" : "none";
  }
  function setTab(name) {
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.go === name));
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); return; }
    const sp = e.target.closest("[data-speak]");
    if (sp) { const v = verse(sp.dataset.speak); if (v) speak(v.text + ". " + v.ref); return; }
    const say = e.target.closest("[data-say]");
    if (say) speak(say.dataset.say);
  });
  function go(h) { if (location.hash === "#" + h) route(); else location.hash = h; }
  const sayBtn = (text) => `<button class="say" data-say="${esc(text)}" aria-label="Read this out loud">🔊</button>`;

  /* ---------- explorers (profiles) ---------- */
  function viewWho() {
    setTab("");
    const list = Object.values(DB.profiles);
    if (!list.length) return viewOnboard();
    app.innerHTML = `<h1 class="center">Who's exploring today?</h1>
      <div class="who-grid">${list.map((p) => `
        <button class="who ${p.id === DB.current ? "on" : ""}" data-pid="${p.id}">
          <span class="avatar">${p.avatar}</span><b>${esc(p.name)}</b>
          <span class="muted small">${MODES[p.mode].icon} ${MODES[p.mode].name}</span>
          <span class="small">⭐ ${p.xp} · 🔥 ${streakOf(p)}</span>
        </button>`).join("")}
        <button class="who add" data-go="new"><span class="avatar">➕</span><b>Add explorer</b></button>
      </div>`;
    app.querySelectorAll("[data-pid]").forEach((b) => b.onclick = () => { useProfile(b.dataset.pid); save(); go("home"); });
  }

  function viewOnboard() {
    setTab("");
    let av = pick(AVATARS), mode = "";
    const others = Object.keys(DB.profiles).length > 0;
    app.innerHTML = `
      ${others ? `<button class="btn ghost" data-go="who">← Back</button>` : ""}
      <div class="card center" style="margin-top:12px">
        <div class="hero-art">🐑</div>
        <h1>${others ? "New explorer!" : "Welcome to Verse Quest!"}</h1>
        <p class="muted">Journey through the Bible, play games, and hide God's Word in your heart. ${sayBtn("Welcome to Verse Quest! Journey through the Bible, play games, and hide God's Word in your heart.")}</p>
      </div>
      <div class="card">
        <label for="nm">What's your name?</label>
        <input type="text" id="nm" maxlength="20" placeholder="Type your name" autocomplete="off">
        <label>Pick your buddy</label>
        <div class="avatars" id="avs">${AVATARS.map((a) => `<button type="button" data-a="${a}" class="${a === av ? "on" : ""}">${a}</button>`).join("")}</div>
        <label>What kind of explorer are you?</label>
        <div class="modes" id="modes">${Object.entries(MODES).map(([k, m]) => `
          <button type="button" class="mode" data-m="${k}"><span class="mode-icon">${m.icon}</span>
            <span><b>${m.name}</b> <span class="muted small">${m.ages}</span><br><span class="small">${m.desc}</span></span></button>`).join("")}</div>
        <p></p>
        <button class="btn green wide" id="start">Start my journey! 🚀</button>
      </div>`;
    $("#avs").onclick = (e) => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      av = b.dataset.a; document.querySelectorAll("#avs button").forEach((x) => x.classList.toggle("on", x === b));
    };
    $("#modes").onclick = (e) => {
      const b = e.target.closest("[data-m]"); if (!b) return;
      mode = b.dataset.m; document.querySelectorAll("#modes .mode").forEach((x) => x.classList.toggle("on", x === b));
      if (mode === "little") speak("Little Explorer! I'll read everything out loud for you.", true);
    };
    $("#start").onclick = () => {
      const n = $("#nm").value.trim();
      if (!n) { toast("Type your name first!"); $("#nm").focus(); return; }
      if (!mode) { toast("Pick Little or Big Explorer!"); return; }
      const id = "p" + Date.now().toString(36);
      DB.profiles[id] = Object.assign(fresh(), { id, name: n, avatar: av, mode });
      useProfile(id); save(); go("home");
    };
  }

  /* ---------- home: today's adventure ---------- */
  function viewHome() {
    setTab("home");
    const { r, next } = rank();
    const pct = next ? Math.round(((S.xp - r.xp) / (next.xp - r.xp)) * 100) : 100;
    const due = dueReviews();
    const ns = nextStep();
    const cur = stops[currentStop()];
    const t = today();
    const doneToday = S.daily.date === t ? Math.min(S.daily.done, 3) : 0;
    const step = (n, icon, title, body, href, done) => `
      <button class="adv ${done ? "done" : ""}" ${href ? `data-go="${href}"` : "disabled"}>
        <span class="adv-num">${done ? "✓" : n}</span>
        <span class="grow"><span class="muted small">${title}</span><br><b>${icon} ${esc(body)}</b></span>
        <span>${href ? "▶️" : ""}</span></button>`;
    const pool = allVerseIds();
    const vod = verse(pool[Math.floor(Date.parse(t) / 864e5) % pool.length]);
    const cheer = pick(CHEERS);

    app.innerHTML = `
      <div class="card mascot">
        <div class="avatar">${S.avatar}</div>
        <div class="grow"><h2>Hi, ${esc(S.name)}!</h2>
          <p class="muted">🐑 Lumi says: ${cheer} ${sayBtn(`Hi ${S.name}! ${cheer}`)}</p></div>
      </div>
      <div class="card">
        <div class="spread"><b>${r.icon} ${r.name}</b><span class="muted small">${next ? `${next.xp - S.xp} XP to ${next.name} ${next.icon}` : "Top rank!"}</span></div>
        <div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div>
      </div>
      <div class="card">
        <div class="spread"><h2>🎒 Today's Adventure</h2><span class="muted small">${doneToday}/3</span></div>
        <div class="bar" style="margin-bottom:12px"><i style="width:${doneToday / 3 * 100}%"></i></div>
        ${step(1, "🔁", "Remember", due.length ? `Memory check: ${verse(due[0]).ref}${due.length > 1 ? ` (+${due.length - 1} more)` : ""}` : "No memory checks due. Nice!", due.length ? `review/${due[0]}` : null, !due.length)}
        ${step(2, ns ? ns.icon : "🏆", "Learn", ns ? ns.label : "You finished the whole journey!", ns ? ns.href : null, !ns)}
        ${step(3, "🔍", "Explore", `Deep Study: ${verse(cur.verse).ref}`, `study/${cur.verse}`, S.explored === t)}
        <p class="muted small">Finish 3 things today for a +20 XP bonus.</p>
      </div>
      <button class="card journey-teaser" data-go="journey">
        <span class="big">${cur.icon}</span>
        <span class="grow"><span class="muted small">You are here on the journey</span><br><b>${esc(cur.title)}</b><br><span class="small muted">${esc(chapterOf(cur.id).name)} · stop ${stops.indexOf(cur) + 1} of ${stops.length}</span></span>
        <span>🗺️</span>
      </button>
      <div class="card">
        <div class="section-title">Verse of the Day</div>
        <div class="verse">${esc(vod.text)} <span class="ref">— ${esc(vod.ref)}</span></div>
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" data-speak="${vod.id}">🔊 Listen</button>
          <button class="btn ghost" data-go="study/${vod.id}">🔍 Deep Study</button>
        </div>
      </div>`;
  }

  /* ---------- journey map ---------- */
  function viewJourney() {
    setTab("journey");
    const cur = currentStop();
    const doneCount = stops.filter((s, i) => stopDone(i)).length;
    let html = `<h1>🗺️ The Journey</h1>
      <p class="muted">From Creation to the empty tomb! Read each story, then learn its verse to open the next stop.</p>
      <div class="card"><div class="spread"><b>${doneCount}/${stops.length} stops complete</b><span>${doneCount === stops.length ? "🏆" : "🐑"}</span></div>
      <div class="bar" style="margin-top:8px"><i style="width:${doneCount / stops.length * 100}%"></i></div></div>`;
    D.chapters.forEach((c) => {
      const idxs = c.stops.map((sid) => stops.findIndex((s) => s.id === sid));
      const h = idxs.length * 120;
      const pts = idxs.map((i, j) => `${PATH_X[j % 4]},${j * 120 + 46}`).join(" ");
      html += `<div class="chapter" style="--c:${c.color}">
        <div class="chapter-head"><span>${c.icon}</span> ${esc(c.name)}</div>
        <div class="path" style="height:${h}px">
          <svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" /></svg>
          ${idxs.map((i, j) => {
            const s = stops[i], un = stopUnlocked(i), done = stopDone(i), here = i === cur && un && !done;
            return `<button class="node ${done ? "done" : ""} ${here ? "here" : ""} ${un ? "" : "locked"}" style="left:${PATH_X[j % 4]}%;top:${j * 120}px"
                ${un ? `data-go="stop/${s.id}"` : "disabled"} aria-label="Stop ${i + 1}: ${esc(s.title)}${un ? "" : " (locked)"}">
              <span class="dot">${un ? s.icon : "🔒"}${done ? '<i class="check">✓</i>' : ""}${here ? `<i class="lumi">🐑</i>` : ""}</span>
              <span class="node-label">${i + 1}. ${esc(s.title)}</span>
              ${un ? `<span class="node-stars">${starStr(Math.round(totalStars(s.verse) / 4))}</span>` : ""}
            </button>`;
          }).join("")}
        </div></div>`;
    });
    if (DB.custom.length) {
      html += `<div class="card world" style="--c:#e2557a"><div class="world-head"><span class="big">✍️</span>
        <div class="grow"><h2 style="margin:0">My Bible Verses</h2><span class="muted small">Added by a grown-up</span></div></div>
        <div class="verse-list">${DB.custom.map((c) => `<button class="verse-btn" data-go="verse/${c.id}">
          <b>${esc(c.ref)}</b><span class="nowrap">${mastered(c.id) ? '<span class="badge-done">Mastered</span> ' : ""}<span class="stars">★</span> ${totalStars(c.id)}/12</span></button>`).join("")}</div></div>`;
    }
    app.innerHTML = html;
    const here = app.querySelector(".node.here");
    if (here) setTimeout(() => here.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
  }

  function stageList(id) {
    const p = prog(id);
    const ks = S.mode === "big" ? [0, 1, 2, 3, 4] : [0, 1, 2, 3];
    return ks.map((k) => {
      const un = stageUnlocked(id, k);
      return `<button class="stage ${un ? "" : "locked"}" ${un ? `data-go="play/${id}/${k}"` : "disabled"}>
        <span class="num">${un ? STAGES[k].icon : "🔒"}</span>
        <span class="grow"><b>${STAGES[k].name}</b><br><span class="muted small">${k === 4 && !un ? "Opens after you master the verse" : STAGES[k].desc}</span></span>
        ${starStr(p.stars[k])}</button>`;
    }).join("");
  }
  function masteryNote(id) {
    if (!mastered(id)) return "";
    const p = prog(id);
    return `<p class="small">🧠 <b>Mastered!</b> Next memory check: ${p.due && p.due <= today() ? "<b>today</b>" : esc(p.due || "soon")}</p>
      <button class="btn orange wide" data-go="review/${id}">🔁 Memory check now</button>`;
  }

  function viewStop(sid) {
    setTab("journey");
    const i = stops.findIndex((s) => s.id === sid);
    if (i < 0 || !stopUnlocked(i)) return go("journey");
    const s = stops[i], v = verse(s.verse), c = chapterOf(s.id);
    const read = storyDone(s.id);
    app.innerHTML = `
      <button class="btn ghost" data-go="journey">← Journey</button>
      <div class="card stop-hero" style="--c:${c.color};margin-top:12px">
        <div class="muted small">${c.icon} ${esc(c.name)} · Stop ${i + 1}</div>
        <div class="stop-icon">${s.icon}</div>
        <h1>${esc(s.title)}</h1>
        <div class="mascot"><span class="avatar" style="font-size:2rem">🐑</span>
          <div class="bubble small">${esc(s.link)} ${sayBtn(s.link)}</div></div>
      </div>
      <h2>Step 1 · The Story</h2>
      <button class="stage" data-go="story/${s.id}">
        <span class="num">📖</span>
        <span class="grow"><b>Read ${esc(s.ref)}</b><br><span class="muted small">Read it in your Bible, then answer a question</span></span>
        ${read ? '<span class="badge-done">Done ✓</span>' : "<span>▶️</span>"}</button>
      <h2>Step 2 · The Verse: ${esc(v.ref)}</h2>
      ${read || S.unlockAll ? `<div class="verse">${esc(v.text)}</div>
      <div class="row" style="margin:10px 0">
        <button class="btn ghost" data-speak="${v.id}">🔊 Listen</button>
        <button class="btn purple" data-go="study/${v.id}">🔍 Deep Study</button>
      </div>` : `<p class="muted small">🔒 Read the story first to open the verse games.</p>`}
      ${stageList(v.id)}
      ${masteryNote(v.id)}`;
  }

  function viewVerse(id) {
    const i = stopIndexOfVerse(id);
    if (i >= 0) return go(`stop/${stops[i].id}`);
    setTab("journey");
    const v = verse(id);
    if (!v) return go("journey");
    app.innerHTML = `
      <button class="btn ghost" data-go="journey">← Journey</button>
      <div class="card" style="margin-top:12px">
        <div class="muted small">✍️ My Bible Verses</div>
        <h1>${esc(v.ref)}</h1>
        <div class="verse">${esc(v.text)}</div>
        ${v.note ? `<p class="small">📝 ${esc(v.note)}</p>` : ""}
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" data-speak="${id}">🔊 Listen</button>
          <button class="btn purple" data-go="study/${id}">🔍 Deep Study</button>
        </div>
      </div>
      <h2>Challenges</h2>
      ${stageList(id)}
      ${masteryNote(id)}`;
  }

  /* ---------- games ---------- */
  function wordPool(exclude) {
    const ex = new Set(exclude.map(norm));
    const seen = new Set(), out = [];
    allVerseIds().forEach((id) => {
      const v = verse(id); if (!v) return;
      words(v.text).forEach((w) => {
        const n = norm(w);
        if (n.length >= 2 && !ex.has(n) && !seen.has(n)) { seen.add(n); out.push(clean(w)); }
      });
    });
    return out;
  }
  function gameShell(v, title, help, inner) {
    const back = stopIndexOfVerse(v.id) >= 0 ? `stop/${stops[stopIndexOfVerse(v.id)].id}` : `verse/${v.id}`;
    return `<div class="spread"><button class="btn ghost" data-go="${back}">✖ Quit</button><span class="muted small" id="mist"></span></div>
      <div class="card" style="margin-top:12px"><div class="spread"><h2>${title}</h2><span class="ref">${esc(v.ref)}</span></div>
      <p class="muted small">${esc(help)} ${sayBtn(help)}</p>${inner}</div>`;
  }
  function oops(b, mist) {
    sfx.bad();
    const el = $("#mist"); if (el) el.textContent = `Oops: ${mist}`;
    if (b) { b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); }
  }

  function playRead(v, done) {
    let taps = 0;
    app.innerHTML = gameShell(v, "👀 Read & Listen", "Read it out loud 3 times. Tap the button each time you finish!", `
      <div class="verse">${esc(v.text)}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" data-speak="${v.id}">🔊 Read it to me</button></div>
      <div class="taps" id="taps"></div>
      <button class="btn green wide" id="tap">I read it! ⭐</button>`);
    const draw = () => { $("#taps").innerHTML = [0, 1, 2].map((i) => `<span class="${i < taps ? "" : "off"}">⭐</span>`).join(""); };
    draw();
    if (little()) speak(v.text + ". " + v.ref);
    $("#tap").onclick = () => { taps++; sfx.good(); draw(); if (taps >= 3) done(0); };
  }

  function playBlanks(v, done) {
    const L = little();
    const ws = words(v.text);
    const cand = ws.map((w, i) => i).filter((i) => norm(ws[i]).length >= 3);
    const count = L ? Math.min(4, Math.max(1, Math.round(ws.length * 0.2))) : Math.max(1, Math.round(ws.length * 0.35));
    const hidden = shuffle(cand.length ? cand : ws.map((w, i) => i)).slice(0, count).sort((a, b) => a - b);
    const decoys = L ? [] : shuffle(wordPool(hidden.map((i) => ws[i]))).slice(0, 2);
    const bank = shuffle(hidden.map((i) => clean(ws[i])).concat(decoys));
    let pos = 0, mist = 0;
    app.innerHTML = gameShell(v, "🧩 Missing Words", "Tap the word that goes in the glowing blank.", `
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
        sfx.good(); sayLittle(bank[+b.dataset.i]); b.classList.add("used"); pos++; draw();
        if (pos >= hidden.length) setTimeout(() => done(mist), 400);
      } else oops(b, ++mist);
    };
  }

  function chunksOf(text, size, minBreak) {
    const out = []; let cur = [];
    words(text).forEach((w) => {
      cur.push(w);
      if ((/[,;:.?!]$/.test(w) && cur.length >= minBreak) || cur.length >= size) { out.push(cur.join(" ")); cur = []; }
    });
    if (cur.length) out.push(cur.join(" "));
    return out;
  }
  function playBuild(v, done) {
    const L = little();
    const n = words(v.text).length;
    const parts = L ? chunksOf(v.text, Math.max(4, Math.ceil(n / 5)), 2) : chunksOf(v.text, 3, 1);
    const order = shuffle(parts.map((p, i) => i));
    let pos = 0, mist = 0;
    app.innerHTML = gameShell(v, "🔀 Verse Builder", "Tap the pieces in order to build the verse.", `
      <div class="verse built" id="built"><span class="muted">Start tapping…</span></div>
      <div class="bank" id="bank">${order.map((i) => `<button class="chip" data-i="${i}">${esc(parts[i])}</button>`).join("")}</div>`);
    $("#bank").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b || b.classList.contains("used") || pos >= parts.length) return;
      if (norm(parts[+b.dataset.i]) === norm(parts[pos])) {
        sfx.good(); sayLittle(parts[pos]); b.classList.add("used"); pos++;
        $("#built").innerHTML = `<span class="shown">${esc(parts.slice(0, pos).join(" "))}</span>`;
        if (pos >= parts.length) setTimeout(() => done(mist), 400);
      } else oops(b, ++mist);
    };
  }

  function playPath(v, done, title) {
    const L = little();
    const ws = words(v.text);
    const pool = wordPool([]);
    let pos = 0, mist = 0, refStep = false, finished = false, choices = [];
    app.innerHTML = gameShell(v, title || "🧠 Memory Path", "Only first letters are showing. Pick the next word!", `
      <div class="verse" id="vt"></div>
      <div class="bank" id="bank"></div>`);
    const hint = (w) => { const c = clean(w); const tail = w.slice(w.indexOf(c) + c.length); return c.charAt(0) + "_".repeat(Math.min(Math.max(c.length - 1, 1), 4)) + tail; };
    const draw = () => {
      $("#vt").innerHTML = ws.map((w, i) =>
        i < pos ? `<span class="shown">${esc(w)}</span>` :
        i === pos && !refStep ? `<span class="slot cur">${esc(hint(w))}</span>` :
        `<span class="hint-word">${esc(hint(w))}</span>`).join(" ") +
        (refStep ? ` <span class="slot cur">— ?</span>` : "");
      if (refStep) {
        const refs = Array.from(new Set(allVerseIds().map((id) => verse(id).ref).filter((r) => r !== v.ref)));
        choices = shuffle([v.ref].concat(shuffle(refs).slice(0, L ? 1 : 3)));
        $("#bank").innerHTML = `<p class="center" style="width:100%"><b>Where is this verse found?</b></p>` +
          choices.map((c, i) => `<button class="chip" data-i="${i}">${esc(c)}</button>`).join("");
        sayLittle("Where is this verse found?");
      } else {
        const target = clean(ws[pos]), tn = norm(target);
        const same = pool.filter((w) => norm(w) !== tn && norm(w)[0] === tn[0]);
        const other = pool.filter((w) => norm(w) !== tn && norm(w)[0] !== tn[0]);
        const d1 = L ? pick(other) : (same.length ? pick(same) : pick(other));
        const d2 = L ? null : (pick(other.filter((w) => norm(w) !== norm(d1))) || pick(pool.filter((w) => norm(w) !== tn && norm(w) !== norm(d1))));
        choices = shuffle([target, d1, d2].filter(Boolean));
        $("#bank").innerHTML = choices.map((c, i) => `<button class="chip" data-i="${i}">${esc(c)}</button>`).join("");
      }
    };
    draw();
    $("#bank").onclick = (e) => {
      const b = e.target.closest(".chip"); if (!b || finished) return;
      const c = choices[+b.dataset.i];
      const ok = refStep ? c === v.ref : norm(c) === norm(ws[pos]);
      if (!ok) return oops(b, ++mist);
      sfx.good();
      if (refStep) {
        finished = true;
        $("#vt").innerHTML = `<span class="shown">${esc(v.text)}</span> <span class="ref">— ${esc(v.ref)}</span>`;
        $("#bank").innerHTML = "";
        setTimeout(() => done(mist), 500);
        return;
      }
      sayLittle(c);
      pos++;
      if (pos >= ws.length) refStep = true;
      draw();
    };
  }

  /* Type It: compares words, forgiving small spelling slips. */
  function close(a, b) {
    if (a === b) return true;
    if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function compare(target, typed) {
    const n = target.length, m = typed.length;
    const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      L[i][j] = close(target[i], typed[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Array(n).fill(false);
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (close(target[i], typed[j])) { hit[i] = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    return { hit, score: L[0][0] / Math.max(n, m, 1) };
  }
  function playType(v, done) {
    const ws = words(v.text);
    const target = ws.map(norm).filter(Boolean);
    let mist = 0, peeks = 0;
    app.innerHTML = gameShell(v, "⌨️ Type It!", "Type the whole verse from memory. Small spelling slips are OK!", `
      <textarea id="ty" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Start typing…"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn ghost" id="peek">👀 Peek</button><button class="btn green" id="chk">Check ✓</button></div>
      <div id="fb"></div>`);
    $("#peek").onclick = () => {
      peeks++;
      $("#fb").innerHTML = `<div class="verse small" style="margin-top:12px">${ws.map((w) => esc(clean(w).charAt(0) + "…")).join(" ")}</div>`;
    };
    $("#chk").onclick = () => {
      const typed = words($("#ty").value).map(norm).filter(Boolean);
      if (!typed.length) { toast("Type the verse first!"); return; }
      const { hit, score } = compare(target, typed);
      let ti = 0;
      const diff = ws.map((w) => (norm(w) ? (hit[ti++] ? `<span class="shown">${esc(w)}</span>` : `<span class="miss">${esc(w)}</span>`) : esc(w))).join(" ");
      if (score >= 0.6) {
        const m = (score >= 0.97 ? 0 : score >= 0.85 ? 1 : 3) + peeks + mist;
        sfx.good(); done(m);
      } else {
        mist++; oops(null, mist);
        $("#fb").innerHTML = `<p style="margin-top:12px"><b>${Math.round(score * 100)}% there. Keep trying!</b> Green words are right, red ones are missing:</p><div class="verse small">${diff}</div>`;
      }
    };
  }

  const starsFor = (m) => (m === 0 ? 3 : m <= 2 ? 2 : 1);

  function viewPlay(id, k) {
    setTab("journey");
    const v = verse(id);
    if (!v || !verseUnlocked(id) || !stageUnlocked(id, k)) return go(v ? `verse/${id}` : "journey");
    const games = [playRead, playBlanks, playBuild, playPath, playType];
    games[k](v, (mist) => {
      const p = prog(id);
      const stars = starsFor(mist);
      const wasMastered = mastered(id);
      const first = p.stars[k] === 0;
      let xp = stars * 10 + (first ? 10 : 0) + (k === 4 && first ? 20 : 0);
      if (stars > p.stars[k]) p.stars[k] = stars;
      if (k > 0 && mist === 0) S.perfect = true;
      let msg = "";
      if (!wasMastered && mastered(id)) {
        xp += 50; p.box = 0; p.due = addDays(today(), REVIEW_DAYS[0]);
        const i = stopIndexOfVerse(id);
        msg = `🧠 <b>Verse mastered!</b> +50 bonus XP. I'll bring it back tomorrow for a memory check so it sticks.` +
          (i >= 0 && i + 1 < stops.length ? `<br>🗺️ <b>New stop unlocked:</b> ${esc(stops[i + 1].title)}!` : "");
      }
      addXP(xp); activity();
      sfx.win(); if (stars === 3 || msg) confetti();
      let next;
      if (k < 3) next = { href: `play/${id}/${k + 1}`, label: `Next: ${STAGES[k + 1].name} ▶` };
      else { const ns = nextStep(); next = ns ? { href: ns.href, label: `${ns.label} ▶` } : { href: "home", label: "Home ▶" }; }
      const extra = k === 3 && S.mode === "big" ? { href: `play/${id}/4`, label: "⌨️ Bonus: Type It!" } : null;
      showResult(v, stars, xp, mist, msg, next, `play/${id}/${k}`, extra);
    });
  }

  function viewReview(id) {
    setTab("home");
    const v = verse(id);
    if (!v || !mastered(id)) return go("home");
    playPath(v, (mist) => {
      const p = prog(id);
      const ok = mist <= 2;
      p.box = ok ? Math.min(p.box + 1, REVIEW_DAYS.length - 1) : 0;
      p.due = addDays(today(), REVIEW_DAYS[p.box]);
      S.reviews++;
      const xp = ok ? 15 + starsFor(mist) * 5 : 5;
      addXP(xp); activity(); sfx.win(); if (ok) confetti();
      const days = REVIEW_DAYS[p.box];
      const msg = ok ? `🔁 Great remembering! Next check in <b>${days} day${days > 1 ? "s" : ""}</b>.` : `💪 That one was tricky. Let's practice it again tomorrow!`;
      const more = dueReviews();
      const next = more.length ? { href: `review/${more[0]}`, label: `Next check: ${verse(more[0]).ref} ▶` } : { href: "home", label: "Home ▶" };
      showResult(v, starsFor(mist), xp, mist, msg, next, `review/${id}`);
    }, "🔁 Memory Check");
  }

  function showResult(v, stars, xp, mist, msg, next, again, extra) {
    const title = stars === 3 ? "Perfect!" : stars === 2 ? "Great job!" : "You did it!";
    app.innerHTML = `<div class="card result">
      <div class="bigstars pop">${starStr(stars)}</div>
      <h1>${title}</h1>
      <p><b>+${xp} XP</b> · ${mist === 0 ? "No mistakes!" : `${mist} oops${mist > 1 ? "es" : ""}`}</p>
      <div class="verse" style="text-align:left">${esc(v.text)} <span class="ref">— ${esc(v.ref)}</span></div>
      ${msg ? `<p style="margin-top:12px">${msg}</p>` : ""}
      <div class="row" style="margin-top:14px;justify-content:center">
        <button class="btn ghost" data-go="${again}">↻ Again</button>
        ${extra ? `<button class="btn purple" data-go="${extra.href}">${esc(extra.label)}</button>` : ""}
        <button class="btn green" data-go="${next.href}">${esc(next.label)}</button>
      </div></div>`;
    sayLittle(title);
  }

  /* ---------- deep study ---------- */
  function viewStudy(id) {
    setTab("journey");
    const v = verse(id);
    if (!v) return go("journey");
    S.studyOpens++;
    if (S.explored !== today()) { S.explored = today(); activity(); } else { checkBadges(); save(); }
    const j = S.journal[id] || {};
    const prompts = little() ? [
      ["draw", "🖍️ Draw it!", "Draw a picture of this verse on paper. What did you draw? (A grown-up can type it here.)"],
      ["pray", "🙏 My prayer", "Say thank you to God for something in this verse."]
    ] : [
      ["see", "👀 What do I see?", "Which words stand out to you? Who is talking?"],
      ["learn", "💡 What does it teach me about God?", "What does this verse show about who God is?"],
      ["do", "🙌 What will I do?", "How can you live this out today?"],
      ["pray", "🙏 My prayer", "Write a short prayer using this verse."]
    ];
    const i = stopIndexOfVerse(id);
    const back = i >= 0 ? `stop/${stops[i].id}` : `verse/${id}`;
    app.innerHTML = `
      <button class="btn ghost" data-go="${back}">← Back</button>
      <div class="card study" style="margin-top:12px">
        <h1>🔍 Deep Study</h1>
        <div class="verse">${esc(v.text)} <span class="ref">— ${esc(v.ref)}</span></div>
        <div class="row" style="margin-top:10px"><button class="btn ghost" data-speak="${id}">🔊 Listen</button></div>
        ${v.custom ? `
          <div class="section-title">Dig deeper in your Bible</div>
          <p>📖 Open your Bible to <b>${esc(v.ref)}</b>. Read the verses <b>before and after</b> it. What is happening?</p>
          ${v.note ? `<p>📝 ${esc(v.note)}</p>` : ""}` : `
          ${i >= 0 ? `<div class="section-title">On the journey</div><p>${stops[i].icon} Stop ${i + 1}: <b>${esc(stops[i].title)}</b> (${esc(stops[i].ref)}). ${esc(stops[i].link)}</p>` : ""}
          <div class="section-title">The story behind it ${sayBtn(v.context)}</div><p>${esc(v.context)}</p>
          <div class="section-title">Word treasure</div>
          <dl>${v.words.map(([w, m]) => `<dt>${esc(w)}</dt><dd>${esc(m)}</dd>`).join("")}</dl>
          <div class="section-title">What it means ${sayBtn(v.meaning)}</div><p>${esc(v.meaning)}</p>
          <div class="section-title">Think about it ${sayBtn(v.think)}</div><p>🤔 ${esc(v.think)}</p>
          <div class="section-title">Try this ${sayBtn(v.tryThis)}</div><p>🎯 ${esc(v.tryThis)}</p>
          <div class="section-title">Talk about it at dinner</div><p>🍽️ Ask your family: "${esc(v.think)}"</p>
          <div class="section-title">Connect the verses</div>
          <p>Look these up in your Bible: ${v.connect.map((c) => `<b>${esc(c)}</b>`).join(", ")}</p>`}
      </div>
      <div class="card">
        <h2>📓 My Explorer Journal</h2>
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

  /* ---------- story ---------- */
  function viewStory(sid) {
    setTab("journey");
    const i = stops.findIndex((s) => s.id === sid);
    if (i < 0 || !stopUnlocked(i)) return go("journey");
    const s = stops[i];
    let readIt = storyDone(s.id);
    const opts = shuffle(s.opts);
    app.innerHTML = `
      <button class="btn ghost" data-go="stop/${s.id}">← Stop ${i + 1}</button>
      <div class="card" style="margin-top:12px">
        <div class="center stop-icon">${s.icon}</div>
        <h1 class="center">${esc(s.title)}</h1>
        <p class="center">📖 Open your Bible to <b class="ref">${esc(s.ref)}</b> ${sayBtn(`Open your Bible to ${s.ref}`)}</p>
        <div class="section-title">Step 1</div>
        <p>${little() ? "Ask a grown-up to read the story with you." : "Read the story (or read it with a grown-up)."}</p>
        <button class="btn ${readIt ? "green" : "ghost"} wide" id="did">${readIt ? "✓ I read it!" : "☐ I read it!"}</button>
        <div id="quiz" style="${readIt ? "" : "display:none"}">
          <div class="section-title">Step 2</div>
          <p><b>${esc(s.q)}</b> ${sayBtn(s.q + " " + opts.join(", or "))}</p>
          ${opts.map((o) => `<button class="btn ghost opt" data-o="${esc(o)}">${esc(o)}</button>`).join("")}
          <p id="fb"></p>
        </div>
        <div class="section-title">Bonus</div>
        <p>🗣️ Tell the story back to someone in your own words!</p>
      </div>`;
    $("#did").onclick = () => {
      readIt = true; $("#did").className = "btn green wide"; $("#did").textContent = "✓ I read it!";
      $("#quiz").style.display = ""; sfx.good();
      sayLittle(s.q + " " + opts.join(", or "));
    };
    $("#quiz").onclick = (e) => {
      const b = e.target.closest("[data-o]"); if (!b) return;
      if (b.dataset.o === s.a) {
        b.className = "btn green opt";
        const first = !storyDone(s.id);
        S.reading[s.id] = today();
        if (first) { addXP(25); activity(); }
        sfx.win(); confetti(); sayLittle("Correct!");
        $("#fb").innerHTML = `🎉 <b>Correct!</b> ${first ? "+25 XP" : ""}<br><br>
          <button class="btn green wide" data-go="play/${s.verse}/0">Now learn the verse: ${esc(verse(s.verse).ref)} ▶</button>`;
      } else {
        sfx.bad(); b.classList.add("red"); sayLittle("Not quite. Try again!");
        $("#fb").innerHTML = "Not quite. Peek back in your Bible and try again! 📖";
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
        <div><b>${streakOf(S)}</b> 🔥 streak</div></div></div>
      <div class="grid">${D.badges.map((b) => {
        const got = S.badges.includes(b.id);
        return `<div class="tile ${got ? "" : "locked"}"><div class="big">${got ? b.icon : "🔒"}</div><b>${esc(b.name)}</b><div class="muted small">${esc(b.desc)}</div></div>`;
      }).join("")}</div>
      <h2 style="margin-top:20px">Ranks</h2>
      <div class="card">${D.ranks.map((r) => `<div class="spread" style="padding:4px 0;${S.xp >= r.xp ? "" : "opacity:.45"}"><span>${r.icon} ${r.name}</span><span class="muted small">${r.xp} XP</span></div>`).join("")}</div>`;
  }

  /* ---------- grown-ups ---------- */
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; });

  function viewParent() {
    setTab("parent");
    const ids = allVerseIds();
    const kids = Object.values(DB.profiles);
    const standalone = window.matchMedia && matchMedia("(display-mode: standalone)").matches;
    app.innerHTML = `<h1>👪 Grown-ups</h1>
      <div class="card">
        <h2>Explorers</h2>
        ${kids.map((p) => {
          const m = ids.filter((id) => p.v[id] && p.v[id].stars.slice(0, 4).every((s) => s > 0)).length;
          return `<div class="kid">
            <div class="spread"><b>${p.avatar} ${esc(p.name)}${p.id === DB.current ? ' <span class="badge-done">playing</span>' : ""}</b>
              <select data-mode="${p.id}" aria-label="Explorer mode for ${esc(p.name)}">
                ${Object.entries(MODES).map(([k, md]) => `<option value="${k}" ${p.mode === k ? "selected" : ""}>${md.icon} ${md.name}</option>`).join("")}
              </select></div>
            <p class="small muted">⭐ ${p.xp} XP · 🧠 ${m}/${ids.length} verses · 📖 ${Object.keys(p.reading).length}/${stops.length} stories · 🔁 ${p.reviews} checks · 🔥 ${streakOf(p)} days</p>
            <div class="row">${p.id !== DB.current ? `<button class="btn ghost" data-switch="${p.id}">Switch to ${esc(p.name)}</button>` : ""}
              <button class="btn ghost" data-remove="${p.id}">Remove</button></div>
          </div>`;
        }).join("")}
        <button class="btn" data-go="new">➕ Add explorer</button>
      </div>
      <div class="card">
        <h2>✍️ Add a verse from your Bible</h2>
        <p class="muted small">Type a verse from any translation your family uses. Verse Quest makes all the games and a journal page for it automatically. Every explorer on this device gets it.</p>
        <label for="cref">Reference</label><input type="text" id="cref" placeholder="e.g. Romans 8:28" maxlength="40">
        <label for="ctext">Verse text</label><textarea id="ctext" placeholder="Type the verse exactly as it reads in your Bible" maxlength="600"></textarea>
        <label for="cnote">Note for your child (optional)</label><input type="text" id="cnote" maxlength="200" placeholder="e.g. We're learning this for church this month!">
        <p></p><button class="btn green" id="cadd">Add verse</button>
        ${DB.custom.length ? `<div class="section-title">Your verses</div>` + DB.custom.map((c) => `<div class="spread" style="padding:6px 0"><b>${esc(c.ref)}</b><button class="btn ghost" data-del="${c.id}">Remove</button></div>`).join("") : ""}
      </div>
      <div class="card">
        <h2>📲 Put it on your home screen</h2>
        ${standalone ? `<p>✅ Verse Quest is installed. It works without internet.</p>` : `
        <p class="small">Install Verse Quest like an app. After that it opens from your home screen and works without internet.</p>
        ${installPrompt ? `<button class="btn green" id="install">Install Verse Quest</button>` : `
        <p class="small"><b>iPhone / iPad (Safari):</b> tap the Share button, then <b>Add to Home Screen</b>.<br>
        <b>Android (Chrome):</b> tap the ⋮ menu, then <b>Install app</b> or <b>Add to Home screen</b>.</p>`}`}
      </div>
      <div class="card">
        <h2>⚙️ Settings for ${esc(S.name)}</h2>
        <label><input type="checkbox" id="snd" ${S.sound ? "checked" : ""}> Sound effects</label>
        <label><input type="checkbox" id="unl" ${S.unlockAll ? "checked" : ""}> Unlock every stop and challenge</label>
        <label for="pname">Name</label><input type="text" id="pname" maxlength="20" value="${esc(S.name)}">
        <p></p>
        <div class="row"><button class="btn" id="psave">Save name</button><button class="btn red" id="reset">Reset ${esc(S.name)}'s progress</button></div>
      </div>
      <div class="card small muted">
        <b>How it works:</b> the journey has ${stops.length} stops in ${D.chapters.length} chapters, from Creation to the early church. At each stop your child reads a Bible story in their own Bible, answers a question, then learns a verse that goes with the story through 4 games that get harder.
        After a verse is mastered, Verse Quest brings it back for memory checks after 1, 3, 7, 14, 30 and 60 days.
        <b>Little Explorer</b> reads things aloud and uses fewer, easier choices. <b>Big Explorer</b> adds a bonus Type It challenge.
        Built-in verses use the King James Version (public domain). Progress is saved only on this device.
      </div>`;
    const ins = $("#install");
    if (ins) ins.onclick = async () => { installPrompt.prompt(); await installPrompt.userChoice.catch(() => {}); installPrompt = null; viewParent(); };
    app.querySelectorAll("[data-mode]").forEach((sel) => sel.onchange = () => {
      DB.profiles[sel.dataset.mode].mode = sel.value; save(); toast("Saved!");
    });
    app.querySelectorAll("[data-switch]").forEach((b) => b.onclick = () => { useProfile(b.dataset.switch); save(); go("home"); });
    app.querySelectorAll("[data-remove]").forEach((b) => b.onclick = () => {
      const p = DB.profiles[b.dataset.remove];
      if (!confirm(`Remove ${p.name} and all of their progress?`)) return;
      delete DB.profiles[p.id];
      if (p.id === DB.current) useProfile(Object.keys(DB.profiles)[0]);
      save(); renderTop(); S ? viewParent() : go("new");
    });
    $("#cadd").onclick = () => {
      const ref = $("#cref").value.trim(), text = $("#ctext").value.trim().replace(/\s+/g, " "), note = $("#cnote").value.trim();
      if (!ref || words(text).length < 3) { toast("Add a reference and at least 3 words"); return; }
      DB.custom.push({ id: "c" + Date.now().toString(36), ref, text, note });
      checkBadges(); save(); toast(`Added ${ref}! It's at the end of the journey map.`); viewParent();
    };
    app.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
      if (!confirm("Remove this verse for everyone?")) return;
      DB.custom = DB.custom.filter((c) => c.id !== b.dataset.del);
      Object.values(DB.profiles).forEach((p) => delete p.v[b.dataset.del]);
      save(); viewParent();
    });
    $("#snd").onchange = (e) => { S.sound = e.target.checked; save(); };
    $("#unl").onchange = (e) => { S.unlockAll = e.target.checked; save(); };
    $("#psave").onclick = () => { const n = $("#pname").value.trim(); if (n) { S.name = n; save(); toast("Saved!"); viewParent(); } };
    $("#reset").onclick = () => {
      if (!confirm(`This erases all of ${S.name}'s stars, XP, badges and journal notes. Are you sure?`)) return;
      const keep = { id: S.id, name: S.name, avatar: S.avatar, mode: S.mode };
      DB.profiles[S.id] = Object.assign(fresh(), keep); useProfile(S.id); save(); go("home");
    };
  }

  /* ---------- router ---------- */
  function route() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    const [name, a, b] = location.hash.replace(/^#/, "").split("/");
    renderTop();
    if (name === "new") viewOnboard();
    else if (!S || name === "who") viewWho();
    else switch (name) {
      case "journey": case "map": case "read": viewJourney(); break;
      case "stop": viewStop(a); break;
      case "verse": viewVerse(a); break;
      case "play": viewPlay(a, Math.max(0, Math.min(4, parseInt(b, 10) || 0))); break;
      case "review": viewReview(a); break;
      case "study": viewStudy(a); break;
      case "story": viewStory(a); break;
      case "badges": viewBadges(); break;
      case "parent": viewParent(); break;
      default: viewHome();
    }
    renderTop();
    window.scrollTo(0, 0);
  }

  load();
  window.addEventListener("hashchange", route);
  route();

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
