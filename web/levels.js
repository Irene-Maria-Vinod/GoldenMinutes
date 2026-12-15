"use strict";
const OBJ = {
  water:         { label: "Cup of water",       trap: "Water does not help here and can choke someone who is unwell or unresponsive." },
  cloth:         { label: "Clean cloth" },
  turmeric:      { label: "Turmeric jar",       trap: "Powders do not stop bleeding and can cause infection. Press firmly with a clean cloth." },
  coffee:        { label: "Coffee powder",      trap: "Coffee powder does not stop bleeding and can cause infection." },
  ice:           { label: "Raw ice cube",       trap: "Direct ice damages burnt skin further. Use cool running water." },
  toothpaste:    { label: "Toothpaste",         trap: "Toothpaste traps heat in burns and risks infection. Use cool running water." },
  juice:         { label: "Sugary fruit juice" },
  insulin:       { label: "Insulin pen",        trap: "Insulin drops blood sugar further. This person needs sugar right away." },
  diet:          { label: "Sugar-free drink",   trap: "A sugar-free drink will not raise low blood sugar." },
  spoon:         { label: "Metal spoon",        trap: "Never put anything in the mouth during a seizure. It can break teeth or block breathing." },
  jacket:        { label: "Folded jacket" },
  pills:         { label: "Painkillers",        trap: "Painkillers do not cool heat stroke. Move to shade and cool with water." },
  inhaler:       { label: "Reliever inhaler" },
  knife:         { label: "Pocket knife",       trap: "Never cut a snake bite. It worsens tissue damage and infection." },
  rope:          { label: "Tight rope",         trap: "A tight tourniquet can cut off blood flow and damage the limb." },
  aspirin:       { label: "Aspirin tablet",     trap: "Do not give aspirin for a suspected stroke — if it is a brain bleed, aspirin worsens bleeding." },
  epipen:        { label: "EpiPen auto-injector" },
  antihistamine: { label: "Mild allergy pill",  trap: "Oral tablets act far too slowly for severe anaphylaxis. Use an EpiPen and call 108." },
  splint:        { label: "Padded splint" },
  oil:           { label: "Massage oil",        trap: "Never massage or pull a suspected fracture. Keep it still and padded." },
  lifebuoy:      { label: "Lifebuoy ring" },
  saline:        { label: "Clean water bottle" },
  eyedrops:      { label: "Cosmetic eye drops", trap: "Chemical splashes need continuous flushing with plenty of clean water." },
  soap:          { label: "Antiseptic soap" },
  chilli:        { label: "Chilli paste",       trap: "Applying chilli or turmeric to a dog bite causes infection and does not prevent rabies." },
  icepack:       { label: "Wrapped cold pack" },
  balm:          { label: "Hot muscle balm",    trap: "Heat balm increases swelling on a fresh sprain. Use a wrapped cold pack instead." },
};

const OUTFITS = [
  { id: "citizen",   name: "Casual Citizen",        cost: 0,   shirt: 0x2e8b80, pants: 0x263542, accent: 0x2e8b80, coat: false, vest: false, steth: false, desc: "Everyday Bengaluru responder look." },
  { id: "student",   name: "Campus First-Aider",    cost: 50,  shirt: 0x3b5b8c, pants: 0x242c38, accent: 0xd96464, coat: false, vest: false, steth: false, desc: "University volunteer hoodie with first-aid armband." },
  { id: "warden",    name: "Safety Volunteer",      cost: 90,  shirt: 0x2c4052, pants: 0x222c36, accent: 0xd9e83a, coat: false, vest: true,  steth: false, desc: "High-visibility reflective vest for busy roads." },
  { id: "paramedic", name: "108 Paramedic Scrubs",  cost: 150, shirt: 0x1f7a70, pants: 0x184e4a, accent: 0xf4f8fa, coat: false, vest: false, steth: true,  desc: "Official EMS teal scrubs with stethoscope." },
  { id: "rescue",    name: "Monsoon Rescue Parka",  cost: 180, shirt: 0xd96b27, pants: 0x212d38, accent: 0xf6cf7e, coat: false, vest: true,  steth: false, desc: "Weatherproof high-contrast rescue gear." },
  { id: "doctor",    name: "Emergency Physician",   cost: 220, shirt: 0x2b7a78, pants: 0x243442, accent: 0xf4f7f9, coat: true,  vest: false, steth: true,  desc: "White clinical coat over scrubs with stethoscope." },
];

const GEAR = [
  { id: "pouch",     name: "Pocket First-Aid Pouch", cost: 50,  desc: "+15 seconds extra time on every emergency." },
  { id: "oximeter",  name: "Digital Pulse Oximeter", cost: 80,  desc: "Reveals a clinical hint during choice steps." },
  { id: "metronome", name: "CPR Rhythm Pro",         cost: 100, desc: "Widens target CPR zone (95-125/min) & boosts recovery +25%." },
  { id: "aedkey",    name: "AED Locator Beacon",     cost: 120, desc: "Shows undiscovered cases on minimap & +15 coins on AED rescues." },
  { id: "traumakit", name: "Trauma & Burn Gel Kit",  cost: 140, desc: "Cuts steady-hold time (bleeding, burns, dog bite, nosebleed) by 30%." },
  { id: "epipack",   name: "Glucose & Epi Pack",     cost: 150, desc: "Reduces mistake penalty from -10 s to -6 s & +25 rescue coins." },
];

const RANKS = [
  { min: 0,    title: "Rookie Bystander" },
  { min: 2,    title: "Alert Citizen" },
  { min: 5,    title: "First-Aid Volunteer" },
  { min: 10,   title: "Bengaluru Responder" },
  { min: 16,   title: "Senior Paramedic" },
  { min: 22,   title: "Golden Minutes Hero" },
];

// Step types: choice, call, use, hold, bt, cpr, aed, fast, breathe
const LEVELS = [
  { id: "collapse", name: "Cardiac Collapse", place: "MG Road Mall (2nd Floor Food Court)", pos: [1760, 575], h: 3.2, limit: 150,
    alert: "A shopper has collapsed inside MG Road Shopping Mall!",
    crowd: ["Give him water!", "Make him sit up!", "He's just tired!"],
    objects: [["water", 1580, 610]],
    steps: [
      { t: "choice", q: "You reach him in the mall atrium. First move?", hint: "Scene safety, then tap and shout.", o: [
        ["Check area safety, tap shoulders and shout: 'Are you okay?'", 1],
        ["Splash water on his face", 0, "Water cannot wake someone in cardiac arrest and risks choking."],
        ["Pull him upright onto a bench", 0, "Keep him flat on his back if unresponsive."]] },
      { t: "call", q: "No response & no normal breathing. Call 112 / 108 and direct someone to grab the mall AED!" },
      { t: "cpr", secs: 22 },
      { t: "aed", q: "The mall AED has arrived! Place both pads on the chest and analyze rhythm." },
    ], end: "AED shock + immediate CPR kept blood flowing until paramedics took over." },

  { id: "heartattack", name: "Heart Attack", place: "Inside Namma Metro Purple Coach", pos: [1620, 385], h: 2.6, limit: 115,
    alert: "A commuter inside the Namma Metro coach is clutching his chest!",
    crowd: ["Walk it off at the next station!", "Give him ice water!"],
    objects: [["water", 1420, 385]],
    steps: [
      { t: "choice", q: "He is awake with crushing chest pain and sweating.", hint: "W-position reduces strain on the heart.", o: [
        ["Seat him comfortably (knees bent, leaning back), loosen tight collar", 1],
        ["Make him walk around the coach", 0, "Physical exertion worsens heart muscle damage."]] },
      { t: "call", q: "Call 108 and alert Metro staff at the next platform." },
      { t: "breathe", q: "Keep him calm with slow steady breathing while paramedics meet the train.", cycles: 2 },
    ], end: "Metro staff met the 108 ambulance right at the platform doors." },

  { id: "helmet", name: "Road Accident (Helmet Rule)", place: "MG Road Boulevard", pos: [860, 1080], limit: 110,
    alert: "A scooter rider skidded near the crossing — he's wearing a full-face helmet!",
    crowd: ["Pull his helmet off right away!", "Lift him onto the footpath!"],
    objects: [],
    steps: [
      { t: "choice", q: "He is groaning and breathing normally, with neck pain.", hint: "Removing a helmet improperly can worsen spinal injury.", o: [
        ["Leave the helmet ON, only open the visor to check breathing", 1],
        ["Pull his helmet off immediately", 0, "Never remove a rider's helmet unless their airway is blocked or they stop breathing."],
        ["Carry him to the pavement by his arms", 0, "Moving a spine-injured patient can cause paralysis."]] },
      { t: "call", q: "Call 108 / 112 and keep traffic clear." },
      { t: "hold", q: "Hold H to gently steady his head and helmet inline until ambulance arrives.", secs: 7,
        strict: "Keep his head and neck completely still until paramedics take over." },
    ], end: "Inline stabilization prevented spinal damage until 108 arrived." },

  { id: "seizure", name: "Seizure", place: "MG Road Plaza", pos: [560, 640], limit: 110,
    alert: "A visitor near the plaza is having a seizure!",
    crowd: ["Hold him down!", "Put a spoon in his mouth!"],
    objects: [["spoon", 720, 560], ["jacket", 430, 720]],
    steps: [
      { t: "choice", q: "What do you do first?", hint: "Clear hazards and note the start time.", o: [
        ["Clear hard objects away and note the exact time", 1],
        ["Hold him down tightly", 0, "Restraining causes injury. Protect his head instead."]] },
      { t: "use", q: "Cushion his head. Pick up the right item and press E.", ok: ["jacket"] },
      { t: "call", q: "It has lasted over 5 minutes. Call 108." },
      { t: "choice", q: "Shaking stops and he is breathing.", hint: "Keep airway clear.", o: [
        ["Turn him onto his side in recovery position", 1],
        ["Give him water immediately", 0, "Never give drinks while drowsy after a seizure."]] },
    ], end: "He rested safely on his side until the ambulance arrived." },

  { id: "stroke", name: "Stroke (FAST)", place: "Inside BMTC Bus 500D", pos: [1580, 340], h: 0.45, limit: 115,
    alert: "A passenger on BMTC Bus 500D suddenly has a drooping face and slurred words!",
    crowd: ["She's just sleepy!", "Give her an aspirin!"],
    objects: [["aspirin", 1300, 320], ["water", 1420, 380]],
    steps: [
      { t: "fast", q: "Perform a quick F-A-S-T Stroke Check on the passenger." },
      { t: "call", q: "Stroke confirmed! Call 108 and ask the bus driver to pull over." },
      { t: "choice", q: "What critical detail must you report to the 108 stroke team?", hint: "Clot treatment depends on exact onset time.", o: [
        ["The exact time symptoms began (last seen normal)", 1],
        ["Give aspirin just in case", 0, "Never give aspirin for stroke — it could be a brain bleed."]] },
    ], end: "Bus stopped safely and 108 rushed her within the golden stroke window." },

  { id: "asthma", name: "Asthma Attack", place: "BMTC Bus Stop Shelter", pos: [640, 760], limit: 95,
    alert: "A commuter at the bus shelter is wheezing and struggling for breath!",
    crowd: ["Lie her flat on the bench!"],
    objects: [["inhaler", 820, 680]],
    steps: [
      { t: "choice", q: "How should you position her?", hint: "Upright posture opens the lungs.", o: [
        ["Sit her upright, leaning slightly forward", 1],
        ["Lie her flat", 0, "Lying flat restricts breathing."]] },
      { t: "use", q: "Fetch her blue reliever inhaler and press E.", ok: ["inhaler"] },
      { t: "breathe", q: "Guide her through calm, slow breaths while the inhaler works.", cycles: 2 },
    ], end: "Slow breathing and her reliever inhaler restored normal airflow." },

  { id: "burn", name: "Scald Burn", place: "Indiranagar Cafe (2nd Floor Kitchen)", pos: [1660, 420], h: 3.2, limit: 95,
    alert: "Boiling water spilled onto a chef's forearm in the kitchen!",
    crowd: ["Put toothpaste on it!", "Rub raw ice on it!"],
    objects: [["ice", 1470, 380], ["toothpaste", 1790, 510]],
    steps: [
      { t: "choice", q: "Best immediate action for a scald burn?", hint: "Cool running water removes trapped heat.", o: [
        ["Hold under cool running tap water", 1],
        ["Put toothpaste on it", 0, "Toothpaste traps heat and risks infection."],
        ["Press raw ice onto the skin", 0, "Ice damages burnt tissue further."]] },
      { t: "hold", q: "Hold H at the sink to cool continuously (represents 20 minutes).", secs: 8,
        strict: "Stopping early lets heat go deeper into tissue." },
      { t: "choice", q: "After cooling:", hint: "Clean non-stick cover without popping blisters.", o: [
        ["Cover loosely with clean cling film or sterile non-stick dressing", 1],
        ["Pop the blisters", 0, "Blisters protect healing skin."]] },
    ], end: "Burn cooled thoroughly and protected from infection." },

  { id: "anaphylaxis", name: "Severe Allergic Reaction", place: "Indiranagar Cafe Dining", pos: [1040, 440], limit: 95,
    alert: "A diner's lips are swelling and her voice is hoarse after eating nuts!",
    crowd: ["Give a mild allergy pill!", "Wait 20 minutes!"],
    objects: [["antihistamine", 1200, 360], ["epipen", 890, 520]],
    steps: [
      { t: "choice", q: "Lip swelling + hoarse voice = anaphylaxis. What first?", hint: "Epinephrine reverses airway swelling fast.", o: [
        ["Use her EpiPen on the outer mid-thigh and call 108", 1],
        ["Give a mild allergy tablet and water", 0, "Tablets act far too slowly for airway swelling."]] },
      { t: "use", q: "Pick up the EpiPen auto-injector and press E.", ok: ["epipen"] },
      { t: "call", q: "Call 108 — hospital monitoring is always needed after epinephrine." },
    ], end: "EpiPen injected cleanly and ambulance arrived." },

  { id: "gasleak", name: "Kitchen Gas Leak", place: "Indiranagar Bakery Backroom", pos: [480, 920], limit: 90,
    alert: "Strong LPG smell in the backroom — a worker feels dizzy!",
    crowd: ["Turn on the exhaust fan switch!", "Light a match to check!"],
    objects: [],
    steps: [
      { t: "choice", q: "You smell heavy cooking gas inside. First action?", hint: "Any electric spark can ignite gas!", o: [
        ["DO NOT touch light/fan switches — shut the gas regulator and open doors/windows", 1],
        ["Flip the wall exhaust fan switch ON", 0, "Flipping an electric switch creates a spark that can cause an explosion!"]] },
      { t: "choice", q: "The worker is dizzy from fumes.", hint: "Fresh air clears inhaled gas.", o: [
        ["Help them outside into fresh open air and loosen tight clothing", 1],
        ["Let them rest inside the backroom", 0, "Gas fumes linger low in closed rooms."]] },
      { t: "call", q: "Call 108 / 101 fire emergency from outside." },
    ], end: "Area ventilated safely without sparks and worker recovered in fresh air." },

  { id: "bleeding", name: "Heavy Bleeding", place: "Whitefield Workshop Bay", pos: [1640, 440], limit: 95,
    alert: "A technician cut his forearm deeply and blood is spurting!",
    crowd: ["Put turmeric on it!", "Pour coffee powder!"],
    objects: [["turmeric", 1440, 360], ["cloth", 1810, 520], ["coffee", 1480, 560]],
    steps: [
      { t: "call", q: "Call 108 immediately for heavy bleeding." },
      { t: "use", q: "Grab the clean cloth and press E to pack the wound.", ok: ["cloth"] },
      { t: "hold", q: "Hold H firmly without peeking so a clot forms.", secs: 9,
        strict: "Lifting the cloth breaks the forming clot!" },
    ], end: "Steady pressure stopped the bleed until paramedics arrived." },

  { id: "fracture", name: "Broken Bone", place: "Whitefield Construction Yard", pos: [650, 1020], limit: 95,
    alert: "A site worker slipped off a step — his lower leg is swollen and bent!",
    crowd: ["Pull it straight!", "Massage it with warm oil!"],
    objects: [["oil", 840, 940], ["splint", 480, 1120]],
    steps: [
      { t: "choice", q: "Suspected fracture rule:", hint: "Never realign a broken bone in the field.", o: [
        ["Keep the limb completely still in the position found", 1],
        ["Pull the leg straight", 0, "Pulling risks severing blood vessels or nerves."],
        ["Massage it with oil", 0, "Massaging worsens fracture damage."]] },
      { t: "use", q: "Pick up the padded splint and press E to support it gently.", ok: ["splint"] },
      { t: "call", q: "Call 108 for safe stretcher transport." },
    ], end: "Leg immobilized without movement until ambulance arrived." },

  { id: "chemical", name: "Chemical Eye Splash", place: "Whitefield Lab (2nd Floor Mezzanine)", pos: [990, 430], h: 3.2, limit: 90,
    alert: "Cleaning solvent splashed into a lab worker's eye!",
    crowd: ["Rub his eye!", "Use cosmetic eye drops!"],
    objects: [["eyedrops", 1150, 360], ["saline", 840, 520]],
    steps: [
      { t: "use", q: "Grab the clean water bottle and press E to begin eye irrigation.", ok: ["saline"] },
      { t: "hold", q: "Hold H to flush continuously from the inner corner outward.", secs: 8,
        strict: "Keep flushing steadily — chemical burns worsen quickly if stopped early." },
      { t: "call", q: "Call 108 / arrange urgent ophthalmology care." },
    ], end: "Continuous irrigation diluted the chemical safely." },

  { id: "choking", name: "Choking", place: "Jayanagar Chai Stall Plaza", pos: [720, 910], limit: 115,
    alert: "A customer at the tea stall is clutching his throat!",
    crowd: ["Give him water to swallow it!"],
    objects: [["water", 540, 960]],
    steps: [
      { t: "choice", q: "He is coughing loudly and forcefully.", hint: "Support an effective cough.", o: [
        ["Encourage him to keep coughing", 1],
        ["Give him water", 0, "Water can worsen an airway obstruction."]] },
      { t: "bt", q: "He suddenly stops coughing and cannot speak.", rounds: 2 },
      { t: "call", q: "He goes limp! Call 108 now." },
      { t: "cpr", secs: 20 },
    ], end: "Airway cleared and ambulance team arrived." },

  { id: "sugar", name: "Low Blood Sugar", place: "Inside Jayanagar Clinic", pos: [1620, 460], limit: 95,
    alert: "A diabetic visitor inside the clinic is trembling, sweaty, and confused!",
    crowd: ["Give him an insulin injection!"],
    objects: [["insulin", 1420, 380], ["diet", 1800, 400], ["juice", 1460, 570]],
    steps: [
      { t: "choice", q: "First check before giving food or drink:", hint: "Never pour liquid if someone cannot swallow.", o: [
        ["Confirm he is awake and can swallow safely", 1],
        ["Give an insulin shot", 0, "Insulin drops blood sugar dangerously lower."]] },
      { t: "use", q: "He can swallow. Pick the sugary fruit juice and press E.", ok: ["juice"] },
      { t: "choice", q: "What if he had become unconscious?", hint: "No oral liquids for unconscious patients.", o: [
        ["Place on his side and call 108 immediately — never force drinks", 1],
        ["Pour sugar water anyway", 0, "Liquids in an unconscious airway cause choking."]] },
    ], end: "Fast-acting sugar restored his alertness safely." },

  { id: "nosebleed", name: "Nosebleed", place: "Commercial Street Bazaar", pos: [1150, 860], limit: 85,
    alert: "A shopper in the warm market has a heavy nosebleed!",
    crowd: ["Tilt his head all the way back!"],
    objects: [],
    steps: [
      { t: "choice", q: "Correct posture for nosebleed:", hint: "Drain forward, not down the airway.", o: [
        ["Sit leaning forward and pinch the soft lower nose", 1],
        ["Tilt head far back", 0, "Blood runs down the throat causing nausea or choking."]] },
      { t: "hold", q: "Hold H to pinch steadily without checking.", secs: 8,
        strict: "Keep pinching for 10-15 minutes without letting go." },
    ], end: "Steady pressure clotted the nosebleed cleanly." },

  { id: "dogbite", name: "Dog Bite (Rabies Protocol)", place: "Commercial Street Side Alley", pos: [1680, 440], limit: 95,
    alert: "A passerby was bitten on the calf by a stray dog!",
    crowd: ["Rub chilli paste on it!", "Tie a cloth tight!"],
    objects: [["chilli", 1480, 360], ["soap", 1840, 520]],
    steps: [
      { t: "choice", q: "Most crucial first-aid step for any animal bite:", hint: "Washing with soap & running water drastically cuts rabies risk.", o: [
        ["Wash thoroughly with soap and running water for 15 minutes", 1],
        ["Apply chilli paste or turmeric", 0, "Chilli and powders trap bacteria and worsen infection."]] },
      { t: "use", q: "Pick up antiseptic soap and press E to wash the bite.", ok: ["soap"] },
      { t: "hold", q: "Hold H to flush continuously with soap and running water.", secs: 7,
        strict: "Keep washing thoroughly to clear virus particles." },
      { t: "choice", q: "Next step after washing:", hint: "Rabies is 100% preventable with timely vaccine.", o: [
        ["Visit a clinic right away for anti-rabies vaccination", 1],
        ["Wait a week to see if symptoms start", 0, "Once rabies symptoms appear it is fatal — vaccinate immediately."]] },
    ], end: "Thorough soap wash + urgent anti-rabies clinic referral saved the day." },

  { id: "fainting", name: "Fainting", place: "Cubbon Park Trail", pos: [620, 880], limit: 90,
    alert: "A jogger has fainted on the shaded Cubbon Park path!",
    crowd: ["Splash water on her!", "Pull her up to sit!"],
    objects: [["water", 820, 960]],
    steps: [
      { t: "choice", q: "She is breathing normally but limp.", hint: "Restore blood pressure to the brain.", o: [
        ["Lay her flat and gently elevate her legs", 1],
        ["Sit her upright immediately", 0, "Sitting keeps blood away from the brain."]] },
      { t: "call", q: "She is slow to wake. Call 108 for advice." },
      { t: "choice", q: "She wakes up:", hint: "Avoid standing suddenly.", o: [
        ["Rest flat, then sit up slowly and sip water", 1],
        ["Make her jog again right away", 0, "Standing abruptly can cause another faint."]] },
    ], end: "She recovered steadily with rest." },

  { id: "sprain", name: "Ankle Sprain (R.I.C.E.)", place: "Cubbon Park Library Steps", pos: [1180, 460], h: 0.45, limit: 90,
    alert: "A walker twisted his ankle badly on the library steps!",
    crowd: ["Rub hot muscle balm and walk on it!"],
    objects: [["balm", 990, 520], ["icepack", 1370, 520]],
    steps: [
      { t: "choice", q: "What protocol treats an acute sprain?", hint: "R-I-C-E: Rest, Ice, Compression, Elevation.", o: [
        ["Rest, wrapped cold pack (Ice), gentle Compression, Elevation", 1],
        ["Rub hot balm and massage hard", 0, "Heat and massage increase acute swelling and bleeding."]] },
      { t: "use", q: "Pick up the wrapped cold pack and press E.", ok: ["icepack"] },
      { t: "hold", q: "Hold H to cool and elevate the ankle.", secs: 6,
        strict: "Keep cooling steadily for 15-20 minutes." },
    ], end: "R.I.C.E. first aid minimized swelling and pain." },

  { id: "heat", name: "Heat Stroke", place: "Cubbon Park Lawn", pos: [1760, 860], limit: 95,
    alert: "A runner collapsed in the noon sun — skin is hot, dry, and red!",
    crowd: ["Just give him a painkiller!"],
    objects: [["pills", 1950, 780]],
    steps: [
      { t: "call", q: "Heat stroke is life-threatening. Call 108 immediately." },
      { t: "choice", q: "Immediate cooling move:", hint: "Shade + active cooling.", o: [
        ["Move into shade, loosen clothes, cool aggressively with water", 1],
        ["Leave in the sun with a painkiller", 0, "Painkillers do not lower core heat-stroke temperature."]] },
      { t: "hold", q: "Hold H to sponge/cool with plenty of cold water.", secs: 8,
        strict: "Keep cooling continuously until ambulance arrives." },
    ], end: "Rapid cooling brought his temperature down safely." },

  { id: "snakebite", name: "Snake Bite", place: "Cubbon Bamboo Grove", pos: [1180, 1260], limit: 95,
    alert: "A walker was bitten on the ankle near the bamboo grove!",
    crowd: ["Cut and suck out the venom!", "Tie a tight rope!"],
    objects: [["knife", 1380, 1320], ["rope", 980, 1200]],
    steps: [
      { t: "choice", q: "First priority after a snake bite:", hint: "Immobilization slows lymphatic venom spread.", o: [
        ["Keep them calm, reassured, and completely still", 1],
        ["Cut the bite and suck the venom", 0, "Cutting causes severe tissue damage and infection."]] },
      { t: "choice", q: "The ankle starts swelling:", hint: "Remove tight items before swelling traps them.", o: [
        ["Remove rings, shoes & anklets; splint the leg still", 1],
        ["Tie a tight tourniquet rope", 0, "Tight ropes cut off circulation and damage the limb."]] },
      { t: "call", q: "Call 108 for urgent antivenom hospital care." },
    ], end: "Calm immobilization got them to hospital safely for antivenom." },

  { id: "drowning", name: "Water Rescue / Drowning", place: "Ulsoor Lake Pier", pos: [1200, 720], h: 0.25, limit: 120,
    alert: "A swimmer is struggling near the Ulsoor Lake wooden pier!",
    crowd: ["Jump straight in after him!"],
    objects: [["lifebuoy", 920, 840]],
    steps: [
      { t: "choice", q: "Safest water rescue rule:", hint: "Reach or throw — don't become a second victim.", o: [
        ["Reach or throw a flotation ring from the solid pier", 1],
        ["Dive in immediately without flotation gear", 0, "A panicking swimmer can pull a rescuer underwater."]] },
      { t: "use", q: "Grab the lifebuoy ring on the pier and press E near the edge.", ok: ["lifebuoy"] },
      { t: "call", q: "He's on the pier unresponsive. Call 108!" },
      { t: "cpr", secs: 20 },
    ], end: "Safe pier rescue + immediate CPR revived him until 108 arrived." },

  { id: "panic", name: "Panic Attack", place: "Victoria Hospital (2nd Floor Haunted Ward)", pos: [1640, 360], h: 3.2, limit: 90,
    alert: "A visitor in the flickering hospital corridor is hyperventilating after seeing a shadow!",
    crowd: ["Breathe into a paper bag!", "Ignore the ghost stories!"],
    objects: [],
    steps: [
      { t: "breathe", q: "Help calm her hyperventilation: breathe slowly together with the ring.", cycles: 2 },
      { t: "choice", q: "She now mentions chest tightness and dizziness.", hint: "Always rule out cardiac causes for chest pain.", o: [
        ["Alert a hospital doctor / call 108 — chest pain always needs medical checking", 1],
        ["Assume it was only the ghost scare and walk away", 0, "Heart issues can mimic panic attacks."]] },
    ], end: "Slow breathing calmed her and a hospital doctor checked her safely." },

  { id: "electric", name: "Electric Shock", place: "Monsoon Flooded Underpass", pos: [1320, 860], limit: 95,
    alert: "A cyclist fell in floodwater beside a sparking downed cable!",
    crowd: ["Pull him out by the hand!", "Grab his jacket!"],
    objects: [],
    steps: [
      { t: "choice", q: "The wire is sparking in the water. First move?", hint: "Floodwater conducts lethal voltage.", o: [
        ["Stay clear of the puddle and get power switched off first", 1],
        ["Pull him out by his hand", 0, "Touching him or the puddle would electrocute you too."]] },
      { t: "call", q: "Call 112 / 108 and BESCOM power emergency." },
      { t: "cpr", secs: 22 },
    ], end: "Power was isolated safely and CPR kept him alive until paramedics arrived." },
];

const TIERS = {
  1: ["collapse", "choking", "bleeding", "nosebleed", "fainting", "burn", "sprain", "gasleak"],
  2: ["sugar", "asthma", "panic", "heartattack", "fracture", "snakebite", "dogbite", "helmet"],
  3: ["seizure", "heat", "stroke", "anaphylaxis", "chemical", "drowning", "electric"],
};
const POSE = {
  collapse: "faint", heartattack: "hurt", helmet: "faint", seizure: "shake", stroke: "sway", asthma: "throat",
  burn: "hurt", anaphylaxis: "throat", gasleak: "sway", bleeding: "hurt", fracture: "faint", chemical: "hurt",
  choking: "throat", sugar: "sway", nosebleed: "hurt", dogbite: "hurt", fainting: "faint", sprain: "hurt",
  heat: "faint", snakebite: "hurt", drowning: "faint", panic: "sway", electric: "faint",
};
