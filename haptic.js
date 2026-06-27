"use strict";

// ── Preset patterns ──────────────────────────────────────────────────────────
const PRESETS = [
  {
    name: "Single Tap",
    events: [
      { id: 1, type: "HapticTransient", time: 0.0, intensity: 0.8, sharpness: 0.5 }
    ]
  },
  {
    name: "Double Tap",
    events: [
      { id: 1, type: "HapticTransient", time: 0.0,  intensity: 0.8, sharpness: 0.5 },
      { id: 2, type: "HapticTransient", time: 0.12, intensity: 0.7, sharpness: 0.4 }
    ]
  },
  {
    name: "Heartbeat",
    events: [
      { id: 1, type: "HapticTransient",  time: 0.0,  intensity: 0.9, sharpness: 0.8 },
      { id: 2, type: "HapticTransient",  time: 0.15, intensity: 0.7, sharpness: 0.6 },
      { id: 3, type: "HapticContinuous", time: 0.3,  intensity: 0.2, sharpness: 0.1, duration: 0.4 }
    ]
  },
  {
    name: "Rumble",
    events: [
      { id: 1, type: "HapticContinuous", time: 0.0, intensity: 0.6, sharpness: 0.1, duration: 0.6 }
    ]
  },
  {
    name: "Success",
    events: [
      { id: 1, type: "HapticTransient",  time: 0.0,  intensity: 0.5, sharpness: 0.3 },
      { id: 2, type: "HapticTransient",  time: 0.1,  intensity: 0.7, sharpness: 0.5 },
      { id: 3, type: "HapticTransient",  time: 0.22, intensity: 1.0, sharpness: 0.8 }
    ]
  },
  {
    name: "Warning",
    events: [
      { id: 1, type: "HapticContinuous", time: 0.0,  intensity: 0.8, sharpness: 0.6, duration: 0.15 },
      { id: 2, type: "HapticContinuous", time: 0.25, intensity: 0.8, sharpness: 0.6, duration: 0.15 },
      { id: 3, type: "HapticContinuous", time: 0.5,  intensity: 0.8, sharpness: 0.6, duration: 0.15 }
    ]
  },
  {
    name: "Error",
    events: [
      { id: 1, type: "HapticTransient", time: 0.0,  intensity: 1.0, sharpness: 0.9 },
      { id: 2, type: "HapticTransient", time: 0.08, intensity: 0.8, sharpness: 0.7 },
      { id: 3, type: "HapticTransient", time: 0.16, intensity: 0.6, sharpness: 0.5 },
      { id: 4, type: "HapticTransient", time: 0.24, intensity: 0.4, sharpness: 0.3 }
    ]
  },
];

// ── State ────────────────────────────────────────────────────────────────────
let events = [];
let nextId = 1;
let projectName = "MyHapticPattern";
let selectedId  = null;

function uid() { return nextId++; }
function el(id) { return document.getElementById(id); }
function fmt(n) { return parseFloat(n.toFixed(3)); }

// ── Load preset ──────────────────────────────────────────────────────────────
function loadPreset(idx) {
  const p = PRESETS[idx];
  events = p.events.map(e => ({ ...e, id: uid() }));
  selectedId = null;
  document.querySelectorAll(".preset-btn").forEach((b,i) => b.classList.toggle("active", i===idx));
  renderTimeline();
  renderEventList();
  generate();
}

// ── Event CRUD ───────────────────────────────────────────────────────────────
function addTransient() {
  const maxTime = events.length ? Math.max(...events.map(e=>e.time)) + 0.15 : 0.0;
  events.push({ id: uid(), type: "HapticTransient", time: fmt(maxTime), intensity: 0.8, sharpness: 0.5 });
  sortEvents();
  renderAll();
}
function addContinuous() {
  const maxTime = events.length ? Math.max(...events.map(e=>e.time)) + 0.15 : 0.0;
  events.push({ id: uid(), type: "HapticContinuous", time: fmt(maxTime), intensity: 0.6, sharpness: 0.3, duration: 0.3 });
  sortEvents();
  renderAll();
}
function removeEvent(id) {
  events = events.filter(e => e.id !== id);
  if (selectedId === id) selectedId = null;
  renderAll();
}
function selectEvent(id) {
  selectedId = id;
  renderEventList();
  renderEditor();
}
function sortEvents() {
  events.sort((a,b) => a.time - b.time);
}

// ── Editor ───────────────────────────────────────────────────────────────────
function renderEditor() {
  const editor = el("eventEditor");
  if (!editor) return;
  const ev = events.find(e => e.id === selectedId);
  if (!ev) {
    editor.innerHTML = '<div class="editor-empty">Click an event to edit it.</div>';
    return;
  }
  const isContinuous = ev.type === "HapticContinuous";
  editor.innerHTML = `
    <div class="editor-title">Edit Event</div>
    <div class="ed-row">
      <label>Type</label>
      <select onchange="updateEvent(${ev.id},'type',this.value)">
        <option value="HapticTransient"  ${ev.type==="HapticTransient"  ? "selected":""}>Transient (tap)</option>
        <option value="HapticContinuous" ${ev.type==="HapticContinuous" ? "selected":""}>Continuous (buzz)</option>
      </select>
    </div>
    <div class="ed-row">
      <label>Time (s)</label>
      <input type="range" min="0" max="3" step="0.01" value="${ev.time}"
        oninput="updateEvent(${ev.id},'time',parseFloat(this.value));el('tval').textContent=parseFloat(this.value).toFixed(2)" />
      <span class="val-badge" id="tval">${ev.time.toFixed(2)}</span>
    </div>
    <div class="ed-row">
      <label>Intensity</label>
      <input type="range" min="0" max="1" step="0.01" value="${ev.intensity}"
        oninput="updateEvent(${ev.id},'intensity',parseFloat(this.value));el('ival').textContent=parseFloat(this.value).toFixed(2)" />
      <span class="val-badge" id="ival">${ev.intensity.toFixed(2)}</span>
    </div>
    <div class="ed-row">
      <label>Sharpness</label>
      <input type="range" min="0" max="1" step="0.01" value="${ev.sharpness}"
        oninput="updateEvent(${ev.id},'sharpness',parseFloat(this.value));el('sval').textContent=parseFloat(this.value).toFixed(2)" />
      <span class="val-badge" id="sval">${ev.sharpness.toFixed(2)}</span>
    </div>
    ${isContinuous ? `
    <div class="ed-row">
      <label>Duration (s)</label>
      <input type="range" min="0.01" max="3" step="0.01" value="${ev.duration||0.3}"
        oninput="updateEvent(${ev.id},'duration',parseFloat(this.value));el('dval').textContent=parseFloat(this.value).toFixed(2)" />
      <span class="val-badge" id="dval">${(ev.duration||0.3).toFixed(2)}</span>
    </div>` : ""}
    <button class="rm-event-btn" onclick="removeEvent(${ev.id})">Remove Event</button>`;
}

function updateEvent(id, field, val) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;
  if (field === "type") {
    ev.type = val;
    if (val === "HapticContinuous" && !ev.duration) ev.duration = 0.3;
    renderEditor();
  } else {
    ev[field] = typeof val === "string" ? val : fmt(val);
  }
  if (field === "time") sortEvents();
  renderTimeline();
  generate();
}

// ── Timeline ─────────────────────────────────────────────────────────────────
const TIMELINE_W = 560;
const TIMELINE_H = 80;
const TOTAL_TIME = 3.0;

function renderTimeline() {
  const svg = el("timelineSVG");
  if (!svg) return;

  let html = "";
  // grid lines
  for (let t = 0; t <= TOTAL_TIME; t += 0.5) {
    const x = (t / TOTAL_TIME) * TIMELINE_W;
    html += `<line x1="${x}" y1="0" x2="${x}" y2="${TIMELINE_H}" stroke="#262a36" stroke-width="1"/>`;
    html += `<text x="${x+2}" y="10" font-size="9" fill="#6b7385">${t.toFixed(1)}s</text>`;
  }

  // events
  events.forEach(ev => {
    const x = (ev.time / TOTAL_TIME) * TIMELINE_W;
    const iH = TIMELINE_H * ev.intensity;
    const isSelected = ev.id === selectedId;
    const color = isSelected ? "#5b8cff" : (ev.type === "HapticTransient" ? "#34d399" : "#fbbf24");
    if (ev.type === "HapticTransient") {
      const barH = Math.max(6, iH);
      html += `<rect x="${x-4}" y="${TIMELINE_H - barH}" width="8" height="${barH}"
        rx="3" fill="${color}" opacity="0.9" style="cursor:pointer" onclick="selectEvent(${ev.id})" />`;
    } else {
      const durPx = ((ev.duration || 0.3) / TOTAL_TIME) * TIMELINE_W;
      const barH = Math.max(6, iH);
      html += `<rect x="${x}" y="${TIMELINE_H - barH}" width="${durPx}" height="${barH}"
        rx="3" fill="${color}" opacity="0.75" style="cursor:pointer" onclick="selectEvent(${ev.id})" />`;
    }
  });

  svg.innerHTML = html;
}

// ── Event list ───────────────────────────────────────────────────────────────
function renderEventList() {
  const list = el("eventList");
  if (!list) return;
  if (events.length === 0) {
    list.innerHTML = '<div style="padding:16px;color:#6b7385;font-size:13px">No events. Add one below.</div>';
    return;
  }
  list.innerHTML = events.map(ev => {
    const isSelected = ev.id === selectedId;
    const tag = ev.type === "HapticTransient" ? "T" : "C";
    const tagColor = ev.type === "HapticTransient" ? "#34d399" : "#fbbf24";
    return `<div class="ev-row ${isSelected ? "selected" : ""}" onclick="selectEvent(${ev.id})">
      <span class="ev-tag" style="background:${tagColor}22;color:${tagColor}">${tag}</span>
      <span class="ev-time">${ev.time.toFixed(2)}s</span>
      <span class="ev-params">I:${ev.intensity.toFixed(2)} S:${ev.sharpness.toFixed(2)}${ev.type==="HapticContinuous" ? " D:"+(ev.duration||0.3).toFixed(2) : ""}</span>
      <button class="ev-rm" onclick="event.stopPropagation();removeEvent(${ev.id})">✕</button>
    </div>`;
  }).join("");
}

function renderAll() {
  renderTimeline();
  renderEventList();
  renderEditor();
  generate();
}

// ── Generate AHAP ────────────────────────────────────────────────────────────
let outputTab = "ahap";
function switchOutputTab(tab) {
  outputTab = tab;
  ["ahap","swift"].forEach(t => {
    el("otab_" + t).classList.toggle("active", t === tab);
  });
  generate();
}

function generate() {
  if (outputTab === "ahap") el("output").textContent = generateAHAP();
  else                       el("output").textContent = generateSwift();
  el("eventCount").textContent = events.length + " event" + (events.length !== 1 ? "s" : "");
}

function generateAHAP() {
  const pattern = events.map(ev => {
    const params = [
      { ParameterID: "HapticIntensity", ParameterValue: fmt(ev.intensity) },
      { ParameterID: "HapticSharpness", ParameterValue: fmt(ev.sharpness) },
    ];
    const eventObj = {
      Time: fmt(ev.time),
      EventType: ev.type,
      EventParameters: params,
    };
    if (ev.type === "HapticContinuous") eventObj.EventDuration = fmt(ev.duration || 0.3);
    return { Event: eventObj };
  });

  return JSON.stringify({
    Version: 1.0,
    Metadata: {
      Project: projectName,
      Description: "Generated by Orb Intelligence — https://ios-haptic-pattern-generator.vercel.app"
    },
    Pattern: pattern
  }, null, 2);
}

function generateSwift() {
  return `import CoreHaptics

// Auto-generated haptic pattern
// Requires: iOS 13+, iPhone 8 or later

class HapticManager {
    private var engine: CHHapticEngine?

    func prepareHaptics() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            engine = try CHHapticEngine()
            try engine?.start()
        } catch {
            print("Haptic engine failed: \\(error)")
        }
    }

    func playPattern() {
        guard let engine, CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            let pattern = try pattern()
            let player = try engine.makePlayer(with: pattern)
            try player.start(atTime: CHHapticTimeImmediate)
        } catch {
            print("Haptic pattern error: \\(error)")
        }
    }

    private func pattern() throws -> CHHapticPattern {
        var hapticEvents: [CHHapticEvent] = []
${events.map(ev => {
  const iParam = `CHHapticEventParameter(parameterID: .hapticIntensity, value: ${ev.intensity.toFixed(2)})`;
  const sParam = `CHHapticEventParameter(parameterID: .hapticSharpness, value: ${ev.sharpness.toFixed(2)})`;
  if (ev.type === "HapticTransient") {
    return `        hapticEvents.append(CHHapticEvent(
            eventType: .hapticTransient,
            parameters: [${iParam}, ${sParam}],
            relativeTime: ${ev.time.toFixed(3)}))`;
  } else {
    return `        hapticEvents.append(CHHapticEvent(
            eventType: .hapticContinuous,
            parameters: [${iParam}, ${sParam}],
            relativeTime: ${ev.time.toFixed(3)},
            duration: ${(ev.duration||0.3).toFixed(3)}))`;
  }
}).join("\n")}
        return try CHHapticPattern(events: hapticEvents, parameters: [])
    }
}`;
}

// ── Copy / Download ──────────────────────────────────────────────────────────
function copyOutput() {
  navigator.clipboard.writeText(el("output").textContent).then(() => {
    const b = el("copyBtn");
    const orig = b.textContent;
    b.textContent = "Copied!";
    setTimeout(() => { b.textContent = orig; }, 1500);
  });
}

function downloadAHAP() {
  const text = generateAHAP();
  const slug = projectName.replace(/[^a-zA-Z0-9_-]/g,"_") || "pattern";
  const blob = new Blob([text], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = slug + ".ahap";
  a.click();
}

// ── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  el("projectNameInput").addEventListener("input", e => {
    projectName = e.target.value || "MyHapticPattern";
    generate();
  });
  loadPreset(0);
});
