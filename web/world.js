"use strict";
// 3D Bengaluru Open World (three.js r149) — Cozy Diorama style (Animal Crossing / Petit Planet vibe), 120m x 80m locations, multi-floor stairs.
const W = 2400, H = 1600, K = 0.05;
const w3 = (x, y) => [(x - W / 2) * K, (y - H / 2) * K];

const COL = {
  water:0x60a5fa, cloth:0xf8fafc, turmeric:0xfbbf24, coffee:0x78492a, ice:0xbae6fd, toothpaste:0xf8fafc,
  juice:0xfb923c, insulin:0xc084fc, diet:0x94a3b8, spoon:0xcbd5e1, jacket:0x2dd4bf, pills:0xf59e0b, inhaler:0x38bdf8,
  knife:0xe2e8f0, rope:0xd6b88d, aspirin:0xf8fafc, epipen:0xf43f5e, antihistamine:0x7dd3fc, splint:0x38bdf8,
  oil:0xfcd34d, lifebuoy:0xf97316, saline:0x38bdf8, eyedrops:0xa5f3fc, soap:0x5eead4, chilli:0xef4444,
  icepack:0x7dd3fc, balm:0xf97316
};
const CROWD = [[-54,-32],[54,-36],[-64,22],[60,26],[0,54],[-22,-56]];

const LOCS = [
  {
    id: "mg_road", n: "MG Road Boulevard & 2F Mall", map: [470, 255], coords: [12.9756, 77.6066], img: "mg_road.jpg",
    pop: "Heritage MG Road avenue, plaza crosswalk & 2-Story Glass Shopping Mall.",
    risk: "2F food-court collapse, two-wheeler helmet accidents, plaza seizures.",
    prec: ["Explore Mall boutiques on Floor 1 & climb stairs to the 2F Food Court.", "Never pull off a rider's helmet unless airway is blocked."],
    hosp: "St. Martha's Hospital, Apollo Hospitals",
    theme: "mg_road", spawn: [420, 1180], bnd: [80, 140, 2320, 1460],
    kits: [
      { x: 1320, y: 920, h: 0, label: "Mall Ground AED Box", tip: "Step inside the glass Mall atrium to browse shops and climb to the 2nd-floor Food Court!" }
    ],
    npcs: [
      { x: 760, y: 1120, h: 0, text: "Guard: Walk through the glass Mall entrance and take the atrium stairs up to the 2F Food Court!" },
      { x: 460, y: 740, h: 0, text: "Commuter: Someone near the plaza is having a seizure, and a biker skidded on the crossing!" }
    ],
    cases: ["collapse", "helmet", "seizure"]
  },
  {
    id: "bus_hub", n: "BMTC Bus Hub & Skywalk", map: [315, 260], coords: [12.9767, 77.5713], img: "bus_hub.jpg",
    pop: "Leafy bus terminal bays, pedestrian skywalk stairs & walk-in BMTC Bus 500D.",
    risk: "Asthma flare-ups in queues, sudden strokes inside buses.",
    prec: ["Use F-A-S-T to spot stroke symptoms early.", "Walk up the bus steps into Bus 500D."],
    hosp: "St. Martha's Hospital, Victoria Hospital",
    theme: "bus_hub", spawn: [360, 1160], bnd: [80, 160, 2320, 1460],
    kits: [{ x: 980, y: 560, h: 0, label: "Terminal Triage Post", tip: "Climb the boarding steps into BMTC Bus 500D or explore the skywalk stairs!" }],
    npcs: [{ x: 1050, y: 660, h: 0, text: "Conductor: Please step up into BMTC Bus 500D — a passenger is slurring words!" }],
    cases: ["stroke", "asthma"]
  },
  {
    id: "indiranagar", n: "Indiranagar 2F Cafe & Bakery", map: [635, 275], coords: [12.9784, 77.6408], img: "indiranagar.jpg",
    pop: "Starlit 100ft Road lantern avenue, Ground Cafe, 2F Kitchen & Bakery Backroom.",
    risk: "2F kitchen scald burns, severe food allergies, LPG gas leaks.",
    prec: ["Climb the cafe stairs to the 2nd-floor kitchen.", "Never touch electric switches during a gas leak."],
    hosp: "Manipal Hospital (HAL Airport Rd), St. John's Hospital",
    theme: "indiranagar", spawn: [1200, 1280], bnd: [80, 180, 2320, 1460],
    kits: [{ x: 1220, y: 740, h: 0, label: "Cafe Safety Station", tip: "Check Ground Dining, climb stairs to the 2F Kitchen, and inspect the Bakery Backroom!" }],
    npcs: [{ x: 960, y: 860, h: 0, text: "Waiter: Diner needs help inside, someone burned themselves upstairs, and smell that gas!" }],
    cases: ["burn", "anaphylaxis", "gasleak"]
  },
  {
    id: "whitefield", n: "Whitefield IT & 2F Lab", map: [795, 225], coords: [12.9850, 77.7365], img: "whitefield.jpg",
    pop: "Garden IT campus, workshop yard, Floor 1 Bay & 2F Testing Lab.",
    risk: "Deep tool cuts, 2F chemical eye splashes, fractures.",
    prec: ["Immobilize fractures as found.", "Climb steel stairs to the 2F Testing Lab."],
    hosp: "Manipal Hospitals (Whitefield), Vydehi Hospital",
    theme: "whitefield", spawn: [1200, 1280], bnd: [80, 180, 2320, 1460],
    kits: [{ x: 1200, y: 740, h: 0, label: "Site Eyewash & Trauma Box", tip: "Step into the Workshop on Floor 1 and climb the steel stairs to the 2F Lab!" }],
    npcs: [{ x: 940, y: 920, h: 0, text: "Supervisor: Worker fell outside, bleeding in the workshop, and chemical splash upstairs!" }],
    cases: ["bleeding", "fracture", "chemical"]
  },
  {
    id: "jayanagar", n: "Jayanagar 4th Block", map: [435, 395], coords: [12.9299, 77.5838], img: "jayanagar.jpg",
    pop: "Tree-shaded cobblestone square, cozy Chai Tapri & walk-in Neighbourhood Clinic.",
    risk: "Choking on hot snacks, diabetic low blood sugar.",
    prec: ["Learn 5 back blows + 5 abdominal thrusts.", "Check swallowing before giving juice."],
    hosp: "Apollo Hospitals (Jayanagar), Sagar Hospitals",
    theme: "jayanagar", spawn: [380, 1220], bnd: [80, 180, 2320, 1460],
    kits: [{ x: 1180, y: 740, h: 0, label: "Neighbourhood First-Aid", tip: "Check the open courtyard in front of the Chai Stall and walk inside Jayanagar Clinic!" }],
    npcs: [{ x: 960, y: 960, h: 0, text: "Vendor: Customer choking on the plaza in front of my stall, and someone inside the Clinic looks faint!" }],
    cases: ["choking", "sugar"]
  },
  {
    id: "market", n: "Commercial Street Bazaar", map: [535, 200], coords: [12.9822, 77.6083], img: "market.jpg",
    pop: "Pastel awning shopping bazaar, flower carts & walk-in side alley clinic.",
    risk: "Heat nosebleeds, stray dog bites (rabies prevention).",
    prec: ["Wash animal bites with soap & water for 15 mins.", "Lean forward for nosebleeds."],
    hosp: "Bowring & Lady Curzon Hospital",
    theme: "market", spawn: [340, 900], bnd: [80, 180, 2320, 1460],
    kits: [{ x: 1320, y: 700, h: 0, label: "Bazaar Help Post", tip: "Check the central bazaar AND the side alley clinic!" }],
    npcs: [{ x: 780, y: 880, h: 0, text: "Shopkeeper: Shopper has a nosebleed here, and someone was bitten in the side alley!" }],
    cases: ["nosebleed", "dogbite"]
  },
  {
    id: "cubbon", n: "Cubbon Park & Library Steps", map: [415, 255], coords: [12.9764, 77.5929], img: "cubbon.jpg",
    pop: "State Central Library steps, flower-lined trail, sunlit lawn & bamboo grove.",
    risk: "Ankle sprains on library stairs, fainting, heat stroke, snake bites.",
    prec: ["Use R.I.C.E. for sprains.", "Keep snake bite victims completely still."],
    hosp: "St. Martha's Hospital, Victoria Hospital",
    theme: "cubbon", spawn: [320, 980], bnd: [80, 200, 2320, 1460],
    kits: [{ x: 880, y: 580, h: 0, label: "Library First-Aid Cabinet", tip: "Check the library steps, trail, lawn, and bamboo grove!" }],
    npcs: [{ x: 520, y: 740, h: 0, text: "Ranger: Four park visitors need help across the steps, trail, lawn, and bamboo!" }],
    cases: ["fainting", "sprain", "heat", "snakebite"]
  },
  {
    id: "ulsoor", n: "Ulsoor Lake Promenade", map: [585, 215], coords: [12.9817, 77.6197], img: "ulsoor.jpg",
    pop: "Moonlit lakefront shore, fireflies, lantern boardwalk & raised wooden pier.",
    risk: "Slipping off the pier, drowning hazards.",
    prec: ["Reach or throw a lifebuoy — never dive blindly.", "Start CPR immediately on shore if unresponsive."],
    hosp: "Command Hospital, Manipal Hospital",
    theme: "ulsoor", spawn: [360, 1140], bnd: [80, 620, 2320, 1420],
    kits: [{ x: 660, y: 1080, h: 0, label: "Boathouse Rescue Post", tip: "Walk onto the raised wooden pier, grab the lifebuoy, and rescue safely." }],
    npcs: [{ x: 820, y: 1100, h: 0, text: "Walker: Quick! Someone fell off the wooden pier into the lake edge!" }],
    cases: ["drowning"]
  },
  {
    id: "victoria", n: "Victoria Hospital (2F Haunted Ward)", map: [345, 325], coords: [12.9635, 77.5736], img: "victoria.jpg",
    pop: "Starlit heritage garden clock tower, 108 ambulance & 2-story haunted ward.",
    risk: "Spooky ghost jumpscares, panic attacks & chest discomfort.",
    prec: ["Climb the creaky grand staircase to the 2F Haunted Ward.", "Never dismiss chest tightness as 'just panic'."],
    hosp: "Victoria Hospital Emergency Ward (on site)",
    theme: "victoria", spawn: [380, 1180], bnd: [80, 180, 2320, 1460],
    kits: [{ x: 1140, y: 740, h: 0, label: "Night Triage Torch & Kit", tip: "Enter the old wing and climb the staircase to Floor 2... watch out for ghosts!" }],
    npcs: [{ x: 920, y: 980, h: 0, text: "Night Guard: Weird lights on Floor 2... and someone up the stairs is panicking!" }],
    cases: ["panic"]
  },
  {
    id: "monsoon", n: "Monsoon Flooded Underpass", map: [555, 355], coords: [12.9482, 77.6431], img: "monsoon.jpg",
    pop: "Starry rainy evening underpass, glowing garden lanterns & fallen power pole.",
    risk: "Live sparking power cables in floodwater.",
    prec: ["Never step into electrified puddles.", "Cut power before touching the victim."],
    hosp: "St. John's Medical College Hospital, Apollo Hospitals",
    theme: "monsoon", spawn: [340, 980], bnd: [80, 320, 2320, 1400],
    kits: [{ x: 640, y: 600, h: 0, label: "BESCOM Isolation Box", tip: "Keep clear of the puddle and call 112/BESCOM to switch off power first." }],
    npcs: [{ x: 760, y: 900, h: 0, text: "Commuter: Watch out! A live wire fell into the floodwater ahead!" }],
    cases: ["electric"]
  },
  {
    id: "metro", n: "Namma Metro Purple Line", map: [535, 255], coords: [12.9752, 77.6110], img: "metro.jpg",
    pop: "Ticket gate concourse, elevated station platform & walk-in 3-car Namma Metro train.",
    risk: "Sudden heart attack inside the train coach.",
    prec: ["Scan through the AFC ticket gates and climb stairs onto the Metro platform.", "Board the parked train through the open sliding doors."],
    hosp: "St. Martha's Hospital, Command Hospital",
    theme: "metro", spawn: [380, 1180], bnd: [80, 140, 2320, 1460],
    kits: [{ x: 1260, y: 940, h: 2.4, label: "Platform First-Aid Locker", tip: "Step through the open train doors right onto the parked Metro Coach!" }],
    npcs: [{ x: 1460, y: 920, h: 2.4, text: "Station Controller: Hurry onto the parked Metro train — a passenger inside Coach 2 is clutching his chest!" }],
    cases: ["heartattack"]
  }
];

/* ---------- Runtime 3D State ---------- */
let scene, camera, renderer, hemi, sunLight, rimLight, pl, beam, ring, skyMesh, moonMesh, fireflies;
let envGroup, fxGroup;
let area = null;
let sceneCases = [], sceneKits = [], sceneNpcs = [], sceneProps = [], roamers = [];
let sceneWalls = [], sceneRooms = [], scenePlatforms = [], sceneStairs = [], currentRoomName = "";
let movingVehicles = [], animProps = [], ghosts = [], scareCooldown = 5;
let fp = false, fpYaw = 0, fpPitch = -0.35, BND = [80, 140, 2320, 1460], hands = [];
let moving = false, sprinting = false, face = 0, walkT = 0;
const cam3 = { yaw: 0, pitch: 0.28, dist: 8.6 };
const camSmooth = { x: 0, y: 2, z: 0, lx: 0, ly: 1, lz: 0, ready: false };

// Smooth clay/cozy-game PBR helper (no jagged flat low-poly triangles)
const pbr = (c, r = 0.78, m = 0.04, extra = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, extra));
const box = (w, h, d, c, r = 0.78, m = 0.04) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pbr(c, r, m));
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};
const put = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const blocked = (x, y) => sceneWalls.some(([a, b, c, d, wh0, wh1]) => {
  if (wh0 !== undefined && (P.h >= wh1 - 0.3 || P.h + 1.5 <= wh0)) return false;
  return x > a - 12 && x < a + c + 12 && y > b - 12 && y < b + d + 12;
});

/* ---------- Cozy Storybook Skies, Meadow Grass, Cobblestone & Crescent Moon ---------- */
function makeTex(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  fn(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  return t;
}
function cozySkyTex(mode = "day") {
  return makeTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (mode === "night" || mode === "spooky") {
      gr.addColorStop(0, "#081233");
      gr.addColorStop(0.38, "#162d66");
      gr.addColorStop(0.65, mode === "spooky" ? "#312459" : "#274d8f");
      gr.addColorStop(1, "#1b3668");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 150; i++) {
        g.fillStyle = `rgba(255,250,220,${0.35 + Math.random() * 0.65})`;
        const sz = (i % 7 === 0) ? 2.6 : 1.5;
        g.fillRect(Math.random() * w, Math.random() * h * 0.48, sz, sz);
      }
      // Subtle shooting star streak in the night sky
      g.strokeStyle = "rgba(186,230,253,0.85)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(46, 86); g.lineTo(108, 122); g.stroke();
    } else {
      gr.addColorStop(0, "#1c7ad6");
      gr.addColorStop(0.42, "#5cb8f5");
      gr.addColorStop(0.72, "#a5e1fa");
      gr.addColorStop(1, "#dff5ff");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      // Soft sparkling stars & cotton clouds in the upper sky
      for (let i = 0; i < 40; i++) {
        g.fillStyle = "rgba(255,255,255,0.45)";
        g.fillRect(Math.random() * w, Math.random() * h * 0.35, 1.6, 1.6);
      }
      g.fillStyle = "rgba(255,255,255,0.28)";
      for (const [cx, cy, r] of [[60, 175, 22], [82, 168, 28], [108, 177, 20], [185, 150, 25], [210, 144, 30], [234, 154, 19]]) {
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      }
    }
  });
}
function crescentMoonTex() {
  return makeTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(255, 248, 214, 0.20)";
    g.beginPath(); g.arc(64, 64, 52, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff9db";
    g.beginPath(); g.arc(64, 64, 36, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(78, 56, 30, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
  });
}
function grassTex(night = false) {
  return makeTex(256, 256, (g, w, h) => {
    g.fillStyle = night ? "#1b4d3e" : "#2f7c2c"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) {
      const x = (i * 53) % w, y = (i * 97) % h;
      g.fillStyle = night
        ? (i % 3 ? "rgba(38,100,82,0.55)" : "rgba(14,48,40,0.45)")
        : (i % 3 ? "rgba(62,148,54,0.55)" : "rgba(32,90,32,0.45)");
      g.fillRect(x, y, 2, 6 + (i % 5));
    }
    g.fillStyle = night ? "rgba(134,239,172,0.22)" : "rgba(254,240,138,0.28)";
    for (let i = 0; i < 18; i++) g.fillRect((i * 79) % w, (i * 113) % h, 2, 2);
  }, 46, 32);
}
function cobbleTex(col = "#cfa785", lineCol = "rgba(110,75,54,0.28)") {
  return makeTex(256, 256, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.strokeStyle = lineCol; g.lineWidth = 3;
    const rowH = 32, colW = 48;
    for (let r = 0; r < h / rowH; r++) {
      const off = (r % 2) * (colW / 2);
      for (let c = -1; c <= w / colW; c++) {
        g.fillStyle = (c + r) % 3 === 0 ? "rgba(255,255,255,0.08)" : "rgba(120,80,50,0.06)";
        g.fillRect(c * colW + off + 3, r * rowH + 3, colW - 6, rowH - 6);
        g.strokeRect(c * colW + off, r * rowH, colW, rowH);
      }
    }
  }, 20, 12);
}
function roadTex(wet = false) {
  return makeTex(256, 256, (g, w, h) => {
    g.fillStyle = wet ? "#3a4559" : "#555d6e"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e2cfb3"; g.fillRect(0, 4, w, 6); g.fillRect(0, h - 10, w, 6);
    g.fillStyle = "rgba(255, 245, 210, 0.85)";
    for (let x = 10; x < w; x += 64) g.fillRect(x, h / 2 - 3, 34, 6);
  }, 22, 1);
}
function paverTex(col = "#d8b896", tile = 32) {
  return makeTex(128, 128, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(92,68,50,0.22)"; g.lineWidth = 2;
    for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) g.strokeRect(x + (y % (tile * 2) ? tile / 2 : 0), y, tile, tile);
  }, 18, 12);
}
function glassTex(night = false) {
  return makeTex(128, 128, (g, w, h) => {
    g.fillStyle = night ? "#3e4663" : "#d8c7b2"; g.fillRect(0, 0, w, h);
    for (let y = 8; y < h - 8; y += 22) for (let x = 8; x < w - 8; x += 20) {
      g.fillStyle = night ? "rgba(255,220,140,0.82)" : ((x + y) % 40 === 0 ? "rgba(186,230,253,0.85)" : "rgba(254,240,199,0.72)");
      g.fillRect(x, y, 13, 15);
    }
  }, 1, 2);
}
function signTex(bg, fg, title, sub = "") {
  return makeTex(512, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#fde68a"; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 36px 'Segoe UI', sans-serif"; g.fillText(title, w / 2, sub ? 44 : 64);
    if (sub) { g.font = "600 22px 'Segoe UI', sans-serif"; g.fillText(sub, w / 2, 90); }
  });
}

// Soft rolling green/moonlit cozy hills around the horizon (Animal Crossing island feel)
function buildCozyHills(night = false) {
  const hillMat = pbr(night ? 0x204d46 : 0x4b9944, 0.88);
  const backMat = pbr(night ? 0x193d40 : 0x3f8442, 0.90);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const dist = 86 + (i % 3) * 8;
    const h = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 4) * 3, 14, 10), i % 2 ? hillMat : backMat);
    h.scale.set(1.5, 0.48 + (i % 3) * 0.14, 1.2);
    h.position.set(Math.cos(a) * dist * 1.15, -1.5, Math.sin(a) * dist * 0.9);
    envGroup.add(h);
  }
}

/* ---------- Stylized Chibi Cozy-Game Character (Animal Crossing / Petit Planet style) ---------- */
const SKIN = [0xf8d7be, 0xebb992, 0xd19468, 0xa87049];
const HAIR = [0x3d281f, 0x5d3b2b, 0x8a52a8, 0xe87c3e, 0x26232b];
const BLUSH = 0xf48fb1;
let pSeed = 0;

function person(opts = {}) {
  const k = pSeed++;
  const g = new THREE.Group();
  const skin = opts.skin || SKIN[k % 4];
  const hair = opts.hair || HAIR[(k * 3 + 1) % HAIR.length];
  const shirt = opts.shirt || 0x3b82c4;
  const pants = opts.pants || [0x33475b, 0x463d5c, 0x3a4a3f][k % 3];
  const sm = (c, r = 0.72) => pbr(c, r, 0.03);

  // Compact cozy legs + rounded boots
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), sm(pants));
  pelvis.scale.set(1.05, 0.65, 0.85); pelvis.position.y = 0.60; pelvis.castShadow = true; g.add(pelvis);
  g.pelvis = pelvis;

  // Rounded jacket/tunic body
  g.body = new THREE.Group(); g.body.position.y = 0.64; g.add(g.body);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.215, 0.42, 14), sm(shirt));
  torso.scale.set(1.05, 1, 0.84); torso.position.y = 0.21; torso.castShadow = true; g.body.add(torso);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.026, 8, 16), sm(opts.coat ? 0xffffff : 0xfef3c7));
  collar.rotation.x = Math.PI / 2; collar.position.y = 0.40; g.body.add(collar);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.10, 10), sm(skin, 0.68));
  neck.position.y = 0.44; g.body.add(neck);

  if (opts.vest) {
    g.body.add(put(box(0.41, 0.34, 0.34, opts.accent || 0xfbbf24, 0.6), 0, 0.23, 0));
    g.body.add(put(box(0.42, 0.055, 0.35, 0xf8fafc, 0.4), 0, 0.18, 0));
  }
  if (opts.coat) {
    const coatM = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.48, 14), sm(0xffffff));
    coatM.scale.set(1.05, 1, 0.86); coatM.position.y = 0.19; coatM.castShadow = true; g.body.add(coatM);
    g.body.add(put(box(0.09, 0.05, 0.02, 0xef4444, 0.5), 0.11, 0.31, 0.19));
  }
  if (opts.steth) {
    const st = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 14, Math.PI * 1.15), sm(0x28303b, 0.35));
    st.rotation.set(0.55, 0, Math.PI * 0.92); st.position.set(0, 0.36, 0.07); g.body.add(st);
  }
  if (opts.accent && !opts.vest && !opts.coat) {
    g.body.add(put(box(0.39, 0.06, 0.32, opts.accent), 0, 0.26, 0));
  }
  // Cute satchel/backpack for player character (matching reference #1!)
  if (opts.id) {
    const pack = put(box(0.24, 0.25, 0.13, 0x38bdf8, 0.65), 0, 0.24, -0.19);
    g.body.add(pack, put(box(0.245, 0.05, 0.135, 0xfef3c7, 0.5), 0, 0.31, -0.19));
  }

  // Stylized Cozy Oversized Head + Big Eyes + Blush + Sculpted Volumetric Hair
  g.head = new THREE.Group(); g.head.position.y = 0.68; g.body.add(g.head);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.265, 16, 12), sm(skin, 0.68));
  cranium.scale.set(1.04, 0.95, 0.98); cranium.castShadow = true; g.head.add(cranium);

  // Cute button nose & gentle smile
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), sm(skin, 0.65));
  nose.position.set(0, -0.03, 0.258); g.head.add(nose);
  const mouth = put(box(0.052, 0.014, 0.016, 0xa85548, 0.7), 0, -0.105, 0.236);
  g.head.add(mouth);

  for (const s of [-1, 1]) {
    // Round ears
    g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), sm(skin, 0.68)), s * 0.26, -0.02, 0));
    // Rosy cheek blush
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), sm(BLUSH, 0.85));
    bl.scale.set(1.2, 0.72, 0.4); bl.position.set(s * 0.14, -0.065, 0.205); g.head.add(bl);
    // Big glossy anime/cozy eyes with crisp catchlight
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.040, 10, 8), sm(0x1f1714, 0.15));
    eye.scale.set(0.85, 1.2, 0.5); eye.position.set(s * 0.088, 0.015, 0.236); g.head.add(eye);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    gl.position.set(s * 0.076, 0.035, 0.258); g.head.add(gl);
    // Soft brow
    g.head.add(put(box(0.056, 0.014, 0.016, hair), s * 0.088, 0.082, 0.238));
  }

  // Lush sculpted volumetric hair (5 cozy styles: pageboy bob, top-bun, side bangs, twin puffs, short crop)
  const hMat = sm(hair, 0.78);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), hMat);
  cap.scale.set(1.06, 0.98, 1.04); cap.position.set(0, 0.02, -0.015); g.head.add(cap);
  const style = k % 5;
  if (style === 0) {
    // Cozy shoulder-bob hair (like reference Image 1)
    for (const s of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), hMat);
      side.scale.set(0.85, 1.65, 1.0); side.position.set(s * 0.21, -0.08, -0.04); g.head.add(side);
    }
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), hMat);
    back.scale.set(1.08, 1.25, 0.85); back.position.set(0, -0.07, -0.14); g.head.add(back);
  } else if (style === 1) {
    // Top bun with soft swept bangs (like reference Image 2)
    g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), hMat), 0, 0.31, -0.05));
    g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), hMat), -0.10, 0.17, 0.20));
    g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), hMat), 0.10, 0.17, 0.20));
  } else if (style === 2) {
    // Soft messy bangs (like reference Image 3)
    for (const bx of [-0.12, 0, 0.12]) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), hMat);
      tuft.scale.set(0.9, 1.25, 0.8); tuft.position.set(bx, 0.15, 0.21); g.head.add(tuft);
    }
  } else if (style === 3) {
    // Twin fluffy puffs (like reference Image 4)
    for (const s of [-1, 1]) {
      g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), hMat), s * 0.25, 0.18, -0.04));
      g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), sm(0xf472b6)), s * 0.20, 0.20, 0.04));
    }
  } else {
    // Clean short crop with front wave
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), hMat);
    back.position.set(0, 0.02, -0.09); g.head.add(back);
    g.head.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), hMat), -0.05, 0.18, 0.20));
  }

  // Soft cozy arms + rounded mitten hands
  const armCol = opts.coat ? 0xffffff : shirt;
  g.arms = [-0.23, 0.23].map(x => {
    const sh = new THREE.Group(); sh.position.set(x, 0.35, 0);
    sh.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), sm(armCol)), 0, 0, 0));
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.20, 10), sm(armCol));
    upper.position.y = -0.10; upper.castShadow = true; sh.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.20; sh.add(elbow);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.042, 0.19, 10), sm(skin, 0.68));
    fore.position.y = -0.095; fore.castShadow = true; elbow.add(fore);
    elbow.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), sm(skin, 0.68)), 0, -0.20, 0));
    sh.elbow = elbow; g.body.add(sh); return sh;
  });

  // Compact sturdy cozy legs + rounded boots
  g.legs = [-0.095, 0.095].map(x => {
    const hip = new THREE.Group(); hip.position.set(x, 0.58, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.068, 0.26, 10), sm(pants));
    thigh.position.y = -0.13; thigh.castShadow = true; hip.add(thigh);
    const knee = new THREE.Group(); knee.position.y = -0.26; hip.add(knee);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.054, 0.24, 10), sm(pants));
    calf.position.y = -0.12; calf.castShadow = true; knee.add(calf);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), sm(0x4b3426, 0.65));
    boot.scale.set(0.95, 0.65, 1.45); boot.position.set(0, -0.27, 0.04); boot.castShadow = true; knee.add(boot);
    hip.knee = knee; g.add(hip); return hip;
  });
  return g;
}

function animateWalk(g, walkPhase, speedFactor = 1, climbing = false) {
  const sw = Math.sin(walkPhase) * 0.72 * speedFactor;
  const kneeLift = climbing ? 0.55 : 0;
  g.legs[0].rotation.x = sw - kneeLift * Math.max(0, Math.sin(walkPhase));
  g.legs[1].rotation.x = -sw - kneeLift * Math.max(0, -Math.sin(walkPhase));
  g.legs[0].knee.rotation.x = Math.max(0.08, -sw * 0.85 + kneeLift * 0.65);
  g.legs[1].knee.rotation.x = Math.max(0.08, sw * 0.85 + kneeLift * 0.65);
  g.arms[0].rotation.x = -sw * 0.8; g.arms[1].rotation.x = sw * 0.8;
  g.arms[0].elbow.rotation.x = -0.28 - Math.max(0, sw) * 0.3;
  g.arms[1].elbow.rotation.x = -0.28 - Math.max(0, -sw) * 0.3;
  g.body.rotation.x = speedFactor > 1.1 ? 0.14 : (climbing ? 0.10 : 0.04);
  g.body.rotation.y = Math.sin(walkPhase) * 0.07;
  g.pelvis.rotation.y = -Math.sin(walkPhase) * 0.05;
  g.body.position.y = 0.64 + Math.abs(Math.sin(walkPhase)) * 0.04;
}

function makeGhost() {
  const g = new THREE.Group();
  const gm = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.58 });
  g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), gm), 0, 1.45, 0));
  const robe = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.25, 12, 1, true), gm);
  robe.position.y = 0.85; g.add(robe);
  for (const s of [-1, 1]) {
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0x0f172a })), s * 0.09, 1.48, 0.24));
  }
  return g;
}

/* ---------- Walkable Stairs, Elevated Floors & Multi-Story Rooms ---------- */
function addStaircase(x1, y1, x2, y2, h0, h1, axis, dir, stepCol = 0xc99c6b, railCol = 0x8b5a2b) {
  sceneStairs.push({ x1, y1, x2, y2, h0, h1, axis, dir });
  const steps = Math.max(5, Math.round(Math.abs(h1 - h0) * 4.5));
  const span = (axis === "x" ? (x2 - x1) : (y2 - y1)) * K;
  const width = (axis === "x" ? (y2 - y1) : (x2 - x1)) * K;
  const [cx, cz] = w3((x1 + x2) / 2, (y1 + y2) / 2);
  for (let i = 0; i < steps; i++) {
    const f = (i + 0.5) / steps;
    const sh = h0 + (h1 - h0) * ((i + 1) / steps);
    const off = (f - 0.5) * span * dir;
    const sw = axis === "x" ? span / steps : width;
    const sd = axis === "x" ? width : span / steps;
    const m = box(sw, Math.max(0.16, sh), sd, i % 2 ? stepCol : stepCol - 0x0e0c0a, 0.78);
    m.position.set(cx + (axis === "x" ? off : 0), sh / 2, cz + (axis === "y" ? off : 0));
    envGroup.add(m);
  }
  const ang = Math.atan2(h1 - h0, span), len = Math.hypot(span, h1 - h0);
  for (const side of [-1, 1]) {
    const rail = box(axis === "x" ? len : 0.08, 0.08, axis === "x" ? 0.08 : len, railCol, 0.6);
    rail.position.set(cx + (axis === "y" ? side * (width / 2 - 0.06) : 0), (h0 + h1) / 2 + 0.85, cz + (axis === "x" ? side * (width / 2 - 0.06) : 0));
    if (axis === "x") rail.rotation.z = ang * dir; else rail.rotation.x = -ang * dir;
    envGroup.add(rail);
  }
}

function addPlatform(name, x1, y1, x2, y2, h, floorCol = "#d9bc98", wallSpecs = []) {
  scenePlatforms.push({ name, x1, y1, x2, y2, h });
  const [cx, cz] = w3((x1 + x2) / 2, (y1 + y2) / 2);
  const rw = (x2 - x1) * K, rd = (y2 - y1) * K;
  envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, rd), new THREE.MeshStandardMaterial({ map: paverTex(floorCol), roughness: 0.72 })), cx, h - 0.09, cz));
  for (const side of wallSpecs) {
    const isH = side === "top" || side === "bottom";
    const rail = new THREE.Mesh(new THREE.BoxGeometry(isH ? rw : 0.09, 0.92, isH ? 0.09 : rd), new THREE.MeshStandardMaterial({ color: 0xa7f3d0, transparent: true, opacity: 0.42, roughness: 0.25 }));
    rail.position.set(cx + (side === "left" ? -rw / 2 : side === "right" ? rw / 2 : 0), h + 0.46, cz + (side === "top" ? -rd / 2 : side === "bottom" ? rd / 2 : 0));
    envGroup.add(rail);
  }
}

function addRoom(name, x1, y1, x2, y2, wallH, wallCol, roofCol, floorCol, doorsSpec = [], baseH = 0, glass = false) {
  const [cx, cz] = w3((x1 + x2) / 2, (y1 + y2) / 2);
  const rw = (x2 - x1) * K, rd = (y2 - y1) * K;
  if (baseH === 0) envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(rw, 0.14, rd), new THREE.MeshStandardMaterial({ map: paverTex(floorCol), roughness: 0.75 })), cx, 0.03, cz));
  const glassMat = glass ? new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.25, roughness: 0.15, metalness: 0.2 }) : null;
  const addSeg = (ax, ay, aw, ah) => {
    if (aw <= 4 || ah <= 4) return;
    sceneWalls.push([ax, ay, aw, ah, baseH, baseH + wallH]);
    const [wx, wz] = w3(ax + aw / 2, ay + ah / 2);
    if (glass && (aw > 40 || ah > 40)) {
      // Storefront/clinic clear window wall: lower sill + top beam + clear glass pane!
      envGroup.add(put(box(aw * K, 0.85, ah * K, wallCol, 0.72), wx, baseH + 0.425, wz));
      envGroup.add(put(box(aw * K, 0.45, ah * K, wallCol, 0.72), wx, baseH + wallH - 0.225, wz));
      const pane = new THREE.Mesh(new THREE.BoxGeometry(aw * K, wallH - 1.3, ah * K), glassMat);
      pane.position.set(wx, baseH + 0.85 + (wallH - 1.3) / 2, wz); envGroup.add(pane);
    } else {
      envGroup.add(put(box(aw * K, wallH, ah * K, wallCol, 0.72), wx, baseH + wallH / 2, wz));
    }
  };
  const makeSide = (side, start, end, fixed, isHoriz) => {
    const gaps = doorsSpec.filter(d => d.side === side).sort((a, b) => a.from - b.from);
    let cur = start;
    for (const gp of gaps) {
      if (gp.from > cur) isHoriz ? addSeg(cur, fixed, gp.from - cur, 10) : addSeg(fixed, cur, 10, gp.from - cur);
      cur = Math.max(cur, gp.to);
    }
    if (cur < end) isHoriz ? addSeg(cur, fixed, end - cur, 10) : addSeg(fixed, cur, 10, end - cur);
  };
  makeSide("top", x1, x2, y1, true); makeSide("bottom", x1, x2, y2 - 10, true);
  makeSide("left", y1, y2, x1, false); makeSide("right", y1, y2, x2 - 10, false);

  const roofMat = new THREE.MeshStandardMaterial({ color: roofCol, transparent: true, opacity: 0.94, roughness: 0.7 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.5, 0.24, rd + 0.5), roofMat);
  roof.position.set(cx, baseH + wallH + 0.12, cz); roof.castShadow = true;
  envGroup.add(roof);
  sceneRooms.push({ name, x1, y1, x2, y2, h0: baseH, h1: baseH + wallH, roof, roofMat });
}

function addInteract(x, y, h, label, msg, onUse = null) {
  const [ix, iz] = w3(x, y);
  const tag = makeTag(label, "E"); tag.position.set(ix, h + 1.55, iz); tag.visible = false;
  sceneProps.push({ x, y, h, label, msg, onUse, used: false, tag });
}

// Detailed Walk-In BMTC Bus 500D (real bus silhouette on 4 wheels, windshield, LED sign, driver cab, glass sides!)
function buildBMTC500D(x1, y1, x2, y2, baseH) {
  addPlatform("BMTC Bus 500D Interior", x1, y1, x2, y2, baseH, "#cbd5e1", []);
  addRoom("BMTC Bus 500D", x1 - 10, y1 - 10, x2 + 10, y2 + 10, 2.45, 0x2563eb, 0xf8fafc, "#cbd5e1", [{ side: "bottom", from: 1120, to: 1260 }], baseH, true);
  const [cx, cz] = w3((x1 + x2) / 2, (y1 + y2) / 2);
  const bw = (x2 - x1) * K, bd = (y2 - y1) * K;
  // Yellow/red BMTC bumper belt & big rubber wheels under the chassis
  envGroup.add(put(box(bw + 0.5, 0.25, bd + 0.35, 0xe05246, 0.5), cx, baseH - 0.05, cz));
  for (const wx of [cx - bw * 0.35, cx + bw * 0.35]) for (const wz of [cz - bd * 0.48, cz + bd * 0.48]) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.32, 14), pbr(0x1e293b, 0.9));
    tire.rotation.x = Math.PI / 2; tire.position.set(wx, 0.38, wz); envGroup.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12), pbr(0xcbd5e1, 0.3, 0.7));
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.38, wz); envGroup.add(hub);
  }
  // Glowing front destination sign ("500D SILK BOARD"), front headlights & driver steering wheel
  const frontX = cx - bw / 2 - 0.15;
  envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.55), new THREE.MeshBasicMaterial({ map: signTex("#0f172a", "#fbbf24", "500D · SILK BOARD", "") })), frontX - 0.2, baseH + 2.15, cz));
  envGroup.children[envGroup.children.length - 1].rotation.y = -Math.PI / 2;
  for (const sz of [-1.8, 1.8]) envGroup.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a })), frontX - 0.15, baseH + 0.35, cz + sz));
  // Driver console & steering wheel inside front-right corner
  envGroup.add(put(box(0.8, 0.85, 1.4, 0x334155), frontX + 1.1, baseH + 0.42, cz + 1.8));
  const steer = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 14), pbr(0x0f172a, 0.5));
  steer.position.set(frontX + 1.35, baseH + 1.05, cz + 1.8); steer.rotation.y = Math.PI / 2; envGroup.add(steer);
  // Passenger bus seats along north & south walls
  for (let sx = x1 + 140; sx <= x2 - 90; sx += 110) {
    const [sbx] = w3(sx, 0);
    envGroup.add(put(box(1.4, 0.65, 1.1, 0xe06b34, 0.6), sbx, baseH + 0.35, cz - bd * 0.32));
    envGroup.add(put(box(1.4, 0.65, 1.1, 0xe06b34, 0.6), sbx, baseH + 0.35, cz + bd * 0.32));
  }
}

// Detailed Walk-In 3-Car Namma Metro Coach (rounded train nose, purple-blue livery, panoramic glass, grab poles & benches!)
function buildMetroCoach(x1, y1, x2, y2, baseH) {
  addPlatform("Namma Metro Coach Interior", x1, y1, x2, y2, baseH, "#e2e8f0", []);
  addRoom("Namma Metro Purple Coach", x1 - 10, y1 - 10, x2 + 10, y2 + 10, 2.75, 0x3b82b6, 0xe2e8f0, "#e2e8f0",
    [{ side: "bottom", from: 1380, to: 1500 }, { side: "bottom", from: 1740, to: 1860 }], baseH, true);
  const [cx, cz] = w3((x1 + x2) / 2, (y1 + y2) / 2);
  const bw = (x2 - x1) * K, bd = (y2 - y1) * K;
  // Purple/Silver Metro trim band + front aerodynamic nose + glowing headlights
  envGroup.add(put(box(bw + 0.6, 0.36, bd + 0.2, 0x7c3aed, 0.35), cx, baseH + 0.45, cz));
  const noseX = cx - bw / 2 - 1.1;
  envGroup.add(put(box(2.0, 2.2, bd * 0.92, 0x3b82b6, 0.3), noseX, baseH + 1.15, cz));
  for (const sz of [-1.8, 1.8]) envGroup.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfffbeb })), noseX - 1.0, baseH + 0.55, cz + sz));
  const dest = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.65), new THREE.MeshBasicMaterial({ map: signTex("#3b1d70", "#fde047", "NAMMA METRO · WHITEFIELD", "") }));
  dest.rotation.y = -Math.PI / 2; dest.position.set(noseX - 1.05, baseH + 2.05, cz); envGroup.add(dest);
  // Metro bench seating & vertical stainless steel grab poles inside aisle
  for (let mx = x1 + 120; mx <= x2 - 100; mx += 160) {
    const [px] = w3(mx, 0);
    envGroup.add(put(box(3.2, 0.48, 0.9, 0x7c3aed, 0.55), px, baseH + 0.25, cz - bd * 0.36));
    envGroup.add(put(box(3.2, 0.48, 0.9, 0x7c3aed, 0.55), px, baseH + 0.25, cz + bd * 0.36));
    envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 8), pbr(0xe2e8f0, 0.2, 0.85)), px, baseH + 1.3, cz));
  }
}

function elevationAt(x, y, curH) {
  for (const st of sceneStairs) {
    if (x >= st.x1 && x <= st.x2 && y >= st.y1 && y <= st.y2) {
      const span = st.axis === "x" ? (st.x2 - st.x1) : (st.y2 - st.y1);
      const pos = st.axis === "x" ? (x - st.x1) : (y - st.y1);
      const frac = Math.min(1, Math.max(0, st.dir > 0 ? pos / span : 1 - pos / span));
      return st.h0 + frac * (st.h1 - st.h0);
    }
  }
  let best = 0, bestDiff = 99;
  for (const pf of scenePlatforms) {
    if (x >= pf.x1 && x <= pf.x2 && y >= pf.y1 && y <= pf.y2) {
      const d = Math.abs(pf.h - curH);
      if (d < 1.35 && d < bestDiff) { best = pf.h; bestDiff = d; }
    }
  }
  if (bestDiff < 99) return best;
  return curH > 1.35 ? curH : 0;
}

/* ---------- Cozy Garden Props, Trees, Flower Beds, Lanterns & Vehicles ---------- */
function makeAuto(px, pz, rotY) {
  const g = new THREE.Group();
  g.add(put(box(0.95, 0.52, 1.75, 0x2e8540, 0.55), 0, 0.45, 0));
  g.add(put(box(0.92, 0.62, 1.45, 0xfbbf24, 0.55), 0, 0.98, -0.06));
  g.add(put(box(0.84, 0.34, 0.05, 0xbae6fd, 0.2), 0, 0.96, 0.68));
  g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a })), 0, 0.45, 0.89));
  for (const [wx, wz] of [[-0.48, -0.6], [0.48, -0.6], [0, 0.65]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 10), pbr(0x28303b, 0.85));
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.19, wz); g.add(w);
  }
  g.position.set(px, 0, pz); g.rotation.y = rotY; return g;
}
function makeCar(px, pz, rotY, col = 0x5aa9e6) {
  const g = new THREE.Group();
  g.add(put(box(1.75, 0.65, 3.7, col, 0.45), 0, 0.55, 0));
  g.add(put(box(1.48, 0.55, 1.95, 0xf8fafc, 0.35), 0, 1.1, -0.1));
  g.add(put(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.06), new THREE.MeshBasicMaterial({ color: 0xfef08a })), 0, 0.52, 1.86));
  for (const wx of [-0.85, 0.85]) for (const wz of [-1.2, 1.2]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12), pbr(0x28303b, 0.85));
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.3, wz); g.add(w);
  }
  g.position.set(px, 0, pz); g.rotation.y = rotY; return g;
}
function makeBMTCBus(px, pz, rotY, col = 0x3b82f6) {
  const g = new THREE.Group();
  g.add(put(box(2.12, 1.9, 6.8, col, 0.5), 0, 1.35, 0));
  g.add(put(box(2.14, 0.18, 6.82, 0xfef3c7), 0, 1.1, 0));
  g.add(put(box(2.14, 0.64, 5.6, 0xbae6fd, 0.2), 0, 1.7, 0));
  for (const wx of [-1.0, 1.0]) for (const wz of [-2.1, 2.1]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 12), pbr(0x28303b, 0.85));
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); g.add(w);
  }
  g.position.set(px, 0, pz); g.rotation.y = rotY; return g;
}
function makeMetroTrain(px, py, pz) {
  const g = new THREE.Group();
  for (let c = -1; c <= 1; c++) {
    g.add(put(box(11.5, 2.2, 2.2, 0x3b82b6, 0.35), c * 12.0, 1.15, 0));
    g.add(put(box(11.52, 0.35, 2.24, 0xfef08a, 0.4), c * 12.0, 0.65, 0));
    g.add(put(new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.68, 2.25), new THREE.MeshBasicMaterial({ color: 0xfde68a })), c * 12.0, 1.48, 0));
  }
  g.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.25, 1.8), new THREE.MeshBasicMaterial({ color: 0xfffbeb })), 17.8, 0.65, 0));
  g.position.set(px, py, pz); return g;
}
function makeAmbulance(px, pz) {
  const g = new THREE.Group();
  g.add(put(box(1.6, 1.25, 3.4, 0xffffff, 0.45), 0, 0.82, 0));
  g.add(put(box(1.62, 0.16, 3.42, 0xf97316), 0, 0.7, 0));
  const beacon = put(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 })), 0, 1.54, 1.1);
  g.add(beacon, put(box(0.12, 0.45, 0.04, 0xef4444), 0, 0.98, 1.71), put(box(0.45, 0.12, 0.04, 0xef4444), 0, 0.98, 1.71));
  g.position.set(px, 0, pz); return { g, beacon };
}
function checkerTex(c1 = "#c7d4d1", c2 = "#e5ece9") {
  return makeTex(128, 128, (g, w, h) => {
    g.fillStyle = c1; g.fillRect(0, 0, w, h);
    g.fillStyle = c2;
    g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2);
  }, 16, 10);
}
function makeHospitalBed(px, py, pz, rotY = 0) {
  const g = new THREE.Group();
  g.add(put(box(0.95, 0.35, 1.9, 0xe2e8f0, 0.45), 0, 0.28, 0));
  g.add(put(box(0.92, 0.16, 1.82, 0xffffff, 0.7), 0, 0.50, 0));
  g.add(put(box(0.93, 0.14, 1.15, 0x4ca68a, 0.75), 0, 0.53, 0.32)); // Mint blanket (Two Point Hospital!)
  g.add(put(box(0.65, 0.12, 0.36, 0xf8fafc, 0.7), 0, 0.62, -0.62)); // Pillow
  g.add(put(box(0.98, 0.75, 0.08, 0xcbd5e1, 0.4), 0, 0.52, -0.95)); // Headboard
  g.add(put(box(0.45, 0.58, 0.42, 0xc89f74, 0.65), 0.78, 0.29, -0.65)); // Bedside stand
  g.position.set(px, py, pz); g.rotation.y = rotY; return g;
}
function makeReceptionDesk(px, py, pz) {
  const g = new THREE.Group();
  g.add(put(box(3.4, 1.0, 0.9, 0x3b6088, 0.5), 0, 0.5, 0));
  g.add(put(box(3.55, 0.1, 1.02, 0xc89f74, 0.5), 0, 1.04, 0));
  g.add(put(box(0.62, 0.42, 0.08, 0x1e293b, 0.3), -0.7, 1.30, 0));
  g.add(put(box(0.62, 0.42, 0.08, 0x1e293b, 0.3), 0.7, 1.30, 0));
  g.position.set(px, py, pz); return g;
}
function makePottedPlant(px, py, pz) {
  const g = new THREE.Group();
  g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.38, 10), pbr(0xc96a4b, 0.7)), 0, 0.19, 0));
  g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), pbr(0x3f9446, 0.8)), 0, 0.56, 0));
  g.position.set(px, py, pz); return g;
}
function makeParkGazebo(px, pz) {
  const g = new THREE.Group();
  g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.45, 12), pbr(0xd6c7b4, 0.78)), 0, 0.22, 0));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 3.2, 8), pbr(0xf5ebe0, 0.65)), Math.cos(a) * 2.9, 1.85, Math.sin(a) * 2.9));
    g.add(put(box(0.45, 0.2, 0.45, 0xe7d8c5), Math.cos(a) * 2.9, 0.55, Math.sin(a) * 2.9));
  }
  g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.28, 12), pbr(0xe7d8c5, 0.7)), 0, 3.45, 0));
  g.add(put(new THREE.Mesh(new THREE.ConeGeometry(4.0, 2.0, 12), pbr(0xb85b48, 0.65)), 0, 4.55, 0));
  g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a })), 0, 3.1, 0));
  g.position.set(px, 0, pz); return g;
}
function makeFloralArch(px, pz) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    g.add(put(box(0.38, 3.7, 0.38, 0x8a5233, 0.78), s * 2.3, 1.85, 0));
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), pbr(0x2d7a2d, 0.85)), s * 2.3, 3.3, 0));
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), pbr(0xef4444, 0.65)), s * 2.1, 2.8, 0.35));
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), pbr(0xf472b6, 0.65)), s * 2.4, 3.5, 0.35));
  }
  g.add(put(box(5.2, 0.36, 0.48, 0x8a5233, 0.78), 0, 3.75, 0));
  for (const [fx, fc] of [[-1.5, 0xef4444], [-0.5, 0xf472b6], [0.5, 0xfbbf24], [1.5, 0xef4444]]) {
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), pbr(0x2d7a2d, 0.85)), fx, 3.9, 0));
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), pbr(fc, 0.6)), fx, 4.05, 0.32));
  }
  g.position.set(px, 0, pz); return g;
}
function makeChurchSpire(px, pz) {
  const g = new THREE.Group();
  g.add(put(box(7.5, 4.5, 5.5, 0xf6efe5, 0.75), 0, 2.25, 0));
  g.add(put(box(2.6, 5.2, 2.6, 0xfaf5ee, 0.7), 0, 6.8, 1.2));
  g.add(put(new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.8, 8), pbr(0xc95b45, 0.65)), 0, 11.2, 1.2));
  g.add(put(box(0.22, 1.2, 0.22, 0xfef3c7), 0, 13.5, 1.2), put(box(0.85, 0.2, 0.22, 0xfef3c7), 0, 13.7, 1.2));
  g.position.set(px, 0, pz); return g;
}

// Lush multi-tier storybook trees with vibrant foliage & hanging wisteria variant (Reference #8!)
function makeTree(px, pz, scale = 1.15, variant = "leaf") {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.20 * scale, 0.34 * scale, 2.2 * scale, 10), pbr(0x5c3a21, 0.9));
  trunk.position.y = 1.1 * scale; trunk.castShadow = true; g.add(trunk);
  const crown = new THREE.Group();
  if (variant === "pine") {
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((1.25 - i * 0.26) * scale, 1.3 * scale, 10), pbr(i % 2 ? 0x1f5934 : 0x2a7043, 0.85));
      cone.position.y = (1.9 + i * 0.82) * scale; cone.castShadow = true; crown.add(cone);
    }
  } else {
    const cols = variant === "sakura" ? [0xf48fb1, 0xf8bbd0, 0xec6b9a]
      : variant === "wisteria" ? [0x266e2c, 0xa855f7, 0xc084fc]
      : [0x226e26, 0x2f8a34, 0x42a13e];
    for (const [ox, oy, oz, r, ci] of [
      [0, 2.8, 0, 1.35, 0], [0.8, 2.45, 0.35, 0.95, 1], [-0.75, 2.55, -0.3, 0.98, 2],
      [0.35, 3.45, -0.25, 0.92, 1], [-0.4, 3.3, 0.35, 0.88, 0]
    ]) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 12, 10), pbr(cols[ci], 0.85));
      lf.position.set(ox * scale, oy * scale, oz * scale); lf.castShadow = true; crown.add(lf);
    }
    if (variant === "wisteria") {
      for (const [wx, wz] of [[-0.9, 0.5], [-0.4, 0.9], [0.5, 0.8], [0.9, 0.3]]) {
        const wt = put(new THREE.Mesh(new THREE.ConeGeometry(0.18 * scale, 1.25 * scale, 6), pbr(0xc084fc, 0.7)), wx * scale, 1.85 * scale, wz * scale);
        wt.rotation.x = Math.PI; crown.add(wt);
      }
    } else if (variant === "apple") {
      for (const [ax, ay, az] of [[0.75, 2.45, 0.95], [-0.65, 2.75, 0.88], [0.15, 3.3, 0.98]]) {
        crown.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.15 * scale, 8, 6), pbr(0xdc2626, 0.4)), ax * scale, ay * scale, az * scale));
      }
    }
  }
  g.add(crown); g.position.set(px, 0, pz);
  animProps.push({ kind: "sway", mesh: crown, phase: px });
  return g;
}

// Sculpted garden hedge & vibrant multi-petal flower beds
function makeHedge(px, pz, w = 2.6, col = 0x2a7a2d) {
  const g = new THREE.Group();
  g.add(put(box(w, 0.28, 0.78, 0x7a5132, 0.82), 0, 0.14, 0));
  const count = Math.max(2, Math.round(w / 0.7));
  for (let i = 0; i < count; i++) {
    const ox = (i / (count - 1) - 0.5) * (w - 0.55);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), pbr(col, 0.85));
    bush.scale.set(1.1, 0.85, 0.95); bush.position.set(ox, 0.5, 0); bush.castShadow = true; g.add(bush);
  }
  g.position.set(px, 0, pz); return g;
}
function makeFlowerBed(px, pz, col = 0xef4444) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), pbr(0x246b28, 0.88));
  base.scale.set(1.3, 0.42, 1.15); base.position.y = 0.18; base.castShadow = true; g.add(base);
  const pal = [col, 0xfef08a, col === 0xef4444 ? 0xf9a8d4 : 0xffffff, 0x818cf8];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, r = (i % 2 ? 0.42 : 0.24);
    const fx = Math.cos(a) * r, fz = Math.sin(a) * r, fy = i % 2 ? 0.38 : 0.48;
    g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), pbr(0x1f5e24)), fx, fy - 0.12, fz));
    g.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), pbr(pal[i % 4], 0.58)), fx, fy, fz));
  }
  g.position.set(px, 0, pz); return g;
}

// Warm garden street lantern (Images 1, 2, 3!)
function makeLamp(px, pz, flicker = false) {
  const g = new THREE.Group();
  g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.16, 0.45, 8), pbr(0x4f6356, 0.65)), 0, 0.22, 0));
  g.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.75, 8), pbr(0x5d7264, 0.65)), 0, 1.6, 0));
  g.add(put(box(0.42, 0.08, 0.42, 0x4f6356, 0.6), 0, 3.0, 0));
  const bulb = put(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 6), new THREE.MeshBasicMaterial({ color: flicker ? 0xfbbf24 : 0xfff1b8 })), 0, 3.2, 0);
  g.add(bulb);
  g.add(put(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 6), pbr(0x4f6356, 0.6)), 0, 3.45, 0));
  g.position.set(px, 0, pz);
  if (flicker) animProps.push({ kind: "flicker", mesh: bulb });
  return g;
}

/* ---------- Floating Sprites & Items ---------- */
function tagTex(text, badge = "") {
  const c = document.createElement("canvas"); c.width = 512; c.height = 128; const g = c.getContext("2d");
  g.fillStyle = "rgba(255,250,240,0.94)"; g.beginPath(); g.roundRect(4, 14, 504, 100, 50); g.fill();
  g.strokeStyle = "rgba(120,85,55,0.35)"; g.lineWidth = 4; g.stroke();
  g.font = "700 35px 'Segoe UI', sans-serif"; g.textBaseline = "middle";
  if (badge) {
    g.fillStyle = "#e06b34"; g.beginPath(); g.arc(64, 64, 34, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(badge, 64, 66);
    g.fillStyle = "#3c2a1e"; g.textAlign = "left"; g.fillText(text.slice(0, 22), 114, 66);
  } else { g.fillStyle = "#3c2a1e"; g.textAlign = "center"; g.fillText(text.slice(0, 26), 256, 66); }
  return new THREE.CanvasTexture(c);
}
function makeTag(text, badge = "") {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(text, badge), transparent: true, depthTest: false }));
  s.scale.set(2.8, 0.7, 1); s.renderOrder = 12; fxGroup.add(s); return s;
}
function updateTag(s, text, badge = "") { s.material.map.dispose(); s.material.map = tagTex(text, badge); s.material.needsUpdate = true; }

function makeObj(id) {
  const g = new THREE.Group(), add = (m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  const cyl = (rt, rb, h, c) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 10), pbr(c, 0.5, 0.1));
  const glass = c => { add(cyl(0.17, 0.13, 0.4, 0xbae6fd), 0, 0.2); add(cyl(0.15, 0.12, 0.26, c), 0, 0.15); };
  switch (id) {
    case "water": case "saline": glass(COL[id]); break;
    case "juice": glass(0xfb923c); add(box(0.03, 0.3, 0.03, 0xef4444), 0.06, 0.4).rotation.z = 0.3; break;
    case "diet": add(cyl(0.12, 0.12, 0.38, 0x94a3b8), 0, 0.19); add(cyl(0.125, 0.125, 0.06, 0xe2e8f0), 0, 0.3); break;
    case "cloth": case "splint": case "icepack": add(box(0.54, 0.1, 0.4, COL[id]), 0, 0.05); add(box(0.5, 0.04, 0.2, 0xe2e8f0), 0, 0.12); break;
    case "turmeric": case "coffee": case "oil": case "chilli": case "balm":
      add(cyl(0.16, 0.16, 0.3, COL[id]), 0, 0.15); add(cyl(0.17, 0.17, 0.06, 0x3b2d22), 0, 0.33); break;
    case "soap": add(box(0.32, 0.12, 0.22, COL.soap), 0, 0.06); break;
    case "ice": for (let i = 0; i < 3; i++) add(box(0.18, 0.18, 0.18, 0xbae6fd), (i - 1) * 0.18, 0.1 + (i % 2) * 0.12, i * 0.04).rotation.y = i; break;
    case "toothpaste": add(cyl(0.07, 0.07, 0.4, 0xf8fafc), 0, 0.1).rotation.z = 1.5; add(cyl(0.05, 0.05, 0.08, 0x38bdf8), 0.22, 0.1).rotation.z = 1.5; break;
    case "insulin": case "epipen": add(cyl(0.045, 0.045, 0.45, COL[id]), 0, 0.06).rotation.z = 1.5; add(cyl(0.025, 0.025, 0.1, 0xcbd5e1), 0.27, 0.06).rotation.z = 1.5; break;
    case "spoon": add(box(0.04, 0.02, 0.4, 0xcbd5e1), 0, 0.03); add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), pbr(0xcbd5e1, 0.25, 0.6)), 0, 0.03, -0.24).scale.y = 0.3; break;
    case "jacket": add(box(0.5, 0.12, 0.4, 0x2dd4bf), 0, 0.06); add(box(0.5, 0.05, 0.2, 0x14b8a6), 0, 0.14, 0.1); break;
    case "pills": case "aspirin": case "antihistamine": add(cyl(0.12, 0.12, 0.28, COL[id]), 0, 0.14); add(cyl(0.125, 0.125, 0.06, 0xffffff), 0, 0.3); break;
    case "inhaler": case "eyedrops": add(box(0.14, 0.3, 0.14, COL[id]), 0, 0.18); add(box(0.2, 0.1, 0.14, 0xe2e8f0), 0.07, 0.04); break;
    case "knife": add(box(0.04, 0.02, 0.3, 0xe2e8f0), 0, 0.03, -0.1); add(box(0.05, 0.04, 0.16, 0x4b3426), 0, 0.03, 0.12); break;
    case "rope": case "lifebuoy": { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), pbr(COL[id])); t.rotation.x = Math.PI / 2; add(t, 0, 0.07); break; }
    default: add(box(0.3, 0.3, 0.3, 0xf59e0b), 0, 0.15);
  }
  fxGroup.add(g); return g;
}

/* ---------- Init & Player Outfit ---------- */
function init3D() {
  const host = $("gl");
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.98; }
  host.appendChild(renderer.domElement);

  scene = new THREE.Scene(); scene.background = new THREE.Color(0x5cb8f5); scene.fog = new THREE.Fog(0x8ed6f9, 55, 155);
  camera = new THREE.PerspectiveCamera(52, 1, 0.1, 280);

  hemi = new THREE.HemisphereLight(0xbbe6ff, 0x5c9c4e, 0.96); scene.add(hemi);
  sunLight = new THREE.DirectionalLight(0xfff4dd, 1.05);
  sunLight.position.set(16, 32, 20);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 120;
  sunLight.shadow.camera.left = -38; sunLight.shadow.camera.right = 38;
  sunLight.shadow.camera.top = 38; sunLight.shadow.camera.bottom = -38;
  scene.add(sunLight); scene.add(sunLight.target);
  rimLight = new THREE.DirectionalLight(0xffe8ba, 0.32);
  rimLight.position.set(-22, 16, -24);
  scene.add(rimLight);

  skyMesh = new THREE.Mesh(new THREE.SphereGeometry(175, 24, 14), new THREE.MeshBasicMaterial({ map: cozySkyTex("day"), side: THREE.BackSide, fog: false }));
  scene.add(skyMesh);
  moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: crescentMoonTex(), transparent: true, fog: false, depthWrite: false }));
  moonMesh.position.set(28, 42, -125); moonMesh.visible = false;
  scene.add(moonMesh);

  envGroup = new THREE.Group(); fxGroup = new THREE.Group();
  scene.add(envGroup, fxGroup);

  beam = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 5.5, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.20, side: THREE.DoubleSide }));
  ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.95 }));
  ring.rotation.x = Math.PI / 2; ring.visible = beam.visible = false;
  scene.add(beam, ring);

  rebuildPlayer();
  camera.rotation.order = "YXZ"; scene.add(camera);
  hands = [-1, 1].map(s => {
    const h = box(0.11, 0.11, 0.44, 0xf8d7be, 0.65);
    h.position.set(s * 0.25, -0.34, -0.52); h.rotation.x = -0.28; h.visible = false; camera.add(h); return h;
  });

  const cv = renderer.domElement; let drag = null;
  cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointerup", () => { drag = null; });
  cv.addEventListener("pointercancel", () => { drag = null; });
  cv.addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY];
    if (fp) { fpYaw -= dx * 0.005; fpPitch = Math.min(1.25, Math.max(-1.25, fpPitch - dy * 0.004)); }
    else { cam3.yaw -= dx * 0.006; cam3.pitch = Math.min(1.25, Math.max(0.10, cam3.pitch + dy * 0.004)); }
  });
  cv.addEventListener("wheel", e => { e.preventDefault(); cam3.dist = Math.min(24, Math.max(5.0, cam3.dist + e.deltaY * 0.01)); }, { passive: false });
  onPress("KeyR", () => { cam3.yaw = 0; cam3.pitch = 0.28; cam3.dist = 8.6; if (fp && run && run.lv) fpLook(-0.35, run.lv.pos); });
  addEventListener("resize", resize3D); resize3D();
}

function rebuildPlayer() {
  if (pl) scene.remove(pl);
  const outfit = (typeof profile !== "undefined" && OUTFITS.find(o => o.id === profile.outfit)) || OUTFITS[0];
  pl = person(outfit);
  pl.visible = !fp;
  scene.add(pl);
}

function resize3D() {
  const h = $("gl"); if (!renderer || !h.clientWidth) return;
  renderer.setSize(h.clientWidth, h.clientHeight); camera.aspect = h.clientWidth / h.clientHeight; camera.updateProjectionMatrix();
}

function clearGroup(grp) { while (grp.children.length) grp.remove(grp.children[0]); }

/* ---------- Build Cozy Diorama Bengaluru Neighbourhood ---------- */
function buildArea(locObj) {
  area = locObj;
  BND = locObj.bnd || [80, 140, 2320, 1460];
  clearGroup(envGroup); clearGroup(fxGroup);
  movingVehicles = []; animProps = []; ghosts = []; roamers = [];
  sceneWalls = []; sceneRooms = []; scenePlatforms = []; sceneStairs = []; currentRoomName = "";
  sceneKits = []; sceneNpcs = []; sceneProps = []; sceneCases = [];
  scareCooldown = 5; camSmooth.ready = false; fireflies = null;

  const isNight = ["ulsoor", "victoria", "monsoon", "indiranagar"].includes(locObj.theme);
  buildCozyHills(isNight);
  buildDistinctLocation(locObj.theme);

  const walkY = locObj.theme === "cubbon" ? 900 : locObj.theme === "ulsoor" ? 1120 : 1280;
  for (let i = 0; i < 6; i++) {
    const rx = 280 + i * 320, ry = walkY + ((i % 2) ? -60 : 60);
    const rg = person({ shirt: [0x4f86c6, 0xe07a5f, 0x7c6fb0, 0x3b9b82, 0xd9822b, 0x568259][i] });
    const [wx, wz] = w3(rx, ry); rg.position.set(wx, 0, wz); fxGroup.add(rg);
    roamers.push({ g: rg, x: rx, y: ry, minX: 200, maxX: 2150, dir: i % 2 ? 1 : -1, sp: 55 + (i % 3) * 15, ph: i });
  }

  for (const k of (locObj.kits || [])) {
    const kh = k.h || 0, [kx, kz] = w3(k.x, k.y);
    const m = new THREE.Group();
    m.add(put(box(0.68, 0.88, 0.42, 0x22a68b, 0.5), 0, 0.44, 0));
    m.add(put(box(0.3, 0.09, 0.44, 0xffffff), 0, 0.56, 0), put(box(0.09, 0.3, 0.44, 0xffffff), 0, 0.56, 0));
    m.position.set(kx, kh, kz); fxGroup.add(m);
    const tag = makeTag(k.label, "E"); tag.position.set(kx, kh + 1.5, kz);
    sceneKits.push({ kit: k, h: kh, mesh: m, tag, near: false, collected: false });
  }

  for (const n of (locObj.npcs || [])) {
    const nh = n.h || 0, g = person({ shirt: 0x3b82c4 }); fxGroup.add(g);
    const [nx, nz] = w3(n.x, n.y); g.position.set(nx, nh, nz);
    const tag = makeTag("Talk to citizen", "E"); tag.position.set(nx, nh + 2.15, nz); tag.visible = false;
    sceneNpcs.push({ g, x: n.x, y: n.y, h: nh, text: n.text, talked: false, tag });
  }

  for (const cid of (locObj.cases || [])) {
    const lv = LEVELS.find(l => l.id === cid); if (!lv) continue;
    const vh = lv.h || 0, solved = doneSet.has(cid);
    const [vx, vz] = w3(lv.pos[0], lv.pos[1]);
    const vic = person({ shirt: solved ? 0x22c55e : 0xe06b55 });
    vic.fall = 0; vic.position.set(vx, vh, vz); fxGroup.add(vic);
    const crowd3 = [];
    if (!solved && lv.crowd) {
      for (const [ox, oy] of CROWD) {
        const c = person({ shirt: 0x64748b }), [cx, cz] = w3(lv.pos[0] + ox, lv.pos[1] + oy);
        c.position.set(cx, vh, cz); c.rotation.y = Math.atan2(vx - cx, vz - cz);
        fxGroup.add(c); crowd3.push(c);
      }
    }
    const objs = solved ? [] : lv.objects.map(([id, x, y]) => {
      const m = makeObj(id), tag = makeTag(OBJ[id].label);
      const [ox, oz] = w3(x, y); m.position.set(ox, vh + 0.08, oz); tag.position.set(ox, vh + 1.15, oz);
      return { id, x, y, h: vh, m, tag, near: false };
    });
    const vtag = makeTag(solved ? "Stabilized ✓" : "Needs help!");
    vtag.position.set(vx, vh + 2.2, vz); vtag.visible = solved;
    sceneCases.push({ lv, h: vh, vic, crowd3, crowdRunner: -1, crowdRunT: 0, vtag, objs, solved, seen: false });
  }
  beam.visible = ring.visible = false;
}

function buildDistinctLocation(theme) {
  const monsoon = theme === "monsoon", spooky = theme === "victoria", twilight = theme === "indiranagar" || theme === "ulsoor";
  const night = monsoon || spooky || twilight;
  const fogCol = spooky ? 0x162447 : monsoon ? 0x1b2e59 : twilight ? 0x1f3a6e : 0x7bc8f6;
  scene.background.set(fogCol); scene.fog.color.set(fogCol);
  scene.fog.near = spooky ? 22 : monsoon ? 18 : 66; scene.fog.far = spooky ? 72 : monsoon ? 66 : 175;
  hemi.color.setHex(night ? 0x7aa2f7 : 0x9bd6ff);
  hemi.groundColor.setHex(night ? 0x1c4538 : 0x2f6b2c);
  hemi.intensity = spooky ? 0.42 : night ? 0.52 : 0.60;
  sunLight.color.setHex(night ? 0xffe4b5 : 0xfff2d6);
  sunLight.intensity = spooky ? 0.58 : night ? 0.78 : 1.12;
  if (skyMesh) {
    skyMesh.material.map.dispose();
    skyMesh.material.map = cozySkyTex(spooky ? "spooky" : night ? "night" : "day");
    skyMesh.material.needsUpdate = true;
  }
  if (moonMesh) moonMesh.visible = night;

  const baseFloor = new THREE.Mesh(new THREE.BoxGeometry(190, 0.3, 140), new THREE.MeshStandardMaterial({ map: grassTex(night), roughness: 0.88 }));
  baseFloor.position.set(0, -0.22, 0); baseFloor.receiveShadow = true; envGroup.add(baseFloor);

  // Add floating golden fireflies / warm pollen sparkles matching reference #1 and #4
  const fc = 36, fPos = new Float32Array(fc * 3);
  for (let i = 0; i < fc; i++) { fPos[i * 3] = (Math.random() - 0.5) * 90; fPos[i * 3 + 1] = 0.8 + Math.random() * 4.5; fPos[i * 3 + 2] = (Math.random() - 0.5) * 60; }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
  fireflies = new THREE.Points(fg, new THREE.PointsMaterial({ color: night ? 0xd9f99d : 0xfef08a, size: night ? 0.24 : 0.16, transparent: true, opacity: 0.85 }));
  envGroup.add(fireflies);

  if (theme === "mg_road") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 48), new THREE.MeshStandardMaterial({ map: cobbleTex("#cfa986"), roughness: 0.82 })), 0, 0, -16));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.12, 16), new THREE.MeshStandardMaterial({ map: roadTex(false), roughness: 0.72 })), 0, -0.01, 16));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 18), new THREE.MeshStandardMaterial({ map: cobbleTex("#d6b594"), roughness: 0.82 })), 0, 0, 33));
    // Distinct 2-Story Glass Atrium Shopping Mall (Retail Boutiques on Floor 1 + Food Court Stalls & Tables on Floor 2!)
    addRoom("MG Road Shopping Mall (Floor 1)", 1320, 500, 2080, 880, 3.2, 0xf2e3cf, 0xd47a57, "#e8d2b7", [{ side: "bottom", from: 1600, to: 1800 }], 0, true);
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(37, 0.15, 18), new THREE.MeshStandardMaterial({ map: checkerTex("#f5ebe0", "#e7d4bf"), roughness: 0.4 })), 25, 0.05, -5.5));
    // 1F Retail Stores ("BENGALURU SILKS" & "TECH WORLD") + Interactive Directory Kiosk
    envGroup.add(put(box(4.2, 1.4, 1.4, 0xf43f5e, 0.5), 37, 0.7, -11), put(box(4.2, 0.9, 1.2, 0x3b82f6, 0.4), 13, 0.45, -11));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.9), new THREE.MeshBasicMaterial({ map: signTex("#9d174d", "#fef08a", "BENGALURU SILKS", "") })), 37, 2.4, -12.8));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.9), new THREE.MeshBasicMaterial({ map: signTex("#1e3a8a", "#bae6fd", "DIGITAL TECH HUB", "") })), 13, 2.4, -12.8));
    envGroup.add(put(box(1.4, 1.5, 0.7, 0x1e293b, 0.4), 25, 0.75, -1.5), makePottedPlant(21, 0.05, -1.5), makePottedPlant(29, 0.05, -1.5));
    addInteract(1700, 770, 0, "Check Mall Directory", "Directory: 1F Silks & Tech Hub · Take the left atrium stairs to 2F Food Court!");

    addStaircase(1360, 650, 1520, 830, 0, 3.2, "y", -1, 0xd9a77e);
    addPlatform("MG Road Mall (2nd Floor Food Court)", 1330, 510, 2070, 660, 3.2, "#ecd7bc", ["bottom"]);
    addRoom("MG Road Mall (2nd Floor)", 1320, 500, 2080, 880, 3.0, 0xf6eadc, 0xc96a4b, "#ecd7bc", [{ side: "bottom", from: 1340, to: 2060 }], 3.2, true);
    // 2F Food Court Counter Stalls + Café Dining Tables (keeping [1760, 575] collapse spot wide open!)
    envGroup.add(put(box(5.0, 1.0, 1.4, 0xe06b34), 17, 3.7, -13.6), put(box(5.0, 1.0, 1.4, 0x10b981), 38, 3.7, -13.6));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(4.8, 0.9), new THREE.MeshBasicMaterial({ map: signTex("#9a3412", "#fef08a", "DOSA EXPRESS", "") })), 17, 5.1, -14.2));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(4.8, 0.9), new THREE.MeshBasicMaterial({ map: signTex("#065f46", "#fef08a", "JUICE & CHAAT", "") })), 38, 5.1, -14.2));
    for (const [tx, tz] of [[16, -9.2], [38, -9.2], [40, -11.5]]) {
      envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), pbr(0xfef3c7)), tx, 3.95, tz));
      envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.72, 8), pbr(0x475569)), tx, 3.56, tz));
    }
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), new THREE.MeshBasicMaterial({ map: signTex("#7a4b2a", "#fef3c7", "GALAXY SHOPPING MALL", "2 Floors · Shops & Food Court") })), 25, 4.1, 4.2));
    envGroup.add(makeChurchSpire(-34, -22));
    const a1 = makeAuto(-30, 12, Math.PI / 2), c1 = makeCar(28, 20, -Math.PI / 2, 0x5aa9e6);
    envGroup.add(a1, c1);
    movingVehicles.push({ g: a1, min: -60, max: 60, speed: 7.5, dir: 1 }, { g: c1, min: -60, max: 60, speed: 10.5, dir: -1 });
    for (let x = -52; x <= 52; x += 14) envGroup.add(makeLamp(x, 7.5), makeTree(x - 6, 26, 1.15, x % 28 === 0 ? "sakura" : "leaf"), makeFlowerBed(x, 6.2, x % 28 ? 0xfef08a : 0xc084fc));
  } else if (theme === "bus_hub") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 54), new THREE.MeshStandardMaterial({ map: cobbleTex("#cfb193") })), 0, 0, -8));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.12, 20), new THREE.MeshStandardMaterial({ map: roadTex(false) })), 0, -0.01, 22));
    envGroup.add(put(box(18, 2.5, 4.0, 0xe8d5bf), -26, 1.25, -4));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(8, 1.2), new THREE.MeshBasicMaterial({ map: signTex("#1e3a8a", "#fff", "BMTC TERMINAL", "Platform 1 · Bus 500D") })), -26, 2.8, -1.8));
    addStaircase(260, 420, 440, 520, 0, 3.0, "x", 1, 0xc79e72);
    addPlatform("Bus Hub Pedestrian Skywalk", 440, 400, 920, 540, 3.0, "#dec3a4", ["top", "bottom", "right"]);
    addStaircase(1120, 440, 1260, 530, 0, 0.45, "y", -1, 0x8ea3b8);
    buildBMTC500D(1050, 240, 1920, 440, 0.45);
    addInteract(1140, 340, 0.45, "Inspect Driver Cab", "BMTC Bus 500D · Engine idling. Alert the driver if a passenger falls ill!");
    const b2 = makeBMTCBus(-42, 18, Math.PI / 2, 0xe06b55), b3 = makeBMTCBus(40, 27, -Math.PI / 2, 0x3b82f6);
    envGroup.add(b2, b3);
    movingVehicles.push({ g: b2, min: -62, max: 62, speed: 8.5, dir: 1 }, { g: b3, min: -62, max: 62, speed: 7.5, dir: -1 });
    for (let x = -48; x <= 48; x += 16) envGroup.add(makeTree(x, 10, 1.1, "leaf"), makeHedge(x + 4, 10.8, 2.4), makeLamp(x + 8, 9.5));
  } else if (theme === "metro") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 52), new THREE.MeshStandardMaterial({ map: cobbleTex("#94a3b8"), roughness: 0.72 })), 0, 0, 14));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.12, 28), new THREE.MeshStandardMaterial({ map: roadTex(false), roughness: 0.6 })), 0, -0.02, -26));
    // AFC Metro Ticket Gates on Ground Concourse + Namma Metro Station Sign
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), new THREE.MeshBasicMaterial({ map: signTex("#3b1d70", "#fde047", "NAMMA METRO · TRINITY", "Tap Card & Climb to Platform") })), -20, 3.8, -4));
    for (const gy of [-12, -8, -4, 0]) envGroup.add(put(box(1.4, 1.0, 0.32, 0xcbd5e1, 0.35), -20, 0.5, gy), put(box(0.12, 0.9, 1.1, 0xef4444, 0.2), -20, 0.55, gy + 0.6));
    addInteract(800, 760, 0, "Tap Namma Metro Card", "Ticket gate beeped green! Climb the stairs up to the elevated Metro train.");
    // Elevated Concourse Escalator/Stairs (h=0 -> 2.4m) + Yellow-Edge Station Platform + Walk-in 3-Car Metro Train!
    addStaircase(920, 640, 1140, 880, 0, 2.4, "x", 1, 0x64748b);
    addPlatform("Namma Metro Elevated Platform", 1140, 520, 2160, 1040, 2.4, "#cbd5e1", ["bottom", "right"]);
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(51, 0.06, 0.42), new THREE.MeshBasicMaterial({ color: 0xfacc15 })), 22.5, 2.42, -13.6));
    for (let px = -2; px <= 46; px += 12) envGroup.add(put(box(0.85, 2.35, 0.85, 0x475569, 0.6), px, 1.18, 6));
    addStaircase(1380, 505, 1500, 545, 2.4, 2.6, "y", -1, 0x94a3b8);
    addStaircase(1740, 505, 1860, 545, 2.4, 2.6, "y", -1, 0x94a3b8);
    buildMetroCoach(1180, 260, 2100, 515, 2.6);
    envGroup.add(put(box(130, 0.45, 4.0, 0x334155), 0, 2.35, -34));
    const expressMetro = makeMetroTrain(-40, 2.6, -34); envGroup.add(expressMetro);
    movingVehicles.push({ g: expressMetro, min: -65, max: 65, speed: 9.5, dir: 1 });
    for (let x = -48; x <= 48; x += 16) envGroup.add(makeLamp(x, 12), makeTree(x + 6, 26, 1.1, "leaf"));
  } else if (theme === "indiranagar") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 62), new THREE.MeshStandardMaterial({ map: cobbleTex("#8c839e") })), 0, 0, -4));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.12, 14), new THREE.MeshStandardMaterial({ map: roadTex(false) })), 0, -0.01, 24));
    addRoom("100ft Road Cafe (Ground Dining)", 780, 240, 1920, 680, 3.2, 0xf2e4d5, 0xa86444, "#dec3a6", [{ side: "bottom", from: 1020, to: 1180 }], 0, true);
    // Espresso bar + dining tables inside Cafe
    envGroup.add(put(box(3.8, 1.0, 1.1, 0x5c3a21), -12, 0.5, -24), put(box(0.8, 0.55, 0.55, 0xcbd5e1), -12, 1.28, -24));
    addInteract(960, 340, 0, "Check Espresso Bar", "Cafe Menu: Always ask about nut allergies before serving desserts!");
    addStaircase(1220, 270, 1380, 400, 0, 3.2, "x", 1, 0xc79e72);
    addPlatform("100ft Road Cafe (2F Rooftop Kitchen)", 1380, 250, 1900, 660, 3.2, "#e5cba8", ["left", "bottom"]);
    addRoom("2F Rooftop Kitchen", 1370, 240, 1920, 680, 2.9, 0xf6ead9, 0xb8764f, "#e5cba8", [{ side: "left", from: 265, to: 410 }], 3.2, true);
    envGroup.add(put(box(4.5, 1.0, 1.4, 0xcbd5e1, 0.35), 24, 3.7, -21), put(box(1.1, 0.9, 0.9, 0x94a3b8), 19, 3.65, -25)); // Kitchen Sink
    addInteract(1580, 300, 3.2, "Inspect Kitchen Sink", "Cold running water tap ready — cool scald burns continuously!");
    addRoom("Bakery Backroom", 240, 740, 720, 1100, 2.8, 0xead8c4, 0x9c6244, "#d6b898", [{ side: "right", from: 860, to: 1000 }], 0, true);
    envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.9, 10), pbr(0xef4444, 0.5)), -44, 0.45, 2)); // LPG Cylinder
    const a1 = makeAuto(-30, 24, Math.PI / 2); envGroup.add(a1);
    movingVehicles.push({ g: a1, min: -60, max: 60, speed: 7.0, dir: 1 });
    for (let x = -48; x <= 48; x += 14) envGroup.add(makeTree(x, 14, 1.1, "sakura"), makeLamp(x + 5, 15), makeFlowerBed(x - 3, 14.5, 0xf9a8d4));
  } else if (theme === "whitefield") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 80), new THREE.MeshStandardMaterial({ map: cobbleTex("#cbbba8") })), 0, 0, 0));
    const gMat = new THREE.MeshStandardMaterial({ map: glassTex(false), roughness: 0.35 });
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(14, 15, 8), gMat), -42, 7.5, -24));
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(14, 17, 8), gMat), 44, 8.5, -24));
    addRoom("Site Workshop Bay (Floor 1)", 740, 240, 1940, 680, 3.2, 0xeae2d6, 0x5c7c89, "#dcd3c6", [{ side: "bottom", from: 1040, to: 1220 }], 0, true);
    envGroup.add(put(box(4.0, 0.9, 1.2, 0x475569), 28, 0.45, -24)); // Tool bench
    addStaircase(1240, 270, 1400, 400, 0, 3.2, "x", -1, 0x8d9aa8);
    addPlatform("Whitefield Testing Lab (2F Mezzanine)", 750, 250, 1245, 660, 3.2, "#e2e8f0", ["right", "bottom"]);
    addRoom("2F Testing Lab", 740, 240, 1255, 680, 2.9, 0xf1f5f9, 0x4b7485, "#e2e8f0", [{ side: "right", from: 265, to: 410 }], 3.2, true);
    envGroup.add(put(box(2.8, 0.95, 1.0, 0xffffff), -12, 3.68, -24), put(box(0.8, 1.1, 0.8, 0x22c55e), -18, 3.75, -18)); // Eyewash station
    addInteract(840, 440, 3.2, "Inspect Eyewash Station", "Emergency Eyewash: Flush chemical eye splashes with clean water from the inner corner outward!");
    for (let c = -3; c <= 3; c++) envGroup.add(put(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 8), pbr(0xf97316)), -26 + c * 2.5, 0.34, 14));
    for (let x = -46; x <= 46; x += 15) envGroup.add(makeTree(x, 22, 1.1, "pine"), makeHedge(x, 18, 2.4));
  } else if (theme === "jayanagar") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 80), new THREE.MeshStandardMaterial({ map: cobbleTex("#d6b28f") })), 0, 0, 0));
    sceneWalls.push([665, 730, 110, 50, 0, 2.6]);
    envGroup.add(put(box(5.0, 1.1, 1.8, 0x8a5233), -24, 0.55, -2.2));
    envGroup.add(put(box(5.8, 0.22, 2.8, 0xe06b34), -24, 2.6, -2.2));
    envGroup.add(put(box(0.45, 0.32, 0.38, 0xcbd5e1, 0.3), -24.8, 1.26, -2.2));
    const steam = put(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })), -24.8, 1.65, -2.2);
    envGroup.add(steam); animProps.push({ kind: "steam", mesh: steam, baseY: 1.65 });
    addRoom("Jayanagar Neighbourhood Clinic", 1260, 280, 1980, 680, 3.1, 0xf6efe5, 0x4ca696, "#efe5d5", [{ side: "bottom", from: 1520, to: 1700 }], 0, true);
    envGroup.add(makeHospitalBed(32, 0.05, -22, 0), makeReceptionDesk(12, 0.05, -22), makePottedPlant(36, 0.05, -14));
    addInteract(1440, 360, 0, "Check Clinic Pharmacy", "Clinic Tip: Only give sugary juice for low blood sugar if the patient can swallow safely!");
    for (let x = -48; x <= 44; x += 14) envGroup.add(makeTree(x, 22, 1.2, x % 28 === 0 ? "apple" : "leaf"), makeLamp(x + 4, 18), makeFlowerBed(x - 4, 19, 0xfef08a));
  } else if (theme === "market") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 80), new THREE.MeshStandardMaterial({ map: cobbleTex("#d7b89c") })), 0, 0, 0));
    const cols = [0xe06b55, 0x4ca696, 0x5aa9e6, 0xf4a2c0];
    for (let i = 0; i < 6; i++) {
      const mx = -42 + i * 16;
      envGroup.add(put(box(10, 3.0, 4.5, 0xf5ebe0), mx, 1.5, -20));
      envGroup.add(put(box(10.4, 0.22, 2.2, cols[i % 4]), mx, 2.4, -16.5));
      envGroup.add(put(box(10, 3.0, 4.5, 0xf5ebe0), mx, 1.5, 20));
      envGroup.add(makeFlowerBed(mx, 14, i % 2 ? 0xfbbf24 : 0xc084fc), makeLamp(mx + 6, 12));
    }
    addRoom("Bazaar Side Alley", 1350, 240, 2000, 620, 2.8, 0xf0e1d0, 0xd47a57, "#e2ceb6", [{ side: "bottom", from: 1580, to: 1740 }], 0, true);
    envGroup.add(put(box(1.4, 0.9, 1.0, 0xe2e8f0), 34, 0.45, -24)); // Antiseptic wash basin
  } else if (theme === "cubbon") {
    // Rich cobblestone garden trail flanked by continuous flower beds, tall wisteria/oak trees, Rose Archway & Gazebo (Reference #8!)
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(108, 0.14, 5.4), new THREE.MeshStandardMaterial({ map: cobbleTex("#cbb18e"), roughness: 0.82 })), 0, 0.02, 4));
    addStaircase(1060, 520, 1300, 620, 0, 0.45, "y", -1, 0xd48374);
    addPlatform("State Central Library Terrace", 960, 360, 1400, 520, 0.45, "#e6c7b2", []);
    envGroup.add(put(box(18, 4.2, 4.0, 0xb84c3e), 0, 2.3, -24));
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), new THREE.MeshBasicMaterial({ map: signTex("#7a3228", "#fff", "STATE CENTRAL LIBRARY", "Cubbon Park") })), 0, 3.4, -21.8));
    envGroup.add(makeParkGazebo(22, -16), makeFloralArch(-14, 4), makeFloralArch(18, 4));
    for (let b = -6; b <= 6; b += 2) envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.8, 8), pbr(0x3a822d, 0.65)), b, 2.4, 29));
    for (let x = -50; x <= 50; x += 4.2) {
      envGroup.add(makeFlowerBed(x, 0.7, x % 2 ? 0xef4444 : 0xfbbf24), makeFlowerBed(x + 2, 7.3, x % 2 ? 0x818cf8 : 0xf472b6));
    }
    for (let x = -52; x <= 52; x += 10) {
      envGroup.add(makeTree(x, -7, 1.35, x % 20 === 0 ? "wisteria" : "leaf"), makeTree(x + 5, 13, 1.3, x % 20 === 0 ? "sakura" : "apple"), makeLamp(x + 3, 1.4));
    }
  } else if (theme === "ulsoor") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(128, 0.16, 46), new THREE.MeshStandardMaterial({ map: grassTex(true), roughness: 0.88 })), 0, 0.04, 18));
    const water = new THREE.Mesh(new THREE.PlaneGeometry(160, 64), new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.22, metalness: 0.35 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.08, -38); envGroup.add(water);
    addStaircase(1120, 920, 1280, 1000, 0, 0.25, "y", -1, 0x9c6e46);
    addPlatform("Ulsoor Lake Wooden Pier", 780, 610, 1620, 925, 0.25, "#a67b52", []);
    envGroup.add(put(box(42, 0.85, 0.22, 0x8a5a36), 0, 0.65, -9.5));
    // Moored wooden boat beside pier
    envGroup.add(put(box(3.4, 0.45, 1.3, 0x92400e), -14, 0.18, -14), put(box(1.1, 0.22, 1.2, 0xfef3c7), -14, 0.45, -14));
    for (let x = -48; x <= 48; x += 14) envGroup.add(makeTree(x, 26, 1.2, x % 28 === 0 ? "apple" : "leaf"), makeLamp(x + 4, 12), makeFlowerBed(x - 3, 14, 0xc084fc));
  } else if (theme === "victoria") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.14, 80), new THREE.MeshStandardMaterial({ map: cobbleTex("#788096") })), 0, 0, 0));
    envGroup.add(put(box(16, 5.2, 6.0, 0x8e96ad), -26, 2.6, -24));
    envGroup.add(put(box(4.5, 9.5, 4.5, 0x9aa2ba), -14, 4.75, -24));
    const amb = makeAmbulance(-28, 12); envGroup.add(amb.g); animProps.push({ kind: "beacon", mesh: amb.beacon });
    addRoom("Victoria Hospital (1F Corridor)", 1160, 240, 2020, 680, 3.2, 0xc7d4d8, 0x526b7a, "#b8ccc8", [{ side: "bottom", from: 1480, to: 1680 }], 0, true);
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(42, 0.16, 21), new THREE.MeshStandardMaterial({ map: checkerTex("#9cb5b0", "#d4e2df"), roughness: 0.55 })), 19.5, 0.04, -17));
    envGroup.add(makeReceptionDesk(8.5, 0.05, -18), makePottedPlant(5.5, 0.05, -13), makePottedPlant(34, 0.05, -13));
    addInteract(1370, 440, 0, "Inspect Triage Reception", "Reception Log: Patient panic report on Floor 2 Old Ward — watch out for ghosts!");
    addStaircase(1200, 420, 1380, 620, 0, 3.2, "y", -1, 0x877b74);
    addPlatform("Victoria Hospital (2F Haunted Ward)", 1200, 250, 1990, 460, 3.2, "#9bb0ac", ["bottom"]);
    addRoom("2F Haunted Old Ward", 1160, 240, 2020, 680, 3.0, 0xb8c7cf, 0x42526b, "#9bb0ac", [{ side: "bottom", from: 1180, to: 2000 }], 3.2, true);
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(38, 0.19, 10), new THREE.MeshStandardMaterial({ map: checkerTex("#7e9699", "#bac9cb"), roughness: 0.6 })), 19.5, 3.21, -22));
    envGroup.add(makeHospitalBed(14, 3.22, -25.5, 0), makeHospitalBed(28, 3.22, -25.5, 0), makeHospitalBed(34, 3.22, -25.5, 0), makePottedPlant(36, 3.22, -20));
    for (const bx of [15, 29, 35]) envGroup.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.8, 6), pbr(0xcbd5e1, 0.2, 0.8)), bx, 4.1, -24.5)); // IV Drip stands
    for (let x = -40; x <= 40; x += 16) envGroup.add(makeLamp(x, 8, true), makeTree(x - 5, 22, 1.15, "pine"), makeFlowerBed(x + 4, 18, 0xc084fc));
    for (const [gx, gz, gh] of [[20, -20, 3.2], [-10, -8, 0], [28, -16, 3.2]]) {
      const ghM = makeGhost(); ghM.position.set(gx, gh, gz); fxGroup.add(ghM);
      ghosts.push({ g: ghM, bx: gx, bz: gz, bh: gh, ph: gx });
    }
  } else if (theme === "monsoon") {
    envGroup.add(put(new THREE.Mesh(new THREE.BoxGeometry(126, 0.12, 76), new THREE.MeshStandardMaterial({ map: roadTex(true), roughness: 0.35 })), 0, 0, 0));
    const puddle = new THREE.Mesh(new THREE.PlaneGeometry(36, 14), new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.15, metalness: 0.45, transparent: true, opacity: 0.78 }));
    puddle.rotation.x = -Math.PI / 2; puddle.position.set(6, 0.09, 3); envGroup.add(puddle);
    envGroup.add(put(box(10, 0.25, 4.2, 0x334155, 0.7), -16, 3.4, -14));
    for (const sx of [-20, -12]) envGroup.add(put(box(0.35, 3.4, 0.35, 0x475569), sx, 1.7, -14));
    const mClk = put(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.18, 16), pbr(0x1e293b)), -16, 2.75, -12.1);
    mClk.rotation.x = Math.PI / 2; envGroup.add(mClk);
    envGroup.add(put(new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({ map: signTex("#0f172a", "#f8fafc", "3:14", "") })), -16, 2.75, -11.98));
    envGroup.add(put(box(3.2, 0.45, 0.9, 0x5d4037), -16, 0.35, -13.5), put(box(0.85, 0.55, 0.38, 0x795548), -15.4, 0.85, -13.5));
    const pole = put(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 6.2, 8), pbr(0x64748b)), 14, 2.5, -6);
    pole.rotation.z = 0.55; envGroup.add(pole);
    const spark = put(new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a })), 9, 0.28, -2);
    envGroup.add(spark); animProps.push({ kind: "spark", mesh: spark });
    for (let x = -46; x <= 46; x += 18) envGroup.add(makeLamp(x, -14), makeTree(x + 6, 20, 1.1, "pine"));
    const count = 650, pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - 0.5) * 90; pos[i * 3 + 1] = Math.random() * 18; pos[i * 3 + 2] = (Math.random() - 0.5) * 60; }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.Points(rg, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.16, transparent: true, opacity: 0.75 }));
    envGroup.add(rain); animProps.push({ kind: "rain", mesh: rain });
  }
}

function hideObj(o) { if (o.m) o.m.visible = false; if (o.tag) o.tag.visible = false; }
function directCrowd(sc) { if (sc && sc.crowd3.length && sc.crowdRunner < 0) { sc.crowdRunner = 0; sc.crowdRunT = 0; } }

function movePlayer(dt) {
  const ix = held("KeyD") + held("ArrowRight") - held("KeyA") - held("ArrowLeft");
  const iy = held("KeyS") + held("ArrowDown") - held("KeyW") - held("ArrowUp");
  moving = !!(ix || iy); if (!moving) return;
  sprinting = !!(held("ShiftLeft") || held("ShiftRight"));
  const yaw = fp ? fpYaw : cam3.yaw;
  const mx = -Math.sin(yaw) * -iy + Math.cos(yaw) * ix, mz = -Math.cos(yaw) * -iy - Math.sin(yaw) * ix;
  const m = Math.hypot(mx, mz) || 1, sp = (sprinting ? 380 : 230) * dt;
  const nx = Math.min(BND[2], Math.max(BND[0], P.x + mx / m * sp));
  const ny = Math.min(BND[3], Math.max(BND[1], P.y + mz / m * sp));
  if (!blocked(nx, P.y)) P.x = nx;
  if (!blocked(P.x, ny)) P.y = ny;
  P.h = elevationAt(P.x, P.y, P.h || 0);
  if (!fp) face = Math.atan2(mx, mz);
}

function fpLook(p, targetPos) {
  const v = targetPos || (run && run.lv ? run.lv.pos : [P.x, P.y - 40]);
  fpYaw = Math.atan2(-(v[0] - P.x), -(v[1] - P.y)); fpPitch = p;
}
function setFP(on) {
  fp = on; $("view").classList.toggle("fp", on); camera.fov = on ? 70 : 52; camera.updateProjectionMatrix();
  if (pl) pl.visible = !on;
  hands.forEach(h => { h.visible = on; });
  if (on && run && run.lv) fpLook(-0.35, run.lv.pos);
}

function update3D(dt) {
  if (!renderer) return;
  const t = clock, [px, pz] = w3(P.x, P.y), ph = P.h || 0;
  const cprActive = run && run.phase === "steps" && run.step && run.step.t === "cpr";
  const onStairs = sceneStairs.some(st => P.x >= st.x1 && P.x <= st.x2 && P.y >= st.y1 && P.y <= st.y2);
  walkT += moving ? dt * (sprinting ? 14 : 9.5) : 0;

  if (sunLight && sunLight.target) {
    sunLight.position.set(px + 16, ph + 32, pz + 20);
    sunLight.target.position.set(px, ph, pz);
  }
  if (fireflies) {
    const arr = fireflies.geometry.attributes.position.array;
    for (let i = 1; i < arr.length; i += 3) arr[i] += Math.sin(t * 2 + i) * dt * 0.25;
    fireflies.geometry.attributes.position.needsUpdate = true;
  }

  let insideRoom = "";
  for (const rm of sceneRooms) {
    const inside = P.x >= rm.x1 && P.x <= rm.x2 && P.y >= rm.y1 && P.y <= rm.y2 && ph >= rm.h0 - 0.3 && ph < rm.h1 + 0.5;
    if (inside) insideRoom = rm.name;
    const hideAbove = P.x >= rm.x1 && P.x <= rm.x2 && P.y >= rm.y1 && P.y <= rm.y2 && ph < rm.h1 + 0.5;
    const tgtOp = hideAbove ? 0.0 : 0.94;
    rm.roofMat.opacity += (tgtOp - rm.roofMat.opacity) * Math.min(1, dt * 8);
    rm.roof.visible = rm.roofMat.opacity > 0.04;
  }
  if (insideRoom !== currentRoomName) {
    currentRoomName = insideRoom;
    if (typeof onRoomChange === "function") onRoomChange(insideRoom);
  }

  for (const r of roamers) {
    r.x += r.dir * r.sp * dt;
    if (r.x > r.maxX) { r.x = r.maxX; r.dir = -1; }
    if (r.x < r.minX) { r.x = r.minX; r.dir = 1; }
    r.ph += dt * 7.5;
    const [rx, rz] = w3(r.x, r.y);
    r.g.position.set(rx, 0, rz);
    r.g.rotation.y = r.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    animateWalk(r.g, r.ph, 0.85, false);
  }

  if (ghosts.length) {
    hemi.intensity = 0.72 - (Math.random() < 0.05 ? 0.18 : 0);
    for (const gh of ghosts) {
      gh.g.position.x = gh.bx + Math.sin(t * 0.9 + gh.ph) * 2.5;
      gh.g.position.y = gh.bh + 0.15 + Math.sin(t * 2.4 + gh.ph) * 0.14;
      gh.g.rotation.y = Math.atan2(px - gh.g.position.x, pz - gh.g.position.z);
    }
    if (run && run.phase === "explore" && !paused) {
      scareCooldown -= dt;
      if (scareCooldown <= 0) {
        scareCooldown = 16 + Math.random() * 14;
        if (typeof triggerGhostScare === "function") triggerGhostScare();
      }
    }
  }

  if (pl) {
    if (cprActive) {
      const [vx, vz] = w3(run.lv.pos[0], run.lv.pos[1]), vh = run.lv.h || 0;
      pl.visible = true; hands.forEach(h => { h.visible = false; });
      pl.position.set(px, vh - 0.18, pz); pl.rotation.y = Math.atan2(vx - px, vz - pz);
      pl.legs.forEach(l => { l.rotation.x = -1.45; l.knee.rotation.x = 2.1; });
      pl.body.rotation.x = 0.42 + fx.pulse * 0.14;
      pl.body.position.y = 0.60 - fx.pulse * 0.08;
      pl.arms[0].rotation.x = pl.arms[1].rotation.x = -0.92 - fx.pulse * 0.16;
      pl.arms[0].elbow.rotation.x = pl.arms[1].elbow.rotation.x = -0.22;
      pl.arms[0].rotation.z = 0.24; pl.arms[1].rotation.z = -0.24;
    } else {
      pl.visible = !fp; hands.forEach(h => { h.visible = fp; });
      pl.position.set(px, ph + (fx.kneel ? -0.18 : 0), pz); pl.rotation.y = face;
      if (fx.kneel) {
        pl.legs.forEach(l => { l.rotation.x = -1.45; l.knee.rotation.x = 2.1; });
        pl.arms[0].rotation.x = pl.arms[1].rotation.x = -1.1;
        pl.body.position.y = 0.62 - fx.pulse * 0.07;
      } else if (moving) {
        animateWalk(pl, walkT, sprinting ? 1.25 : 1.0, onStairs);
      } else {
        const br = Math.sin(t * 2.1) * 0.015;
        pl.legs.forEach(l => { l.rotation.x *= 0.85; l.knee.rotation.x *= 0.85; });
        pl.arms[0].rotation.x = Math.sin(t * 1.4) * 0.04; pl.arms[1].rotation.x = -Math.sin(t * 1.4) * 0.04;
        pl.arms[0].elbow.rotation.x = pl.arms[1].elbow.rotation.x = -0.18;
        pl.arms[0].rotation.z = pl.arms[1].rotation.z = 0;
        pl.body.rotation.x = 0; pl.body.rotation.y = 0; pl.pelvis.rotation.y = 0;
        pl.body.position.y = 0.64 + br;
        pl.head.rotation.y = Math.sin(t * 0.7) * 0.12;
      }
      if (fx.shout > 0) pl.arms[0].rotation.x = pl.arms[1].rotation.x = -2.5;
    }
  }

  for (const v of movingVehicles) {
    v.g.position.x += v.dir * v.speed * dt;
    if (v.dir > 0 && v.g.position.x > v.max) v.g.position.x = v.min;
    if (v.dir < 0 && v.g.position.x < v.min) v.g.position.x = v.max;
  }
  for (const a of animProps) {
    if (a.kind === "steam") { a.mesh.position.y = a.baseY + ((t * 0.9) % 1.4); a.mesh.material.opacity = 0.55 * (1 - ((t * 0.9) % 1.4) / 1.4); }
    else if (a.kind === "beacon") a.mesh.material.color.setHex(Math.floor(t * 4) % 2 ? 0x38bdf8 : 0xef4444);
    else if (a.kind === "flicker") a.mesh.visible = Math.random() > 0.06;
    else if (a.kind === "spark") a.mesh.material.opacity = 0.25 + 0.75 * Math.abs(Math.sin(t * 14));
    else if (a.kind === "sway") a.mesh.rotation.z = Math.sin(t * 1.2 + a.phase) * 0.032;
    else if (a.kind === "rain") {
      const arr = a.mesh.geometry.attributes.position.array;
      for (let i = 1; i < arr.length; i += 3) { arr[i] -= dt * 12; if (arr[i] < 0) arr[i] = 18; }
      a.mesh.geometry.attributes.position.needsUpdate = true;
    }
  }

  for (const k of sceneKits) {
    k.mesh.visible = !k.collected; k.tag.visible = !k.collected && Math.abs(ph - k.h) < 1.4;
    if (!k.collected) {
      k.mesh.rotation.y += dt * 1.2;
      k.tag.material.opacity = Math.max(0.25, Math.min(1, (220 - Math.hypot(P.x - k.kit.x, P.y - k.kit.y)) / 90));
    }
  }
  for (const n of sceneNpcs) {
    const distP = Math.hypot(P.x - n.x, P.y - n.y);
    n.tag.visible = distP < 140 && Math.abs(ph - n.h) < 1.4;
    n.g.rotation.y = Math.atan2(P.x - n.x, P.y - n.y);
    n.g.body.position.y = 0.64 + Math.sin(t * 2.2 + n.x) * 0.015;
  }
  for (const pr of sceneProps) {
    const distP = Math.hypot(P.x - pr.x, P.y - pr.y);
    pr.tag.visible = (!run || run.phase === "explore") && distP < 140 && Math.abs(ph - pr.h) < 1.4;
  }

  for (const sc of sceneCases) {
    const lv = sc.lv, pose = POSE[lv.id] || "faint", [vx, vz] = w3(lv.pos[0], lv.pos[1]), vh = sc.h;
    if (!sc.solved && Math.hypot(P.x - lv.pos[0], P.y - lv.pos[1]) < 260 && Math.abs(ph - vh) < 1.4) sc.seen = true;
    const isActive = run && run.lv && run.lv.id === lv.id;
    const lying = !sc.solved && ((sc.seen && pose === "faint") || pose === "shake" || (isActive && run.step && run.step.t === "cpr"));
    const tgtFall = sc.solved ? 0 : (lying ? 1 : 0);
    sc.vic.fall += (tgtFall - sc.vic.fall) * Math.min(1, dt * 1.8);
    sc.vic.rotation.x = -sc.vic.fall * Math.PI / 2;
    const chestBump = (isActive && cprActive) ? -fx.pulse * 0.04 : (lying ? Math.sin(t * 2.6) * 0.012 : 0);
    sc.vic.position.y = vh + sc.vic.fall * 0.24 + chestBump;
    sc.vic.rotation.z = lying ? 0.06 : 0;
    sc.vic.arms.forEach((a, idx) => { a.rotation.x = lying ? -0.35 : 0; a.rotation.z = lying ? (idx ? -0.35 : 0.35) : 0; });
    if (!sc.solved && sc.vic.fall < 0.3) {
      if (pose === "throat") { sc.vic.arms.forEach(a => { a.rotation.x = -2.2; a.elbow.rotation.x = -1.1; }); sc.vic.head.rotation.y = Math.sin(t * 5) * 0.2; }
      if (pose === "hurt") { sc.vic.arms[1].rotation.x = -1.3; sc.vic.arms[1].elbow.rotation.x = -0.9; sc.vic.body.rotation.x = 0.2; }
      if (pose === "sway") sc.vic.body.rotation.z = Math.sin(t * 2.2) * 0.12;
    }
    if (!sc.solved && pose === "shake" && sc.vic.fall >= 0.85) sc.vic.arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 36 + i) * 0.4; });

    sc.crowd3.forEach((c, i) => {
      if (i === sc.crowdRunner && sc.crowdRunT < 3.5) {
        sc.crowdRunT += dt; c.position.z -= dt * 2.8; c.rotation.y = Math.PI;
        animateWalk(c, sc.crowdRunT * 10, 1.2, false);
      } else c.arms[1].rotation.x = (sc.crowdRunner < 0 && Math.sin(t * 3 + i) > 0.72) ? -2.2 : 0;
    });

    if (isActive) {
      sc.vtag.visible = run.phase === "steps" && !cprActive;
      sc.objs.forEach((o, i) => {
        if (!o.m || !o.m.visible) return;
        const held_ = carry === o, [ox, oz] = w3(o.x, o.y), d = Math.hypot(px - ox, pz - oz), near = !held_ && d < 2.2;
        if (held_) o.m.position.set(px + Math.sin(face) * 0.45, ph + (fp ? 1.05 : 1.2), pz + Math.cos(face) * 0.45);
        else o.m.position.set(ox, o.h + 0.08 + (near ? 0.08 * Math.sin(t * 4) + 0.08 : 0), oz);
        o.tag.visible = !held_; o.tag.position.set(ox, o.h + 1.15 + i * 0.3, oz); o.tag.material.opacity = Math.max(0, Math.min(1, (14 - d) / 4));
        if (near !== o.near) { o.near = near; updateTag(o.tag, OBJ[o.id].label, near ? "E" : ""); }
      });
    } else {
      sc.vtag.visible = sc.solved && Math.abs(ph - vh) < 1.4;
      sc.objs.forEach(o => { if (o.tag) o.tag.visible = false; });
    }
  }

  if (run && run.lv && run.phase === "steps") {
    const [vx, vz] = w3(run.lv.pos[0], run.lv.pos[1]), vh = run.lv.h || 0;
    beam.visible = !cprActive; beam.position.set(vx, vh + 2.8, vz); beam.material.opacity = 0.16 + 0.05 * Math.sin(t * 2.2);
    ring.visible = !!run.hl && !cprActive;
    if (run.hl) {
      const [hx, hz] = w3(run.hl[0], run.hl[1]); const scR = 1 + 0.06 * Math.sin(t * 3);
      ring.position.set(hx, vh + 0.14, hz); ring.scale.set(scR, scR, 1);
    }
  } else { beam.visible = ring.visible = false; }

  let tx, ty, tz, lx, ly, lz;
  if (cprActive) {
    const [vx, vz] = w3(run.lv.pos[0], run.lv.pos[1]), vh = run.lv.h || 0;
    const dx = vx - px, dz = vz - pz, len = Math.hypot(dx, dz) || 1;
    tx = px - (dx / len) * 0.75 + (-dz / len) * 1.9; ty = vh + 1.65; tz = pz - (dz / len) * 0.75 + (dx / len) * 1.9;
    lx = (px + vx) / 2; ly = vh + 0.32; lz = (pz + vz) / 2;
  } else if (fp) {
    face = fpYaw + Math.PI;
    camera.position.set(px, ph + 1.42 - (fx.kneel ? 0.65 : 0) + (moving ? Math.sin(walkT) * 0.03 : 0), pz);
    camera.rotation.set(fpPitch, fpYaw, 0);
    hands[0].position.y = hands[1].position.y = -0.34 - fx.pulse * 0.14;
    renderer.render(scene, camera); drawMini(); return;
  } else {
    tx = px + Math.sin(cam3.yaw) * Math.cos(cam3.pitch) * cam3.dist;
    ty = ph + Math.sin(cam3.pitch) * cam3.dist + 1.45;
    tz = pz + Math.cos(cam3.yaw) * Math.cos(cam3.pitch) * cam3.dist;
    lx = px; ly = ph + 1.45; lz = pz;
  }
  const sLerp = camSmooth.ready ? Math.min(1, dt * 10) : 1;
  camSmooth.ready = true;
  camSmooth.x += (tx - camSmooth.x) * sLerp; camSmooth.y += (ty - camSmooth.y) * sLerp; camSmooth.z += (tz - camSmooth.z) * sLerp;
  camSmooth.lx += (lx - camSmooth.lx) * sLerp; camSmooth.ly += (ly - camSmooth.ly) * sLerp; camSmooth.lz += (lz - camSmooth.lz) * sLerp;
  camera.position.set(camSmooth.x, camSmooth.y, camSmooth.z);
  camera.lookAt(camSmooth.lx, camSmooth.ly, camSmooth.lz);
  renderer.render(scene, camera);
  drawMini();
}

function drawMini() {
  const c = $("mini"), g = c.getContext("2d"), kx = c.width / W, ky = c.height / H;
  g.fillStyle = "#18283b"; g.fillRect(0, 0, c.width, c.height);
  for (const st of sceneStairs) {
    g.fillStyle = "rgba(251, 191, 36, 0.55)";
    g.fillRect(st.x1 * kx, st.y1 * ky, (st.x2 - st.x1) * kx, (st.y2 - st.y1) * ky);
  }
  for (const rm of sceneRooms) {
    g.fillStyle = "rgba(214, 178, 140, 0.25)"; g.strokeStyle = "rgba(254, 240, 199, 0.6)";
    g.fillRect(rm.x1 * kx, rm.y1 * ky, (rm.x2 - rm.x1) * kx, (rm.y2 - rm.y1) * ky);
    g.strokeRect(rm.x1 * kx, rm.y1 * ky, (rm.x2 - rm.x1) * kx, (rm.y2 - rm.y1) * ky);
  }
  for (const k of sceneKits) if (!k.collected) {
    g.fillStyle = "#fbbf24"; g.beginPath(); g.arc(k.kit.x * kx, k.kit.y * ky, 3.2, 0, 7); g.fill();
  }
  const hasAedGear = typeof profile !== "undefined" && profile.gear.includes("aedkey");
  for (const sc of sceneCases) {
    const active = run && run.lv && run.lv.id === sc.lv.id && run.phase === "steps";
    if (active || sc.solved || hasAedGear) {
      g.fillStyle = sc.solved ? "#34d399" : "#fb923c";
      g.beginPath(); g.arc(sc.lv.pos[0] * kx, sc.lv.pos[1] * ky, active ? 4.5 : 3.0, 0, 7); g.fill();
    }
  }
  g.fillStyle = "#38bdf8"; g.beginPath(); g.arc(P.x * kx, P.y * ky, 3.8, 0, 7); g.fill();
}

function fpSpot(v) {
  for (const [dx, dy] of [[-26, 0], [26, 0], [0, 26], [0, -26]]) {
    const x = Math.min(BND[2], Math.max(BND[0], v[0] + dx)), y = Math.min(BND[3], Math.max(BND[1], v[1] + dy));
    if (!blocked(x, y)) return [x, y];
  }
  return [v[0] - 26, v[1]];
}
