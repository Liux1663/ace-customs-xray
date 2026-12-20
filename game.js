/* Ace Customs: X-Ray Vision — Standalone English Edition (itch.io / CrazyGames SDK v3 Ready) */
const PAX = [
  { id: "tycoon", name: "Victor Chen · Tycoon", calm: "assets/img/pax_tycoon_calm.webp", nervous: "assets/img/pax_tycoon_nervous.webp", bribe: "assets/img/pax_tycoon_bribe.webp", decl: "Just ceramic art samples and tailored suits." },
  { id: "buyer", name: "Chloe Lin · Luxury Buyer", calm: "assets/img/pax_buyer_calm.webp", nervous: "assets/img/pax_buyer_nervous.webp", bribe: "assets/img/pax_buyer_bribe.webp", decl: "Limited-edition sneakers and cosmetics, officer." },
  { id: "agent", name: "Mr. Vance · Envoy", calm: "assets/img/pax_agent_calm.webp", nervous: "assets/img/pax_agent_nervous.webp", bribe: "assets/img/pax_agent_bribe.webp", decl: "Diplomatic paperwork. Please make this brief." }
];
const CASES = [
  { outer: "assets/img/case_alu_outer.webp", xray: "assets/img/case_alu_xray.webp" },
  { outer: "assets/img/case_carbon_outer.webp", xray: "assets/img/case_carbon_xray.webp" },
  { outer: "assets/img/case_diplomatic_outer.webp", xray: "assets/img/case_diplomatic_xray.webp" },
  { outer: "assets/img/case_pelican_outer.webp", xray: "assets/img/case_pelican_xray.webp" }
];
const ITEMS = [
  { id: "wafer", name: "EUV Master Silicon Wafer", cat: "TECH", tier: "MYTHIC", val: 380000, img: "assets/img/item_wafer.webp" },
  { id: "jade", name: "Imperial Jade Dragon Seal", cat: "RELIC", tier: "MYTHIC", val: 420000, img: "assets/img/item_jade_dragon.webp" },
  { id: "diamond", name: "Crimson Star Diamond", cat: "LUXURY", tier: "MYTHIC", val: 510000, img: "assets/img/item_crimson_diamond.webp" },
  { id: "gold", name: "24K Bullion Stack", cat: "LUXURY", tier: "EPIC", val: 165000, img: "assets/img/item_gold_bullion.webp" },
  { id: "quantum", name: "Quantum Core Module", cat: "TECH", tier: "MYTHIC", val: 460000, img: "assets/img/item_quantum_core.webp" },
  { id: "watch", name: "Meteorite Tourbillon Watch", cat: "LUXURY", tier: "EPIC", val: 190000, img: "assets/img/item_meteor_watch.webp" },
  { id: "crown", name: "Sapphire Royal Crown", cat: "RELIC", tier: "MYTHIC", val: 490000, img: "assets/img/item_sapphire_crown.webp" },
  { id: "chip", name: "Neural Bio-Processor", cat: "TECH", tier: "EPIC", val: 210000, img: "assets/img/item_neural_chip.webp" },
  { id: "amber", name: "Prehistoric Amber Fossil", cat: "RELIC", tier: "RARE", val: 95000, img: "assets/img/item_amber_fossil.webp" },
  { id: "chalice", name: "Ming Porcelain Chalice", cat: "RELIC", tier: "EPIC", val: 230000, img: "assets/img/item_porcelain_chalice.webp" },
  { id: "tourb", name: "Skeleton Pocket Tourbillon", cat: "LUXURY", tier: "RARE", val: 110000, img: "assets/img/item_tourbillon.webp" },
  { id: "cryo", name: "Cryo-Sealed Sample Vial", cat: "TECH", tier: "RARE", val: 125000, img: "assets/img/item_cryo_vial.webp" },
  { id: "wig", name: "Diamond-Studded Pink Wig (MEME!)", cat: "LUXURY", tier: "MEME", val: 280000, img: "assets/img/item_meme_wig.webp" },
  { id: "snack", name: "24K Gold Foil Spicy Strip (MEME!)", cat: "RELIC", tier: "MEME", val: 240000, img: "assets/img/item_meme_snack.webp" },
  { id: "morph", name: "Solid Gold Hero Morpher (MEME!)", cat: "TECH", tier: "MEME", val: 260000, img: "assets/img/item_meme_morpher.webp" }
];

const SAVE_KEY = "ace_customs_xray_en_v1";
const sfx = {
  geiger: new Audio("assets/audio/sfx_geiger_tick.mp3"),
  laser: new Audio("assets/audio/sfx_laser_grind.mp3"),
  jackpot: new Audio("assets/audio/sfx_jackpot_drop.mp3"),
  gavel: new Audio("assets/audio/sfx_cash_gavel.mp3")
};
let state = loadState();
let cur = null;
let scanning = false;
let batTimer = null;

function loadState() {
  try {
    const r = JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    return {
      day: r.day || 1, cash: r.cash ?? 12000, rep: r.rep ?? 100,
      batteryMax: r.batteryMax || 12, dryStreak: r.dryStreak || 0,
      vault: Array.isArray(r.vault) ? r.vault : [],
      stock: Array.isArray(r.stock) ? r.stock : [],
      market: r.market || { LUXURY: 1.25, TECH: 1.85, RELIC: 0.90 },
      muted: false, countToday: 0
    };
  } catch (_) {
    return { day: 1, cash: 12000, rep: 100, batteryMax: 12, dryStreak: 0, vault: [], stock: [], market: { LUXURY: 1.25, TECH: 1.85, RELIC: 0.90 }, muted: false, countToday: 0 };
  }
}
function saveState() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {} }
function play(k) { if (state.muted || !sfx[k]) return; try { sfx[k].currentTime = 0; sfx[k].play().catch(() => {}); } catch (_) {} }
function cgAd(cb) {
  const sdk = window.CrazyGames?.SDK;
  if (sdk?.ad?.requestAd) sdk.ad.requestAd("rewarded", { adFinished: cb, adError: cb });
  else cb();
}

const el = id => document.getElementById(id);
function log(t, cls = "") { const s = el("statusLog"); s.className = cls; s.textContent = t; }
function fmt(n) { return "$" + Math.round(n).toLocaleString(); }

function updateHud() {
  const port = state.day >= 7 ? "DARKNET VIP" : state.day >= 4 ? "PRIVATE JET" : "FREEPORT";
  el("hudDay").textContent = `DAY ${state.day} · ${port}`;
  el("hudCash").textContent = fmt(state.cash);
  el("hudRep").textContent = `REP ${state.rep}`;
  el("vaultCount").textContent = state.vault.length;
}

function nextPax() {
  clearInterval(batTimer);
  if (state.countToday >= 3) {
    openMarketModal(true);
    return;
  }
  const pax = PAX[Math.floor(Math.random() * PAX.length)];
  const cs = CASES[Math.floor(Math.random() * CASES.length)];
  const isClean = Math.random() < 0.24;
  const isInspector = !isClean && state.day >= 2 && Math.random() < 0.22;
  // Dynamic banker pity formula
  const mythicChance = Math.min(0.65, 0.22 + Math.max(0, state.dryStreak - 1) * 0.14);
  const pool = Math.random() < mythicChance ? ITEMS.filter(x => x.tier === "MYTHIC" || x.tier === "MEME") : ITEMS;
  const item = isClean ? null : pool[Math.floor(Math.random() * pool.length)];

  cur = {
    pax, cs, isClean, isInspector, item,
    itemX: 25 + Math.random() * 50,
    itemY: 28 + Math.random() * 44,
    locked: false, hoverSec: 0, slammed: false,
    bribeOffer: item ? Math.round(item.val * (0.28 + Math.random() * 0.22)) : 0,
    bat: state.batteryMax, maxBat: state.batteryMax,
    bpm: isClean ? 68 : (isInspector ? 70 : 88)
  };

  el("paxImg").src = pax.calm;
  el("paxName").textContent = pax.name;
  el("paxBpm").textContent = `❤ ${cur.bpm} BPM`;
  el("paxBpm").className = "pax-bpm";
  el("declBubble").textContent = `"${pax.decl}"`;
  el("caseOuter").src = cs.outer;
  el("caseXray").src = cs.xray;
  if (item) {
    el("hiddenItemImg").src = item.img;
    el("hiddenItemImg").style.left = cur.itemX + "%";
    el("hiddenItemImg").style.top = cur.itemY + "%";
    el("hiddenItemImg").classList.remove("hidden");
  } else {
    el("hiddenItemImg").classList.add("hidden");
  }
  el("xrayReveal").style.clipPath = "circle(0px at 50% 50%)";
  el("xrayLens").className = "";
  el("xrayLens").style.left = "50%";
  el("xrayLens").style.top = "50%";
  el("lensTag").textContent = "DRAG TO SCAN";
  el("btnBribe").classList.add("hidden");
  el("batFill").style.width = "100%";
  el("batPct").textContent = "100%";
  log("Drag across the briefcase to scan with X-Ray. Watch passenger heart rate!");

  batTimer = setInterval(() => {
    if (!cur || !scanning) return;
    cur.bat = Math.max(0, cur.bat - 0.1);
    const pct = Math.round((cur.bat / cur.maxBat) * 100);
    el("batFill").style.width = pct + "%";
    el("batPct").textContent = pct + "%";
    if (cur.bat <= 0) {
      scanning = false;
      el("xrayReveal").style.clipPath = "circle(0px at 50% 50%)";
      if (cur.item && !cur.locked) {
        log("⚡ Battery depleted! Tap '+6s PULSE (AD)' to expose the glowing relic before they walk!", "warn");
      } else {
        log("Battery depleted. Make your verdict: Clear Pass or Seize & Cut.");
      }
    }
  }, 100);
}

function handleScanMove(clientX, clientY) {
  if (!cur || cur.bat <= 0) return;
  const rect = el("caseWrap").getBoundingClientRect();
  const px = Math.max(0, Math.min(rect.width, clientX - rect.left));
  const py = Math.max(0, Math.min(rect.height, clientY - rect.top));
  const xPct = (px / rect.width) * 100;
  const yPct = (py / rect.height) * 100;
  el("xrayLens").style.left = xPct + "%";
  el("xrayLens").style.top = yPct + "%";
  el("xrayReveal").style.clipPath = `circle(62px at ${px}px ${py}px)`;

  if (cur.item && !cur.locked) {
    const dist = Math.hypot(xPct - cur.itemX, yPct - cur.itemY);
    if (dist < 14) {
      cur.hoverSec += 0.08;
      if (Math.random() < 0.25) play("geiger");
      el("lensTag").textContent = `LOCKING ${Math.min(100, Math.round(cur.hoverSec * 100))}%`;
      if (cur.hoverSec >= 1.0) {
        cur.locked = true;
        play("jackpot");
        el("xrayLens").classList.add("locked");
        el("lensTag").textContent = "CONTRABAND LOCKED!";
        el("paxImg").src = cur.isInspector ? cur.pax.calm : cur.pax.nervous;
        cur.bpm = cur.isInspector ? 74 : 126;
        el("paxBpm").textContent = `❤ ${cur.bpm} BPM`;
        if (cur.bpm > 100) el("paxBpm").classList.add("high");
        el("btnBribe").textContent = `💼 BRIBE ${fmt(cur.bribeOffer)}`;
        el("btnBribe").classList.remove("hidden");
        log(`🚨 LOCKED: ${cur.item.tier} signature detected! Slam desk, Seize, or risk taking ${fmt(cur.bribeOffer)} bribe!`, "gold");
      }
    } else {
      el("lensTag").textContent = "SCANNING...";
    }
  }
}

const cw = el("caseWrap");
cw.addEventListener("pointerdown", e => { scanning = true; cw.setPointerCapture(e.pointerId); handleScanMove(e.clientX, e.clientY); });
cw.addEventListener("pointermove", e => { if (scanning) handleScanMove(e.clientX, e.clientY); });
cw.addEventListener("pointerup", () => { scanning = false; });

el("btnSlam").addEventListener("click", () => {
  if (!cur || cur.slammed) return;
  cur.slammed = true;
  play("gavel");
  if (cur.isClean) {
    log("Passenger looks genuinely offended: 'Inspect it all you want—I have nothing to hide!'", "warn");
  } else if (cur.isInspector) {
    log("⚠ Strange... their pulse barely budged (76 BPM) despite the slam. Possible Undercover Inspector!", "warn");
  } else {
    cur.bpm = 148;
    cur.bribeOffer = Math.round(cur.bribeOffer * 1.6);
    el("paxImg").src = cur.pax.bribe;
    el("paxBpm").textContent = `❤ ${cur.bpm} BPM`;
    el("paxBpm").classList.add("high");
    el("btnBribe").textContent = `💼 BRIBE ${fmt(cur.bribeOffer)}`;
    el("btnBribe").classList.remove("hidden");
    log(`💥 PANIC! They slid a gilded ${fmt(cur.bribeOffer)} check across the steel counter!`, "gold");
  }
});

el("btnPulse").addEventListener("click", () => {
  if (!cur) return;
  cgAd(() => {
    cur.bat = Math.min(cur.maxBat, cur.bat + 6);
    const pct = Math.round((cur.bat / cur.maxBat) * 100);
    el("batFill").style.width = pct + "%";
    el("batPct").textContent = pct + "%";
    log("⚡ Overclock Pulse charged! Keep scanning the briefcase!", "gold");
  });
});

el("btnPass").addEventListener("click", () => {
  if (!cur) return;
  if (cur.isClean) {
    state.cash += 8000;
    log("✓ Clean traveler cleared cleanly (+$8,000 shift bonus).", "gold");
  } else {
    state.rep = Math.max(0, state.rep - 10);
    log(`Missed contraband (${cur.item.name})! -10 Reputation.`, "warn");
  }
  state.countToday++;
  updateHud(); saveState();
  setTimeout(nextPax, 950);
});

el("btnBribe").addEventListener("click", () => {
  if (!cur) return;
  if (cur.isInspector) {
    state.cash = Math.max(0, state.cash - 35000);
    state.rep = Math.max(0, state.rep - 25);
    play("gavel");
    showModal("UNDERCOVER STING!", null, `BUSTED! ${cur.pax.name} flashed an Internal Affairs badge!\n\nFine: -$35,000 | Reputation: -25`, [
      { label: "CONTINUE SHIFT", cls: "cyan", fn: () => { closeModal(); state.countToday++; updateHud(); saveState(); nextPax(); } }
    ]);
  } else {
    state.cash += cur.bribeOffer;
    state.rep = Math.max(0, state.rep - 5);
    play("jackpot");
    log(`💼 Pocketed ${fmt(cur.bribeOffer)} hush money (REP -5).`, "gold");
    state.countToday++;
    updateHud(); saveState();
    setTimeout(nextPax, 950);
  }
});

el("btnSeize").addEventListener("click", () => {
  if (!cur) return;
  play("laser");
  if (cur.isClean) {
    state.rep = Math.max(0, state.rep - 15);
    state.cash = Math.max(0, state.cash - 5000);
    log("Wrongful seizure! The case only held clothes (-$5,000, REP -15).", "warn");
    state.countToday++; updateHud(); saveState();
    setTimeout(nextPax, 1000);
    return;
  }
  const it = cur.item;
  if (it.tier === "MYTHIC" || it.tier === "MEME") state.dryStreak = 0; else state.dryStreak++;
  play("jackpot");
  const mult = state.market[it.cat] || 1.0;
  const est = Math.round(it.val * mult);
  const officialCut = Math.round(est * 0.35);
  showModal(
    `${it.tier} SEIZED: ${it.name}`,
    it.img,
    `Category: ${it.cat} (Today's Market: ×${mult.toFixed(2)})\nBlack Market Valuation: ${fmt(est)}\nOfficial Instant Bounty (35%): ${fmt(officialCut)}`,
    [
      { label: `⚡ SELL INSTANTLY (+${fmt(officialCut)})`, cls: "cyan", fn: () => { state.cash += officialCut; finishSeize(); } },
      { label: `📈 STORE FOR BLACK MARKET (${fmt(est)})`, cls: "gold", fn: () => { state.stock.push(it); finishSeize(); } },
      { label: `🏆 DISPLAY IN MUSEUM VAULT (+$2,500/day)`, cls: "", fn: () => { if (!state.vault.find(v => v.id === it.id)) state.vault.push(it); finishSeize(); } }
    ]
  );
});

function finishSeize() {
  closeModal();
  state.countToday++;
  updateHud(); saveState();
  nextPax();
}

function openMarketModal(endOfDay = false) {
  const m = state.market;
  const passive = state.vault.length * 2500;
  if (endOfDay && passive > 0) state.cash += passive;
  const stockVal = state.stock.reduce((s, it) => s + Math.round(it.val * (m[it.cat] || 1)), 0);
  const btns = [];
  if (state.stock.length > 0) {
    btns.push({
      label: `💰 LIQUIDATE ALL ${state.stock.length} ITEMS (+${fmt(stockVal)})`, cls: "gold",
      fn: () => { state.cash += stockVal; state.stock = []; play("jackpot"); updateHud(); saveState(); openMarketModal(endOfDay); }
    });
    btns.push({
      label: `📺 APPRAISER 2× AUCTION BOOST (+${fmt(stockVal * 2)})`, cls: "cyan",
      fn: () => cgAd(() => { state.cash += stockVal * 2; state.stock = []; play("jackpot"); updateHud(); saveState(); openMarketModal(endOfDay); })
    });
  }
  const upCost = Math.round(25000 * Math.pow(1.6, state.batteryMax - 12));
  btns.push({
    label: `🔋 UPGRADE X-RAY BATTERY (+2s · ${fmt(upCost)})`, cls: "",
    fn: () => {
      if (state.cash >= upCost) { state.cash -= upCost; state.batteryMax += 2; updateHud(); saveState(); openMarketModal(endOfDay); }
      else log(`Need ${fmt(upCost)} to upgrade X-Ray battery.`, "warn");
    }
  });
  if (endOfDay) {
    btns.push({
      label: `▶ START DAY ${state.day + 1}`, cls: "cyan",
      fn: () => {
        state.day++; state.countToday = 0;
        state.market = {
          LUXURY: +(0.75 + Math.random() * 1.8).toFixed(2),
          TECH: +(0.75 + Math.random() * 2.1).toFixed(2),
          RELIC: +(0.75 + Math.random() * 1.9).toFixed(2)
        };
        closeModal(); updateHud(); saveState(); nextPax();
      }
    });
  }
  showModal(
    endOfDay ? `DAY ${state.day} COMPLETE · BLACK MARKET` : "LIVE BLACK MARKET INDEX",
    null,
    `LUXURY GOLD: ×${m.LUXURY} | TECH WAFER: ×${m.TECH} | ROYAL RELIC: ×${m.RELIC}\n` +
    (endOfDay && passive > 0 ? `\n🏆 Museum Vault Passive Tickets Collected: +${fmt(passive)}\n` : "") +
    `\nAuction Inventory: ${state.stock.length} item(s) worth ${fmt(stockVal)}\nX-Ray Battery Capacity: ${state.batteryMax}s`,
    btns
  );
}

el("btnMarket").addEventListener("click", () => openMarketModal(false));
el("btnMuseum").addEventListener("click", () => {
  const list = state.vault.length
    ? state.vault.map(v => `• ${v.name} (${v.tier})`).join("\n")
    : "Your spotlight museum vault is empty. Seize rare contraband to earn daily passive tickets!";
  showModal(`PRIVATE MUSEUM VAULT (${state.vault.length}/15)`, null, list + `\n\nDaily Passive Ticket Income: ${fmt(state.vault.length * 2500)}/day`, [
    { label: "CLOSE", cls: "cyan", fn: closeModal }
  ]);
});

function showModal(title, img, body, btns) {
  el("modalTitle").textContent = title;
  el("modalBody").textContent = body;
  if (img) { el("modalImg").src = img; el("modalImg").classList.remove("hidden"); }
  else { el("modalImg").classList.add("hidden"); }
  const box = el("modalBtns");
  box.innerHTML = "";
  btns.forEach(b => {
    const btn = document.createElement("button");
    btn.className = `m-btn ${b.cls || ""}`;
    btn.textContent = b.label;
    btn.onclick = b.fn;
    box.appendChild(btn);
  });
  el("modalOverlay").classList.remove("hidden");
}
function closeModal() { el("modalOverlay").classList.add("hidden"); }
el("btnModalClose").addEventListener("click", closeModal);

el("btnStart").addEventListener("click", () => {
  el("titleOverlay").classList.add("hidden");
  try { window.CrazyGames?.SDK?.game?.gameplayStart(); } catch (_) {}
  updateHud();
  nextPax();
});
el("btnMute").addEventListener("click", () => { state.muted = !state.muted; el("btnMute").textContent = state.muted ? "🔇" : "🔊"; });
updateHud();
