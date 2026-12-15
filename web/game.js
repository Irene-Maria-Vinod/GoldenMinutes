"use strict";
const $ = id => document.getElementById(id);
const G = { mode: "hosted", device: "-", lat: null, visible: false, count: 0, rate: 0, state: "top", kps: [], ws: null };
const P = { x: 160, y: 425, h: 0 }, fx = { pulse: 0, kneel: false, shout: 0 };
const SPOT = 72;

/* ---------- Username-Isolated Responder Profiles (never leaks old test saves!) ---------- */
const USER_INDEX_KEY = "gm_users_v10";
const freshProfile = name => ({
  username: name || "Responder",
  coins: 40, outfit: "citizen", outfits: ["citizen"],
  gear: [], done: [], kits: [], log: [],
});
let currentUser = "";
let profile = freshProfile("Responder");
const doneSet = new Set();

function listUsers() {
  try { return JSON.parse(localStorage.getItem(USER_INDEX_KEY) || "[]"); } catch { return []; }
}
function loadUser(name) {
  const clean = (name || "Responder").trim().slice(0, 24) || "Responder";
  currentUser = clean;
  const key = "gm_user_v10_" + clean.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  try {
    const raw = localStorage.getItem(key);
    profile = raw ? Object.assign(freshProfile(clean), JSON.parse(raw)) : freshProfile(clean);
  } catch { profile = freshProfile(clean); }
  profile.username = clean;
  doneSet.clear(); (profile.done || []).forEach(id => doneSet.add(id));
  const users = listUsers().filter(u => u.toLowerCase() !== clean.toLowerCase());
  users.unshift(clean);
  try { localStorage.setItem(USER_INDEX_KEY, JSON.stringify(users.slice(0, 8))); } catch {}
  saveProfile();
  if (typeof rebuildPlayer === "function" && scene) rebuildPlayer();
}
function saveProfile() {
  if (!currentUser) return;
  profile.done = [...doneSet];
  const key = "gm_user_v10_" + currentUser.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  try { localStorage.setItem(key, JSON.stringify(profile)); } catch {}
}
const hasGear = id => profile.gear.includes(id);
const getRank = () => {
  let r = RANKS[0].title;
  for (const x of RANKS) if (doneSet.size >= x.min) r = x.title;
  return r;
};

let loc = null, run = null, carry = null;
let clock = 0, toastT = 0, bannerT = 0, scareT = 0, paused = false, last = 0, stream = null, testingCam = false;
let holdBtnDown = false, muted = false, lastBarSig = "", lastBeat = 0, activeHubTab = "map";
let ecgX = 0, ecgPhase = 0;
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
const dist = (a, b) => Math.hypot(a.x - b[0], a.y - b[1]);
const sameLevel = (h) => Math.abs((P.h || 0) - (h || 0)) < 1.45;

const activeCase = () => run && run.lv ? sceneCases.find(sc => sc.lv.id === run.lv.id) : null;
const nearVictim = () => run && run.lv ? dist(P, run.lv.pos) < 58 && sameLevel(run.lv.h) : false;
const nearObj = () => {
  const sc = activeCase(); if (!sc) return null;
  return sc.objs.find(o => o !== carry && o.m && o.m.visible && Math.hypot(o.x - P.x, o.y - P.y) < 42 && sameLevel(o.h)) || null;
};
const nearKit = () => sceneKits.find(k => !k.collected && dist(P, [k.kit.x, k.kit.y]) < 48 && sameLevel(k.h)) || null;
const nearNpc = () => sceneNpcs.find(n => dist(P, [n.x, n.y]) < 52 && sameLevel(n.h)) || null;
const nearProp = () => (typeof sceneProps !== "undefined" ? sceneProps.find(p => dist(P, [p.x, p.y]) < 46 && sameLevel(p.h)) : null) || null;

/* ---------- Calming + Spooky Web Audio ---------- */
let actx = null;
function tone(freq, dur, type = "sine", vol = 0.055, delay = 0) {
  if (muted) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    const t = actx.currentTime + delay, o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch {}
}
const snd = {
  ok: () => { tone(523.25, 0.13, "sine", 0.055, 0); tone(659.25, 0.17, "sine", 0.055, 0.09); },
  coin: () => { tone(659.25, 0.1, "sine", 0.05, 0); tone(880, 0.16, "sine", 0.05, 0.08); },
  bad: () => { tone(240, 0.16, "triangle", 0.045, 0); tone(196, 0.2, "triangle", 0.04, 0.11); },
  call: () => { tone(440, 0.13, "sine", 0.05, 0); tone(480, 0.13, "sine", 0.05, 0.15); tone(660, 0.22, "sine", 0.06, 0.34); },
  tick: () => tone(420, 0.045, "sine", 0.035, 0),
  win: () => { tone(523.25, 0.18, "sine", 0.06, 0); tone(659.25, 0.18, "sine", 0.06, 0.12); tone(783.99, 0.3, "sine", 0.065, 0.24); },
  boo: () => { tone(185, 0.28, "sawtooth", 0.04, 0); tone(277, 0.35, "triangle", 0.05, 0.04); },
};

/* ---------- GTA Room Banner & Victoria Hospital Ghost Jumpscares ---------- */
function onRoomChange(name) {
  const b = $("areabanner"); if (!b) return;
  b.textContent = name ? `Entered: ${name}` : `Outside: ${loc ? loc.n : "Street"}`;
  b.hidden = false; bannerT = 2.6;
}
const GHOST_JOKES = [
  "BOO! Relax — even ghosts queue up at Victoria Hospital OPD!",
  "BOO! Just checking if YOUR heart rate is 100-120 BPM too!",
  "Plot twist: That wasn't a ghost, just a resident looking for filter coffee at 2 AM!",
  "Ghost tip: Always check ABCs — Airway, Breathing, Circulation... and maybe bring a torch!",
];
function triggerGhostScare() {
  const j = $("jumpscare"); if (!j || !j.hidden) return;
  snd.boo();
  const msg = GHOST_JOKES[Math.floor(Math.random() * GHOST_JOKES.length)];
  j.innerHTML = `<div class="ghost-pop"><div class="boo">BOO! &#128123;</div><p>${msg}</p></div>`;
  j.hidden = false; scareT = 2.0;
}

/* ---------- Live ECG Waveform Monitor ---------- */
function drawECG(dt, rate, active) {
  const cv = $("ecg"); if (!cv || cv.hidden) return;
  const g = cv.getContext("2d"), w = cv.width, h = cv.height;
  g.fillStyle = "rgba(8, 18, 24, 0.25)"; g.fillRect(0, 0, w, h);
  const bpm = active ? (rate || 80) : 72;
  ecgPhase += dt * (bpm / 60);
  const p = ecgPhase % 1;
  let y = h * 0.56;
  if (active || bpm > 0) {
    if (p > 0.12 && p < 0.18) y -= 5;
    else if (p >= 0.22 && p < 0.25) y += 6;
    else if (p >= 0.25 && p < 0.29) y -= 17;
    else if (p >= 0.29 && p < 0.33) y += 8;
    else if (p > 0.44 && p < 0.54) y -= 4;
  }
  const nx = (ecgX + dt * 65) % w;
  if (nx < ecgX) { g.clearRect(0, 0, w, h); ecgX = 0; }
  g.strokeStyle = active ? "#38a87c" : "#6ad4c5"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(ecgX, h * 0.56); g.lineTo(nx, y); g.stroke();
  ecgX = nx;
}

/* ---------- Live Intel OpenVINO Pose Skeleton Drawer ---------- */
function drawSkeleton(canvas, kps, state, visible) {
  if (!canvas) return;
  const g = canvas.getContext("2d"), cw = canvas.width, ch = canvas.height;
  g.clearRect(0, 0, cw, ch);
  if (!kps || !kps.length) return;
  const pairs = [[5, 6], [5, 7], [7, 9], [6, 8], [8, 10], [0, 5], [0, 6]];
  g.strokeStyle = visible ? (state === "bottom" ? "#f2c94c" : "#38a87c") : "#dc6868";
  g.lineWidth = 2.5;
  for (const [a, b] of pairs) {
    if (kps[a] && kps[b]) {
      g.beginPath(); g.moveTo(kps[a][0] * cw, kps[a][1] * ch); g.lineTo(kps[b][0] * cw, kps[b][1] * ch); g.stroke();
    }
  }
  for (let i = 0; i < kps.length; i++) if (kps[i]) {
    g.fillStyle = (i === 5 || i === 6) ? "#f2c94c" : "#6ad4c5";
    g.beginPath(); g.arc(kps[i][0] * cw, kps[i][1] * ch, (i === 5 || i === 6) ? 4 : 2.5, 0, 7); g.fill();
  }
}

/* ---------- Webcam / Intel OpenVINO ---------- */
async function enableWebcam() {
  if (!isLocal) return "Webcam CPR requires the local Python server. Using Space bar mode.";
  let h; try { const r = await fetch("/health"); h = await r.json(); if (h.version !== 16) throw 0; }
  catch { return "The server is not running, or an OLD server.py is running. Stop it (Ctrl+C), run run.bat, and reload."; }
  if (h.missing && h.missing.length) return `Missing Python packages (${h.missing.join(", ")}). Start via run.bat or .venv.`;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } }); }
  catch (e) { return e.name === "NotAllowedError" ? "Camera permission denied. Using Space bar mode." : "No camera found. Using Space bar mode."; }
  $("cam").srcObject = stream; await $("cam").play();
  return new Promise(res => {
    const ws = new WebSocket(`ws://${location.host}/ws`); G.ws = ws; let ready = false;
    const to = setTimeout(() => { ws.close(); res("Model load timed out. Using Space bar mode."); }, 240000);
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.status === "ready") { ready = true; clearTimeout(to); G.mode = "local"; G.device = m.device; res(""); pump(); return; }
      if (m.status === "error") { clearTimeout(to); res("Server error: " + m.message + ". Using Space bar mode."); return; }
      if (m.status) return;
      Object.assign(G, { device: m.device, lat: m.latency_ms, visible: m.visible, rate: m.rate, state: m.state || "top", kps: m.kps || [] });
      if ($("cambox").classList.contains("on")) drawSkeleton($("camov"), G.kps, G.state, G.visible);
      if (testingCam && $("testov")) {
        drawSkeleton($("testov"), G.kps, G.state, G.visible);
        if ($("teststat")) $("teststat").textContent = `OpenVINO (${G.device}, ${G.lat} ms) | Shoulders: ${G.visible ? "LOCKED" : "Move into view"} | Count: ${m.count}`;
      }
      if (run && run.cpr && run.step.t === "cpr") while (run.cpr.seen < m.count) { run.cpr.seen++; compression(); }
      G.count = m.count; pump();
    };
    ws.onerror = ws.onclose = () => {
      if (!ready) { clearTimeout(to); res("Connection closed. Check terminal [server]/[counter] logs. Using Space bar mode."); }
      else G.mode = "hosted";
    };
  });
}
const grab = document.createElement("canvas"); grab.width = 320; grab.height = 240;
function pump() {
  const ws = G.ws; if (!ws || ws.readyState !== 1) return;
  const needFrame = testingCam || (run && run.phase === "steps" && run.step.t === "cpr" && G.mode === "local");
  if (!needFrame) return setTimeout(pump, 180);
  const vid = (testingCam && $("testcam")) ? $("testcam") : $("cam");
  if (vid && vid.readyState >= 2) {
    grab.getContext("2d").drawImage(vid, 0, 0, 320, 240);
    grab.toBlob(b => b && ws.readyState === 1 && ws.send(b), "image/jpeg", 0.65);
  } else setTimeout(pump, 100);
}

/* ---------- Screens: Username Profile Page -> Webcam Setup -> Hub ---------- */
function screen(html, cls) {
  const s = $("screen"); s.innerHTML = html; s.hidden = !html; s.className = cls || "";
  if (html) clearKeys();
}
function showHud(b) { $("hud").hidden = !b; setTimeout(resize3D, 0); }

function peekUser(name) {
  const key = "gm_user_v10_" + name.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  try { return Object.assign(freshProfile(name), JSON.parse(localStorage.getItem(key) || "null") || {}); }
  catch { return freshProfile(name); }
}

function menu() {
  run = null; carry = null; paused = false; testingCam = false; showHud(false);
  const savedUsers = listUsers();
  const savedHtml = savedUsers.length
    ? `<p class="small" style="margin:14px 0 6px">Saved profiles</p><div>${savedUsers.map(u => {
      const p = peekUser(u);
      return `<button class="pickuser" data-u="${u}">${u} &middot; ${(p.done || []).length}/${LEVELS.length}</button>`;
    }).join("")}</div>`
    : "";
  screen(`<div class="signin-box">
    <h1>Golden Minutes</h1>
    <p class="small" style="margin-top:0">Bengaluru first-aid training. Explore streets, enter shops &amp; hospitals, board buses &amp; the Metro, and practice CPR.</p>
    <input id="uname" class="user-input" type="text" maxlength="24" placeholder="Enter your username..." value="">
    <button id="go" class="primary" style="width:100%;margin:4px 0 0">Continue</button>
    ${savedHtml}
    <p class="small" style="margin:16px 0 0">Learning simulation only. Version 16</p>
  </div>`);
  $("go").onclick = () => {
    const val = ($("uname").value || "").trim() || ("Responder_" + Math.floor(100 + Math.random() * 900));
    loadUser(val); warn();
  };
  $("uname").onkeydown = e => { if (e.key === "Enter") $("go").click(); };
  document.querySelectorAll(".pickuser").forEach(b => b.onclick = () => { loadUser(b.dataset.u); warn(); });
}

function warn() {
  screen(`<div class="center-card">
    <h2>Camera Setup &middot; ${profile.username}</h2>
    <p>CPR scenes can track compressions on a cushion using your webcam via local OpenVINO, or you can use the Space bar.</p>
    <p id="wmsg" class="mode">${isLocal ? "Video stays on this computer. Test your shoulder framing below or skip to the map." : "Hosted version uses Space bar CPR."}</p>
    <div id="camtestwrap" style="display:none;margin:14px 0">
      <div style="position:relative;width:280px;height:210px;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:#000">
        <video id="testcam" muted playsinline style="position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1)"></video>
        <canvas id="testov" width="280" height="210" style="position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1)"></canvas>
      </div>
      <p id="teststat" class="small" style="margin-top:6px">Waiting for pose...</p>
    </div>
    <div>
      <button id="wc" ${isLocal ? "" : "disabled"}>Enable &amp; Test Webcam</button>
      <button id="contwc" style="display:none" class="primary">Continue to Map</button>
      <button id="kb">Use Space bar</button>
    </div>
  </div>`);
  $("kb").onclick = () => { testingCam = false; G.mode = "hosted"; mapScreen("map"); };
  $("wc").onclick = async () => {
    $("wc").disabled = true;
    $("wmsg").textContent = "Requesting camera permission & loading Intel OpenVINO pose model...";
    const err = await enableWebcam();
    if (err) { G.mode = "hosted"; $("wmsg").textContent = err; }
    else {
      testingCam = true;
      $("camtestwrap").style.display = "block";
      $("testcam").srcObject = stream; await $("testcam").play();
      $("contwc").style.display = "inline-block";
      $("wmsg").className = "mode ok";
      $("wmsg").textContent = `Intel OpenVINO active on ${G.device}! Kneel & test pushing on a pillow to see the live skeleton lock on.`;
      pump();
    }
  };
  $("contwc").onclick = () => { testingCam = false; mapScreen("map"); };
}

function mapScreen(tab = activeHubTab || "map") {
  activeHubTab = tab; testingCam = false; run = null; carry = null; paused = false; showHud(false); setFP(false);
  const outfitName = OUTFITS.find(o => o.id === profile.outfit).name;
  const header = `<div class="hub-head">
      <div><h2 style="margin:0;font-size:21px">Bengaluru &middot; ${profile.username}</h2>
        <span class="small">${getRank()} &middot; ${G.mode === "local" ? "Webcam (" + G.device + ")" : "Space bar CPR"}</span></div>
      <div class="hub-stats">
        <span><b>${profile.coins}</b> coins</span>
        <span><b>${outfitName}</b></span>
        <span><b>${doneSet.size}/${LEVELS.length}</b> rescued</span>
        <button id="swuser" style="margin:0;padding:6px 12px;font-size:12.5px">Switch User</button>
      </div>
    </div>
    <div class="tabs">
      <button class="tab ${tab === "map" ? "active" : ""}" data-tab="map">Map</button>
      <button class="tab ${tab === "shop" ? "active" : ""}" data-tab="shop">Outfits &amp; Gear</button>
      <button class="tab ${tab === "log" ? "active" : ""}" data-tab="log">Process Log (${profile.log.length})</button>
    </div>`;

  if (tab === "shop") {
    const outCards = OUTFITS.map(o => {
      const owned = profile.outfits.includes(o.id), eq = profile.outfit === o.id;
      const col = "#" + o.shirt.toString(16).padStart(6, "0");
      return `<div class="card ${eq ? "equipped" : ""}">
        <div class="card-top"><div class="swatch" style="background:${col}">${o.steth ? "+" : ""}</div>
          <div><h4>${o.name}</h4><p>${o.desc}</p></div></div>
        <div>${eq ? `<button disabled>Equipped</button>` : owned
          ? `<button class="primary" data-eq="${o.id}">Equip</button>`
          : `<button data-buyout="${o.id}" ${profile.coins < o.cost ? "disabled" : ""}>Buy &middot; ${o.cost} coins</button>`}</div>
      </div>`;
    }).join("");
    const gearCards = GEAR.map(g => {
      const owned = hasGear(g.id);
      return `<div class="card ${owned ? "equipped" : ""}">
        <div class="card-top"><div class="swatch" style="background:${owned ? "#2e8b80" : "#1f3542"}">+</div>
          <div><h4>${g.name}</h4><p>${g.desc}</p></div></div>
        <div>${owned ? `<button disabled>Active in Kit</button>`
          : `<button data-buygear="${g.id}" ${profile.coins < g.cost ? "disabled" : ""}>Buy &middot; ${g.cost} coins</button>`}</div>
      </div>`;
    }).join("");
    screen(`<div class="shell">${header}<h3>Responder Outfits</h3><div class="shop-grid">${outCards}</div>
      <h3>Medical Equipment Upgrades</h3><div class="shop-grid">${gearCards}</div></div>`);
    bindTabs();
    document.querySelectorAll("[data-eq]").forEach(b => b.onclick = () => { profile.outfit = b.dataset.eq; saveProfile(); rebuildPlayer(); snd.ok(); mapScreen("shop"); });
    document.querySelectorAll("[data-buyout]").forEach(b => b.onclick = () => {
      const o = OUTFITS.find(x => x.id === b.dataset.buyout);
      if (o && profile.coins >= o.cost) { profile.coins -= o.cost; profile.outfits.push(o.id); profile.outfit = o.id; saveProfile(); rebuildPlayer(); snd.coin(); mapScreen("shop"); }
    });
    document.querySelectorAll("[data-buygear]").forEach(b => b.onclick = () => {
      const g = GEAR.find(x => x.id === b.dataset.buygear);
      if (g && profile.coins >= g.cost) { profile.coins -= g.cost; profile.gear.push(g.id); saveProfile(); snd.coin(); mapScreen("shop"); }
    });
    return;
  }

  if (tab === "log") {
    const cards = profile.log.slice().reverse().map(entry => `
      <div class="log-card">
        <div class="log-head">
          <div><b>${entry.name}</b> &middot; <span class="small">${entry.location}</span></div>
          <div><span class="tag ${entry.saved ? "done" : ""}">${entry.saved ? "Saved" : "Timed out"} &middot; Grade ${entry.grade}</span> <span class="coin-pill">+${entry.coins} coins</span></div>
        </div>
        <p class="small">Logged: ${entry.timestamp} &middot; Discover: ${entry.reachSec}s &middot; Call: ${entry.callSec} &middot; CPR Avg: ${entry.cprAvg}</p>
        <ul class="proc-list">${entry.stepsTaken.map(st => `<li class="${st.ok ? "" : "bad"}"><span>${st.ok ? "&#10003;" : "&#10007;"} ${st.label}</span><span class="small">${st.time}</span></li>`).join("")}</ul>
      </div>`).join("");
    screen(`<div class="shell">${header}
      <div style="margin-bottom:12px">
        <button id="copylog" class="primary">Copy Full Process Report</button>
        <button id="resetprof">Reset My Profile</button>
      </div>
      ${cards || "<p>No emergencies logged yet for this profile. Explore Bengaluru and save someone to record your first case!</p>"}</div>`);
    bindTabs();
    $("copylog").onclick = () => {
      const txt = profile.log.map(e => `${e.name} (${e.location}) | ${e.saved ? "Saved" : "Timed out"} | Grade ${e.grade}\n` +
        e.stepsTaken.map(s => `  ${s.ok ? "[OK]" : "[!]"} ${s.label} (${s.time})`).join("\n")).join("\n\n") || "No records yet.";
      navigator.clipboard?.writeText(txt).then(() => toast("Process report copied!", true)).catch(() => toast("Report ready.", true));
    };
    $("resetprof").onclick = () => {
      profile = freshProfile(currentUser);
      doneSet.clear(); saveProfile(); rebuildPlayer(); mapScreen("log");
    };
    return;
  }

  const pins = LOCS.map((l, i) => {
    const [x, y] = l.map, cids = l.cases || [], doneCount = cids.filter(id => doneSet.has(id)).length;
    const allDone = cids.length > 0 && doneCount === cids.length;
    const col = allDone ? "#38a87c" : "#dc6868";
    return `<g class="map-node" data-i="${i}" tabindex="0">
      <circle class="pin" cx="${x}" cy="${y}" r="14" fill="${col}" stroke="#0b161b" stroke-width="3"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" style="fill:#fff;font-size:11px;font-weight:700">${doneCount}/${cids.length}</text>
      <text x="${x}" y="${y - 20}" text-anchor="middle">${l.n.split(",")[0].split(" (")[0]}</text>
    </g>`;
  }).join("");

  screen(`<div class="shell">${header}
    <div id="mapwrap">
      <svg id="map" viewBox="0 0 960 560">
        <defs><radialGradient id="citybg" cx="50%" cy="40%" r="65%"><stop offset="0%" stop-color="#17323c"/><stop offset="100%" stop-color="#0b1a20"/></radialGradient></defs>
        <rect width="960" height="560" fill="url(#citybg)" rx="14"/>
        <ellipse cx="480" cy="280" rx="370" ry="215" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="12"/>
        <ellipse cx="480" cy="280" rx="205" ry="125" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="6"/>
        <path d="M375,230 Q430,210 455,250 Q445,295 390,290 Z" fill="rgba(56,189,248,0.16)" stroke="rgba(56,189,248,0.45)" stroke-width="1.5"/>
        <path d="M555,195 Q615,180 625,220 Q600,248 555,230 Z" fill="rgba(56,189,248,0.28)" stroke="rgba(56,189,248,0.55)" stroke-width="1.5"/>
        <polyline points="210,275 315,260 415,255 480,250 585,215 635,275 795,225" fill="none" stroke="#a855f7" stroke-width="3.5" stroke-dasharray="7 5" opacity="0.8"/>
        <polyline points="315,150 315,260 345,325 435,395 435,470" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-dasharray="7 5" opacity="0.8"/>
        <text x="44" y="40" fill="#a29bb8" font-size="12" font-weight="600">BENGALURU</text>
        <text x="44" y="58" fill="#c084fc" font-size="11">-- Purple Line</text>
        <text x="44" y="75" fill="#7dd3fc" font-size="11">-- Green Line</text>
        ${pins}
      </svg>
      <div id="info"><p>Select a location on the map.</p></div>
    </div>
    <p class="nums">Emergency numbers: Ambulance 108 &middot; National 112 &middot; Police 100 &middot; Fire 101</p></div>`);
  bindTabs();

  const show = i => {
    document.querySelectorAll(".map-node").forEach(el => el.classList.toggle("active", +el.dataset.i === i));
    const l = LOCS[i], cids = l.cases || [], [lat, lon] = l.coords;
    const gmap = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lon}`;
    const caseTags = cids.map(id => {
      const lv = LEVELS.find(x => x.id === id), ok = doneSet.has(id);
      return `<span class="tag ${ok ? "done" : ""}">${ok ? "&#10003; " : ""}${lv.name}</span>`;
    }).join("");
    const thumbHtml = l.img2
      ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px"><img class="street-thumb" style="margin:0;height:132px" src="assets/streets/${l.img}" alt="${l.n}"><img class="street-thumb" style="margin:0;height:132px" src="assets/streets/${l.img2}" alt="Namma Metro"></div>`
      : `<img class="street-thumb" src="assets/streets/${l.img}" alt="${l.n}">`;
    $("info").innerHTML = `
      ${thumbHtml}
      <h3>${l.n}</h3>
      <p><b>Areas:</b> ${l.pop}</p>
      <p><b>Risks:</b> ${l.risk}</p>
      <div class="tags">${caseTags}</div>
      ${l.prec ? `<ul>${l.prec.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
      ${l.hosp ? `<p><b>Nearby hospitals:</b> ${l.hosp}</p>` : ""}
      <button id="enter">Explore ${l.n.split(",")[0]}</button>
      <a class="btnlink" href="${gmap}" target="_blank" rel="noopener">Google Street View &#8599;</a>`;
    $("enter").onclick = () => enterLoc(i);
  };
  document.querySelectorAll(".map-node").forEach(el => {
    el.onclick = () => show(+el.dataset.i);
    el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(+el.dataset.i); } };
  });
  show(0);
}
function bindTabs() {
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => mapScreen(b.dataset.tab));
  if ($("swuser")) $("swuser").onclick = menu;
}

/* ---------- Exploration ---------- */
function enterLoc(i) {
  loc = LOCS[i];
  startExplore(loc.spawn, 0);
}
function startExplore(spawnPos, spawnH = 0) {
  carry = null; P.x = spawnPos[0]; P.y = spawnPos[1]; P.h = spawnH;
  fx.kneel = false; paused = false; holdBtnDown = false; lastBarSig = "";
  run = { lv: null, phase: "explore", t: 0, pen: 0, exploreT: 0, limit: 90, si: 0, wrong: [], stepsTaken: [], hl: null, saved: false, crowdCalmed: false, stats: {}, cpr: null, hold: 0, held: false, bt: 0, step: { t: "explore" } };
  buildArea(loc);
  P.h = elevationAt(P.x, P.y, spawnH);
  for (const k of sceneKits) if (profile.kits.includes(`${loc.id}:${k.kit.label}`)) k.collected = true;
  setFP(false); screen(""); showHud(true);
  $("health").hidden = true; $("ecg").hidden = true; $("bar").hidden = true; $("btpips").hidden = true; $("rhythm").hidden = true; $("cambox").className = "";
  $("lvname").textContent = loc.n;
  $("hudcoins").textContent = `${profile.coins} coins`;
  $("rankpill").textContent = getRank();
  $("alert").textContent = "";
  $("calm").textContent = "Walk into buildings, climb stairs to 2F & board buses/metro!";
  $("stepprog").textContent = ""; $("crowd").innerHTML = ""; $("keys").textContent = "";
  refreshActionBar();
}

function startCase(sc) {
  const lv = sc.lv;
  const tier = +Object.keys(TIERS).find(t => TIERS[t].includes(lv.id)) || 1;
  const bonusSec = hasGear("pouch") ? 15 : 0;
  carry = null; holdBtnDown = false; fx.kneel = false; lastBarSig = "";
  run = {
    lv, phase: "decide", t: 0, pen: 0, exploreT: run ? run.exploreT : 0,
    limit: lv.limit * (1 - 0.1 * (tier - 1)) + bonusSec,
    si: 0, wrong: [], stepsTaken: [{ label: `Discovered ${lv.name} (${lv.place})`, ok: true, time: `${(run ? run.exploreT : 0).toFixed(1)}s` }],
    hl: null, saved: false, crowdCalmed: false,
    stats: {}, cpr: null, hold: 0, held: false, bt: 0, step: { t: "decide" }
  };
  profile.coins += 20; saveProfile(); $("hudcoins").textContent = `${profile.coins} coins`;
  snd.coin();
  decide();
}

function decide() {
  const lv = run.lv; run.phase = "decide"; showHud(false); clearKeys();
  screen(`<div class="dec">
    <div class="dec-top"><p class="where">${lv.place} &middot; +20 Discovery Coins</p><span class="coin-pill">Scene Assessment</span></div>
    <div class="breath"><i></i><span>Take a calm breath &mdash; choose with keys 1-3 or click</span></div>
    <h2>${lv.alert}</h2>
    <p class="small" style="margin:0 0 6px">What do you do first?</p>
    <button class="choice-btn"><span class="choice-num">1</span><span>Go to them and help</span></button>
    <button class="choice-btn"><span class="choice-num">2</span><span>Call 112 or 108 and stay back</span></button>
    <button class="choice-btn"><span class="choice-num">3</span><span>Walk on</span></button>
    <p id="dmsg"></p>
  </div>`, "black");
  const bs = document.querySelectorAll(".dec button");
  const why = [null, "Calling is vital, but they need immediate first aid right now. Call AND step in to help.", "Walking on could cost a life. You can make the difference."];
  const penAmt = hasGear("epipack") ? 6 : 10;
  bs.forEach((b, k) => b.onclick = () => {
    if (k === 0) {
      snd.ok(); screen(""); showHud(true);
      run.phase = "steps"; run.stats.reach = run.exploreT;
      run.stepsTaken.push({ label: "Stepped in to assess & help", ok: true, time: "0.0s" });
      const sp = fpSpot(lv.pos); P.x = sp[0]; P.y = sp[1]; P.h = lv.h || 0;
      setFP(true);
      $("ecg").hidden = false;
      $("crowd").innerHTML = (lv.crowd || []).map(t => `<span>"${t}"</span>`).join("");
      $("alert").textContent = lv.alert;
      $("calm").textContent = "Breathe steadily. Follow each step calmly.";
      showStep();
    } else {
      snd.bad(); b.disabled = true; run.wrong.push(why[k]); run.pen += penAmt;
      run.stepsTaken.push({ label: `Mistake: ${b.textContent}`, ok: false, time: "Assessment" });
      $("dmsg").textContent = `${why[k]} (-${penAmt} s)`;
    }
  });
}

onPress("digit", n => {
  if (!run || paused) return;
  if (run.phase === "decide" || (run.phase === "steps" && run.step.t === "choice")) {
    const b = document.querySelectorAll(".dec button")[n - 1];
    if (b && !b.disabled) b.click();
  }
});

function toast(msg, good) { const t = $("toast"); t.textContent = msg; t.className = good ? "good" : "bad"; toastT = 4; }
function wrong(why) {
  const penAmt = hasGear("epipack") ? 6 : 10;
  snd.bad(); run.wrong.push(why); run.pen += penAmt;
  run.stepsTaken.push({ label: `Mistake: ${why}`, ok: false, time: `${run.t.toFixed(1)}s` });
  toast(`${why} (-${penAmt} s)`, false);
}

function renderBTPips() {
  const el = $("btpips");
  if (!run || run.step.t !== "bt") { el.hidden = true; return; }
  el.hidden = false;
  const step10 = run.bt % 10; let html = "";
  for (let i = 0; i < 10; i++) html += `<span class="${i < step10 ? "done" : i === step10 ? "cur" : ""}">${i < 5 ? "B" : "T"}</span>`;
  el.innerHTML = html;
}

function showStep() {
  const s = run.lv.steps[run.si]; run.step = s; fx.kneel = false; holdBtnDown = false;
  $("bar").hidden = true; $("health").hidden = true; $("btpips").hidden = true; $("rhythm").hidden = true;
  $("cambox").className = ""; $("prompt").textContent = s.q || ""; $("goal").hidden = false;
  $("stepprog").textContent = `Step ${run.si + 1}/${run.lv.steps.length}`;
  if (!["choice", "aed", "fast", "breathe"].includes(s.t)) screen("");

  if (s.t === "choice") {
    $("goal").hidden = true; clearKeys();
    const opts = s.o.slice().sort(() => Math.random() - 0.5);
    const hintHtml = hasGear("oximeter") && s.hint ? `<div class="hint-box">Pulse Oximeter Tip: ${s.hint}</div>` : "";
    const penAmt = hasGear("epipack") ? 6 : 10;
    screen(`<div class="dec">
      <div class="dec-top"><p class="where">${run.lv.name} &middot; Step ${run.si + 1}/${run.lv.steps.length}</p><span id="dtimer"></span></div>
      <div class="breath"><i></i><span>Choose the safest action (keys 1-${opts.length} or click)</span></div>
      ${hintHtml}<h2>${s.q}</h2>
      ${opts.map((o, n) => `<button class="choice-btn"><span class="choice-num">${n + 1}</span><span>${o[0]}</span></button>`).join("")}
      <p id="dmsg"></p>
    </div>`, "dim");
    document.querySelectorAll(".dec button").forEach((btn, n) => btn.onclick = () => {
      const o = opts[n]; if (paused) return;
      if (!o[1]) {
        snd.bad(); run.wrong.push(o[2]); run.pen += penAmt; btn.disabled = true;
        run.stepsTaken.push({ label: `Wrong choice: ${o[0]}`, ok: false, time: `${run.t.toFixed(1)}s` });
        $("dmsg").textContent = `${o[2]} (-${penAmt} s)`;
      } else { snd.ok(); run.stepsTaken.push({ label: o[0], ok: true, time: `${run.t.toFixed(1)}s` }); advance(); }
    });
    $("keys").textContent = "";
  } else if (s.t === "aed") {
    $("goal").hidden = true; clearKeys();
    let p1 = false, p2 = false, analyzed = false;
    screen(`<div class="dec">
      <div class="dec-top"><p class="where">Interactive AED Unit &middot; ${run.lv.name}</p><span id="dtimer"></span></div>
      <h2>${s.q}</h2>
      <p class="small">Tap both electrode pads to place them cleanly on bare skin, then analyze and deliver shock.</p>
      <div class="aed-board">
        <div class="aed-pad" id="pad1"><b>Pad 1</b><br><span class="small">Upper-Right Chest (below collarbone)</span></div>
        <div class="aed-pad" id="pad2"><b>Pad 2</b><br><span class="small">Lower-Left Side (below armpit)</span></div>
      </div>
      <button id="aedgo" class="primary" disabled>1. Place Both Pads First</button>
      <p id="dmsg"></p>
    </div>`, "dim");
    const chk = () => { if (p1 && p2 && !analyzed) { $("aedgo").disabled = false; $("aedgo").textContent = "Analyze Heart Rhythm"; } };
    $("pad1").onclick = () => { p1 = true; $("pad1").classList.add("placed"); snd.ok(); chk(); };
    $("pad2").onclick = () => { p2 = true; $("pad2").classList.add("placed"); snd.ok(); chk(); };
    $("aedgo").onclick = () => {
      if (!analyzed) {
        analyzed = true; $("aedgo").disabled = true; $("aedgo").textContent = "Analyzing... Stand clear!";
        setTimeout(() => {
          if (!run || run.phase === "done") return;
          $("aedgo").disabled = false; $("aedgo").textContent = "SHOCK ADVISED — Press to Deliver Shock & Resume CPR";
          snd.call();
        }, 900);
      } else {
        snd.win(); run.stepsTaken.push({ label: "Placed AED pads & delivered shock safely", ok: true, time: `${run.t.toFixed(1)}s` });
        advance();
      }
    };
  } else if (s.t === "fast") {
    $("goal").hidden = true; clearKeys();
    let f = false, a = false, sp = false;
    screen(`<div class="dec">
      <div class="dec-top"><p class="where">Stroke Assessment &middot; F-A-S-T</p><span id="dtimer"></span></div>
      <h2>${s.q}</h2>
      <p class="small">Tap each check to inspect the passenger on BMTC Bus 500D:</p>
      <div class="fast-grid">
        <div class="fast-card" id="fc"><b>F &mdash; Face</b><p class="small" id="fres">Tap to inspect smile</p></div>
        <div class="fast-card" id="ac"><b>A &mdash; Arms</b><p class="small" id="ares">Tap to test arm raise</p></div>
        <div class="fast-card" id="sc"><b>S &mdash; Speech</b><p class="small" id="sres">Tap to listen</p></div>
      </div>
      <button id="fastdone" class="primary" disabled>Complete all 3 checks above</button>
    </div>`, "dim");
    const chk = () => { if (f && a && sp) { $("fastdone").disabled = false; $("fastdone").textContent = "T — Time to Call 108 Immediately!"; } };
    $("fc").onclick = () => { f = true; $("fc").classList.add("checked"); $("fres").textContent = "Left side drooping!"; snd.ok(); chk(); };
    $("ac").onclick = () => { a = true; $("ac").classList.add("checked"); $("ares").textContent = "Left arm drifts down!"; snd.ok(); chk(); };
    $("sc").onclick = () => { sp = true; $("sc").classList.add("checked"); $("sres").textContent = "Words slurred!"; snd.ok(); chk(); };
    $("fastdone").onclick = () => { snd.ok(); run.stepsTaken.push({ label: "Completed F-A-S-T Stroke inspection", ok: true, time: `${run.t.toFixed(1)}s` }); advance(); };
  } else if (s.t === "breathe") {
    $("goal").hidden = true; clearKeys();
    let count = 0, need = s.cycles || 2, holding = false, prog = 0;
    screen(`<div class="dec">
      <div class="dec-top"><p class="where">Guided Calm Breathing &middot; ${run.lv.name}</p><span id="dtimer"></span></div>
      <h2>${s.q}</h2>
      <div class="breath-wrap"><div class="breath-ring" id="bring">Hold &amp; Inhale</div></div>
      <p class="small" id="bcount" style="text-align:center">Calm breath ${count}/${need}</p>
      <button id="bhold" class="primary">Press &amp; Hold to Breathe In Together</button>
    </div>`, "dim");
    const ringEl = $("bring"), btn = $("bhold");
    const stepBreath = () => {
      if (!run || run.phase !== "steps" || run.step.t !== "breathe") return;
      if (holding) prog = Math.min(1, prog + 0.028); else prog = Math.max(0, prog - 0.025);
      ringEl.style.transform = `scale(${1 + prog * 0.45})`;
      ringEl.textContent = prog > 0.88 ? "Release slowly..." : holding ? "Inhale deeply..." : "Hold to Inhale";
      if (holding && prog >= 0.98) {
        holding = false; count++; prog = 0; snd.ok();
        $("bcount").textContent = `Calm breath ${count}/${need}`;
        if (count >= need) { run.stepsTaken.push({ label: "Guided calm paced breathing", ok: true, time: `${run.t.toFixed(1)}s` }); advance(); return; }
      }
      setTimeout(stepBreath, 40);
    };
    btn.onpointerdown = e => { e.preventDefault(); holding = true; };
    btn.onpointerup = btn.onpointerleave = () => { holding = false; };
    setTimeout(stepBreath, 40);
  } else if (s.t === "call") {
    $("keys").textContent = "Press C or click 'Call 112 / 108'. Press V to direct bystanders.";
  } else if (s.t === "use") {
    $("keys").textContent = "Walk to the right item, E to pick up, return and E to apply.";
  } else if (s.t === "hold") {
    $("keys").textContent = "Stay next to them and hold H (or hold the button below).";
    run.hold = 0;
  } else if (s.t === "bt") {
    $("keys").textContent = "Press B five times (back blows), then T five times (abdominal thrusts).";
    run.bt = 0; renderBTPips();
  } else if (s.t === "cpr") {
    run.cpr = { t: 0, ts: [], seen: G.count, started: false, health: 75, maxPause: 0, n: 0 };
    lastBeat = 0;
    const sp = fpSpot(run.lv.pos); P.x = sp[0]; P.y = sp[1]; P.h = run.lv.h || 0;
    face = Math.atan2(run.lv.pos[0] - P.x, run.lv.pos[1] - P.y);
    setFP(false);
    $("health").hidden = false; $("rhythm").hidden = false;
    if (hasGear("metronome")) { $("rzone").style.left = "59.4%"; $("rzone").style.width = "18.75%"; }
    else { $("rzone").style.left = "62.5%"; $("rzone").style.width = "12.5%"; }
    if (G.mode === "local") {
      $("cambox").className = "on";
      $("keys").textContent = "Kneel and compress on your cushion. Press X to use Spacebar instead.";
    } else $("keys").textContent = "Tap Space (or 'Chest compression' below) steadily to push onto their chest!";
  }
  refreshActionBar();
}

function advance() {
  run.si++;
  if (run.si >= run.lv.steps.length) return finish(true, run.lv.end);
  showStep();
}

/* ---------- Interactive Actions ---------- */
function doInteract() {
  if (!run || paused || run.phase === "decide" || run.phase === "done") return;
  if (run.phase === "explore") {
    const k = nearKit();
    if (k) {
      k.collected = true; profile.kits.push(`${loc.id}:${k.kit.label}`);
      profile.coins += 15; saveProfile(); $("hudcoins").textContent = `${profile.coins} coins`;
      snd.coin(); toast(`${k.kit.label}: +15 coins! Tip: ${k.kit.tip}`, true);
      refreshActionBar(); return;
    }
    const n = nearNpc();
    if (n) {
      if (!n.talked) { n.talked = true; profile.coins += 5; saveProfile(); $("hudcoins").textContent = `${profile.coins} coins`; snd.coin(); }
      else snd.ok();
      toast(n.text, true); refreshActionBar(); return;
    }
    const pr = nearProp();
    if (pr) {
      if (!pr.used) { pr.used = true; profile.coins += 5; saveProfile(); $("hudcoins").textContent = `${profile.coins} coins`; snd.coin(); }
      else snd.ok();
      if (pr.onUse) pr.onUse();
      toast(pr.msg + (pr.used ? " (+5 coins)" : ""), true); refreshActionBar(); return;
    }
    return;
  }
  if (["cpr", "choice", "aed", "fast", "breathe"].includes(run.step.t)) return;
  if (!carry) {
    const o = nearObj();
    if (o) { carry = o; snd.ok(); toast("Picked up: " + OBJ[o.id].label, true); refreshActionBar(); return; }
  }
  if (carry && run.phase === "steps" && nearVictim()) {
    const s = run.step, o = carry;
    if (s.t === "use" && s.ok.includes(o.id)) {
      snd.ok(); hideObj(o); carry = null;
      run.stepsTaken.push({ label: `Applied ${OBJ[o.id].label}`, ok: true, time: `${run.t.toFixed(1)}s` });
      advance();
    } else {
      wrong(OBJ[o.id].trap || "That is not what they need right now.");
      hideObj(o); carry = null;
    }
    refreshActionBar();
  }
}
function doDrop() { if (carry) { carry.x = P.x; carry.y = P.y; carry.h = P.h || 0; carry = null; refreshActionBar(); } }
function doCall() {
  if (run && !paused && run.phase === "steps" && run.step.t === "call") {
    snd.call(); run.stats.call = run.t;
    run.stepsTaken.push({ label: "Called 112 / 108 on speaker", ok: true, time: `${run.t.toFixed(1)}s` });
    toast(`112 / 108 Radio: Ambulance dispatched to ${run.lv.place}!`, true);
    advance();
  }
}
function doShout() {
  if (!run || paused || run.phase !== "steps") return;
  fx.shout = 1.5; snd.ok();
  if (run.lv.crowd && run.lv.crowd.length && !run.crowdCalmed) {
    run.crowdCalmed = true;
    directCrowd(activeCase());
    run.stepsTaken.push({ label: "Calmed & directed bystanders", ok: true, time: `${run.t.toFixed(1)}s` });
    $("crowd").innerHTML = `<span class="calmed">Bystander: "Got it — fetching the AED &amp; giving space!"</span>`;
    toast("You calmed the crowd and sent one person for the AED.", true);
  } else toast("You call out clearly: \"Keep space clear!\"", true);
  refreshActionBar();
}
function doBT(ch) {
  if (!run || paused || run.phase !== "steps" || run.step.t !== "bt") return;
  if (!nearVictim()) { toast("Move closer to the person first.", false); return; }
  const n = run.step.rounds * 10;
  if ((run.bt % 10 < 5 ? "B" : "T") === ch) {
    run.bt++; fx.pulse = 1; snd.ok(); renderBTPips();
    if (run.bt >= n) {
      run.stepsTaken.push({ label: `Completed ${run.step.rounds}x back blows & thrusts`, ok: true, time: `${run.t.toFixed(1)}s` });
      advance();
    }
  } else {
    wrong("Give 5 back blows first (B), then 5 abdominal thrusts (T).");
    run.bt = Math.floor(run.bt / 10) * 10; renderBTPips();
  }
}
function doCPRTap() { if (G.mode === "hosted" && run && !paused && run.phase === "steps" && run.step.t === "cpr") compression(); }
function skipWebcam() {
  if (run && run.step.t === "cpr" && G.mode === "local") {
    G.mode = "hosted"; $("cambox").className = "";
    $("keys").textContent = "Webcam skipped. Tap Space at 100 to 120 per minute.";
    toast("Switched to Space bar CPR.", true); refreshActionBar();
  }
}

function pause() {
  if (!run || run.phase === "done" || run.phase === "decide") return;
  if (run.step && ["choice", "aed", "fast", "breathe"].includes(run.step.t)) return;
  if (paused) { paused = false; screen(""); return; }
  paused = true; clearKeys();
  screen(`<div class="dec">
    <p class="where">${loc.n}</p>
    <div class="breath"><i></i><span>Paused &mdash; ${profile.username} &middot; ${profile.coins} Coins</span></div>
    <h2>Simulation Paused</h2>
    <button id="pres" class="primary">Resume (P / Esc)</button>
    <button id="pshop">Open Outfits &amp; Gear Shop</button>
    <button id="pmap">Back to Bengaluru Map</button>
  </div>`, "dim");
  $("pres").onclick = () => { paused = false; screen(""); };
  $("pshop").onclick = () => { paused = false; screen(""); mapScreen("shop"); };
  $("pmap").onclick = () => { paused = false; screen(""); mapScreen("map"); };
}

onPress("KeyE", doInteract);
onPress("KeyQ", doDrop);
onPress("KeyV", doShout);
onPress("KeyC", doCall);
onPress("KeyB", () => doBT("B"));
onPress("KeyT", () => doBT("T"));
onPress("Space", doCPRTap);
onPress("KeyX", skipWebcam);
onPress("KeyF", () => { if (run && !paused && run.phase !== "decide" && run.phase !== "done") { setFP(!fp); refreshActionBar(); } });
onPress("KeyP", pause);
onPress("Escape", pause);

/* ---------- Dynamic Action Bar ---------- */
function refreshActionBar() {
  if (!run) return;
  const s = run.step, near = nearObj(), nv = nearVictim(), kt = nearKit(), np = nearNpc(), pr = nearProp();
  const sig = `${run.phase}|${s.t}|${near ? near.id : ""}|${!!carry}|${nv}|${kt ? kt.kit.label : ""}|${!!np}|${pr ? pr.label : ""}|${G.mode}|${fp}|${muted}|${run.crowdCalmed}`;
  if (sig === lastBarSig) return;
  lastBarSig = sig;
  const btns = [];
  if (run.phase === "explore") {
    if (kt) btns.push(["kit", "E", `Inspect ${kt.kit.label} (+15 coins)`, true, doInteract]);
    if (np) btns.push(["npc", "E", "Talk to citizen", true, doInteract]);
    if (pr) btns.push(["prop", "E", pr.label, true, doInteract]);
  } else if (run.phase === "steps") {
    if (!carry && near) btns.push(["pick", "E", `Pick up ${OBJ[near.id].label}`, true, doInteract]);
    if (carry) {
      if (nv && s.t === "use") btns.push(["use", "E", `Use ${OBJ[carry.id].label}`, true, doInteract]);
      btns.push(["drop", "Q", "Drop item", false, doDrop]);
    }
    if (s.t === "call") btns.push(["call", "C", "Call 112 / 108", true, doCall]);
    if (s.t === "hold") btns.push(["hold", "H", "Hold steady", true, null]);
    if (s.t === "bt") {
      btns.push(["btB", "B", "Back blow", true, () => doBT("B")]);
      btns.push(["btT", "T", "Abdominal thrust", true, () => doBT("T")]);
    }
    if (s.t === "cpr" && G.mode === "hosted") btns.push(["cpr", "Space", "Chest compression", true, doCPRTap]);
    if (s.t === "cpr" && G.mode === "local") btns.push(["skipx", "X", "Use Spacebar", false, skipWebcam]);
    if (!run.crowdCalmed && run.lv.crowd && run.lv.crowd.length) btns.push(["shout", "V", "Direct crowd", false, doShout]);
  }
  if (run.phase !== "decide" && run.phase !== "done") {
    btns.push(["view", "F", fp ? "3rd person" : "1st person", false, () => { setFP(!fp); refreshActionBar(); }]);
    btns.push(["snd", "", muted ? "Sound: Off" : "Sound: On", false, () => { muted = !muted; refreshActionBar(); }]);
    btns.push(["pause", "P", "Pause", false, pause]);
    btns.push(["mapbtn", "", "Map", false, () => mapScreen("map")]);
  }
  const bar = $("actbar");
  bar.innerHTML = btns.map(([id, k, label, pri]) =>
    `<button type="button" class="actbtn${pri ? " pri" : ""}" data-act="${id}">${k ? `<kbd>${k}</kbd>` : ""}${label}</button>`
  ).join("");
  btns.forEach(([id, , , , fn]) => {
    const el = bar.querySelector(`[data-act="${id}"]`); if (!el) return;
    if (id === "hold") {
      el.onpointerdown = e => { e.preventDefault(); holdBtnDown = true; };
      el.onpointerup = el.onpointerleave = el.onpointercancel = () => { holdBtnDown = false; };
    } else if (fn) el.onclick = fn;
  });
}

function compression() {
  const c = run.cpr; if (!c || !c.started) return;
  if (c.ts.length) c.maxPause = Math.max(c.maxPause, c.t - c.ts[c.ts.length - 1]);
  else run.stats.firstComp = run.t;
  c.ts.push(c.t); c.n++; fx.pulse = 1;
}
function cprRate(c) {
  if (c.ts.length < 2 || c.t - c.ts[c.ts.length - 1] > 2.2) return 0;
  const r = c.ts.slice(-8), dt = r[r.length - 1] - r[0];
  return dt > 0.05 ? Math.round(60 * (r.length - 1) / dt) : 0;
}

/* ---------- Main Loop ---------- */
function update(dt) {
  if (paused) return;
  clock += dt; fx.pulse = Math.max(0, fx.pulse - dt * 5); fx.shout = Math.max(0, fx.shout - dt);
  if (toastT > 0 && (toastT -= dt) <= 0) $("toast").className = "";
  if (bannerT > 0 && (bannerT -= dt) <= 0 && $("areabanner")) $("areabanner").hidden = true;
  if (scareT > 0 && (scareT -= dt) <= 0 && $("jumpscare")) $("jumpscare").hidden = true;
  if (!run) return;

  $("dbg").textContent = G.mode === "local"
    ? `Intel OpenVINO · ${G.device} · ${G.lat != null ? G.lat + " ms" : "- ms"}`
    : "Hosted mode · Space bar CPR";

  const fh = P.h || 0;
  if ($("floorpill")) $("floorpill").textContent = fh >= 3.8 ? `Elevated Metro (+${fh.toFixed(1)}m)` : fh >= 2.5 ? `2nd Floor (+${fh.toFixed(1)}m)` : fh > 0.15 ? `Steps / Pier (+${fh.toFixed(1)}m)` : "Ground Level";

  if (run.phase === "done" || run.phase === "decide") return;
  const s = run.step, cprNow = run.phase === "steps" && s.t === "cpr";
  if (!cprNow && !(run.phase === "steps" && ["choice", "aed", "fast", "breathe"].includes(s.t))) movePlayer(dt);

  const near = nearObj(), kt = nearKit(), np = nearNpc(), pr = nearProp();
  run.hl = near ? [near.x, near.y] : (run.phase === "steps" && !carry && run.lv ? run.lv.pos : null);

  if (run.phase === "explore") {
    run.exploreT += dt;
    $("timer").textContent = "Free Explore"; $("timer").className = "";
    const unsolvedHere = sceneCases.filter(sc => !sc.solved).length;
    $("prompt").textContent = unsolvedHere
      ? `${unsolvedHere} person${unsolvedHere > 1 ? "s" : ""} here need${unsolvedHere === 1 ? "s" : ""} help — check streets, enter shops & hospitals, and board transit!`
      : "All emergencies here rescued! Return to the Bengaluru Map or explore freely.";
    $("near").textContent = kt ? `Press E: ${kt.kit.label} (+15 coins)` : np ? "Press E: Talk to citizen" : pr ? `Press E: ${pr.label}` : "";
    refreshActionBar();
    const found = sceneCases.find(sc => !sc.solved && dist(P, sc.lv.pos) < SPOT && sameLevel(sc.h));
    if (found) startCase(found);
    return;
  }

  drawECG(dt, cprNow && run.cpr ? cprRate(run.cpr) : 84, cprNow);

  $("near").textContent = carry
    ? `Holding: ${OBJ[carry.id].label} (E applies near patient, Q drops)`
    : near ? `Press E to pick up: ${OBJ[near.id].label}` : "";
  refreshActionBar();

  if (run.phase === "steps" && !["choice", "aed", "fast", "breathe", "call", "cpr"].includes(s.t) && !nearVictim()) {
    $("prompt").textContent = "Walk back close to the person to help them.";
  } else if (run.phase === "steps" && s.t !== "cpr") {
    $("prompt").textContent = s.q || "";
  }

  if (cprNow) {
    const c = run.cpr;
    if (!c.started) {
      if (G.mode === "local" && !G.visible) {
        $("prompt").textContent = "Get ready: kneel so webcam sees your shoulders. Timer paused.";
        pump(); return;
      }
      c.started = true; c.seen = G.count; lastBeat = 0;
    }
    c.t += dt;
    if (c.t - lastBeat >= 60 / 110) { lastBeat += 60 / 110; snd.tick(); }
    const rate = cprRate(c), pauseGap = c.ts.length ? c.t - c.ts[c.ts.length - 1] : c.t;
    const minR = hasGear("metronome") ? 95 : 100, maxR = hasGear("metronome") ? 125 : 120;
    const ideal = rate >= minR && rate <= maxR && pauseGap < 2.2;
    const active = (c.n > 0 && pauseGap < 2.2) || c.t < 2.5;
    const delta = ideal ? (hasGear("metronome") ? 10 : 8) : active ? 3.5 : -7;
    c.health = Math.max(0, Math.min(100, c.health + delta * dt));
    const tm = $("timer"); tm.textContent = `Ambulance in ${Math.max(0, Math.ceil(s.secs - c.t))} s`;
    tm.className = !active ? "red" : ideal ? "" : "amber";
    $("prompt").textContent = `CPR: ${c.n} compressions · ${rate || "--"} / min`;
    $("health").firstElementChild.style.width = c.health + "%";
    $("rneedle").style.left = `calc(${Math.min(98, Math.max(2, (rate / 160) * 100))}% - 3px)`;
    $("rlabel").textContent = !active ? "Keep pressing — don't stop!" : rate === 0 ? `Aim ${minR}-${maxR} / min (keep tapping!)`
      : rate < minR ? `${rate}/min — slightly faster` : rate > maxR ? `${rate}/min — steady, slightly slower` : `${rate}/min — great rhythm!`;
    if (c.health <= 0) return finish(false, "Compressions paused for too long.");
    if (c.t >= s.secs) {
      c.maxPause = Math.max(c.maxPause, pauseGap); run.stats.cpr = c;
      run.stepsTaken.push({ label: `${s.secs}s CPR (${c.n} compressions)`, ok: true, time: `${run.t.toFixed(1)}s` });
      snd.ok(); advance();
    }
  } else if (run.phase === "steps") {
    run.t += dt;
    const left = run.limit - run.t - run.pen, tm = $("timer"), dtEl = $("dtimer");
    const txt = Math.max(0, Math.ceil(left)) + " s", cls = left < 20 ? "red" : left < 45 ? "amber" : "";
    tm.textContent = txt; tm.className = cls;
    if (dtEl) { dtEl.textContent = txt; dtEl.className = cls; }
    if (left <= 0) return finish(false, "Time ran out. In an emergency, every minute counts.");
  }

  if (run.phase === "steps" && s.t === "hold") {
    const reqSecs = hasGear("traumakit") ? Math.max(4, Math.round(s.secs * 0.7)) : s.secs;
    const h = (held("KeyH") || holdBtnDown) && nearVictim(); fx.kneel = h;
    if (h) { run.hold += dt; run.held = true; fx.pulse = 0.5 + 0.5 * Math.sin(clock * 6); }
    else if (run.held) { run.held = false; if (run.hold > 0) { wrong(s.strict); run.hold = 0; } }
    $("bar").hidden = false; $("bar").firstElementChild.style.width = Math.min(100, run.hold / reqSecs * 100) + "%";
    if (run.hold >= reqSecs) {
      run.held = false; holdBtnDown = false; fx.kneel = false;
      run.stepsTaken.push({ label: `Maintained steady hold (${reqSecs}s)`, ok: true, time: `${run.t.toFixed(1)}s` });
      snd.ok(); advance();
    }
  }
  if (run.phase === "steps" && s.t === "bt") {
    $("prompt").textContent = `${s.q} ${run.bt % 10 < 5 ? "Back blows (B)" : "Abdominal thrusts (T)"}: ${run.bt % 5}/5`;
  }
}

/* ---------- Results & Process Recording ---------- */
function finish(ok, msg) {
  run.phase = "done"; run.saved = ok; paused = false; holdBtnDown = false; fx.kneel = false;
  setFP(false); clearKeys(); showHud(false);
  const sc = activeCase();
  if (sc) { sc.solved = ok; sc.objs.forEach(hideObj); }

  const st = run.stats, c = st.cpr || run.cpr, f = v => (v == null ? "-" : v.toFixed(1) + " s");
  let avg = "-", avgNum = 0;
  if (c && c.ts.length > 1) { avgNum = Math.round(60 * (c.ts.length - 1) / (c.ts[c.ts.length - 1] - c.ts[0])); avg = avgNum + " / min"; }

  let coinsEarned = ok ? 50 : 10;
  if (ok && run.wrong.length === 0) coinsEarned += 30;
  if (ok && avgNum >= 90 && avgNum <= 130) coinsEarned += 20;
  if (ok && hasGear("aedkey") && run.lv.id === "collapse") coinsEarned += 15;
  if (ok && hasGear("epipack")) coinsEarned += 25;

  const grade = !ok ? "C" : run.wrong.length === 0 ? "S" : run.wrong.length === 1 ? "A" : "B";
  if (ok) { doneSet.add(run.lv.id); snd.win(); } else snd.bad();
  profile.coins += coinsEarned;
  profile.log.push({
    id: run.lv.id, name: run.lv.name, location: loc.n,
    saved: ok, grade, coins: coinsEarned, reachSec: (st.reach || 0).toFixed(1),
    callSec: f(st.call), cprAvg: avg, maxPause: c && c.n ? f(c.maxPause) : "-",
    stepsTaken: run.stepsTaken.slice(), timestamp: new Date().toLocaleTimeString(),
  });
  saveProfile();

  const procHtml = run.stepsTaken.map(s => `<li class="${s.ok ? "" : "bad"}"><span>${s.ok ? "&#10003;" : "&#10007;"} ${s.label}</span><span class="small">${s.time}</span></li>`).join("");
  screen(`<div class="dec" style="width:min(820px,94vw)">
    <div class="dec-top"><p class="where">${loc.n} &middot; ${run.lv.place}</p><span class="coin-pill">+${coinsEarned} coins (Total: ${profile.coins})</span></div>
    <div class="debrief-head">
      <div>
        <h2 style="margin:0 0 4px">${ok ? "Patient Stabilized" : "Time Expired"}: ${run.lv.name}</h2>
        <p style="margin:0;font-size:13.5px">${msg}</p>
      </div>
      <div class="grade-badge ${ok ? "" : "fail"}">${grade}</div>
    </div>
    <div class="metrics-bar">
      <div class="metric-cell"><small>Discovered in</small><b>${f(st.reach)}</b></div>
      <div class="metric-cell"><small>Called 112/108</small><b>${f(st.call)}</b></div>
      <div class="metric-cell"><small>Avg CPR Rate</small><b>${avg}</b></div>
      <div class="metric-cell"><small>Max Pause</small><b>${c && c.n ? f(c.maxPause) : "-"}</b></div>
    </div>
    <div class="chip-row" style="margin-bottom:4px"><b style="font-size:13.5px">Recorded Rescue Process</b><span class="small">Rank: ${getRank()}</span></div>
    <ul class="proc-list">${procHtml}</ul>
    <div class="debrief-actions">
      <button id="keepexp" class="primary">Keep Exploring</button>
      <button id="toshop">Shop</button>
      <button id="tomap">Bengaluru Map</button>
      <button id="copyone">Copy Log</button>
    </div>
  </div>`, "dim");

  $("keepexp").onclick = () => startExplore([P.x, P.y], P.h || 0);
  $("toshop").onclick = () => mapScreen("shop");
  $("tomap").onclick = () => mapScreen("map");
  $("copyone").onclick = () => {
    const txt = `${run.lv.name} (${loc.n}) | Grade ${grade} | +${coinsEarned} coins\n` +
      run.stepsTaken.map(s => `  ${s.ok ? "[OK]" : "[!]"} ${s.label} (${s.time})`).join("\n");
    navigator.clipboard?.writeText(txt).then(() => toast("Rescue process copied!", true)).catch(() => {});
  };
}

/* ---------- Boot ---------- */
function loop(ts) { const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; update(dt); update3D(dt); requestAnimationFrame(loop); }
init3D(); menu(); requestAnimationFrame(loop);
