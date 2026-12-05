/**
 * ZMK Keyboard Tester - Main Application Controller & Interactive Renderer.
 */

import { loadZmkFromFileList, loadZmkFromGitHub, loadZmkFromRawText } from "./github-loader.js?v=16";
import { formatMessage } from "./i18n.js?v=16";
import { KeyboardController } from "./keyboard-lock.js?v=14";
import { TESTER_MODE, WebHidMatrixClient } from "./matrix-hid.js?v=14";
import { SoundBeeper } from "./sound.js?v=14";
import { displayForKey, extractModifiedKeycode } from "./zmk-keycodes.js?v=14";

const soundBeeper = new SoundBeeper();

const SAMPLE_CORNE_KEYMAP = `
#include <behaviors.dtsi>
#include <dt-bindings/zmk/keys.h>
#include <dt-bindings/zmk/bt.h>

/ {
    chosen {
        zmk,physical-layout = &foostan_corne_6col_layout;
    };

    behaviors {
        hm: homerow_mods {
            compatible = "zmk,behavior-hold-tap";
            #binding-cells = <2>;
            tapping-term-ms = <200>;
            flavor = "tap-preferred";
            bindings = <&kp>, <&kp>;
        };
    };

    keymap {
        compatible = "zmk,keymap";

        default_layer {
            display-name = "Base";
            bindings = <
&kp TAB   &kp Q       &kp W       &kp E        &kp R         &kp T       &kp Y   &kp U         &kp I        &kp O       &kp P          &kp BSPC
&kp LCTRL &hm LGUI A  &hm LALT S  &hm LCTRL D  &hm LSHFT F   &kp G       &kp H   &hm RSHFT J   &hm RCTRL K  &hm RALT L  &hm RGUI SEMI  &kp SQT
&kp LSHFT &kp Z       &kp X       &kp C        &kp V         &kp B       &kp N   &kp M         &kp COMMA    &kp DOT     &kp FSLH       &kp ESC
                                  &kp LGUI     &mo 1         &kp SPACE   &kp RET &mo 2         &kp RALT
            >;
        };

        lower_layer {
            display-name = "Number & Nav";
            bindings = <
&kp TAB    &kp N1     &kp N2     &kp N3     &kp N4     &kp N5       &kp N6    &kp N7    &kp N8    &kp N9     &kp N0   &kp BSPC
&trans     &bt BT_SEL 0 &bt BT_SEL 1 &bt BT_SEL 2 &trans &trans     &kp LEFT  &kp DOWN  &kp UP    &kp RIGHT  &trans   &trans
&kp LSHFT  &kp F1     &kp F2     &kp F3     &kp F4     &kp F5       &kp F6    &kp F7    &kp F8    &kp F9     &kp F10  &kp F11
                                 &kp LGUI   &trans     &kp SPACE    &kp RET   &trans    &kp RALT
            >;
        };

        raise_layer {
            display-name = "Symbol & Media";
            bindings = <
&kp TAB    &kp EXCL   &kp AT     &kp HASH   &kp DLLR   &kp PRCNT    &kp CARET  &kp AMPS  &kp STAR  &kp LPAR  &kp RPAR  &kp DEL
&kp LCTRL  &kp C_MUTE &kp C_VOL_DN &kp C_VOL_UP &kp C_PP &trans     &kp MINUS  &kp EQUAL &kp LBKT  &kp RBKT  &kp BSLH  &kp GRAVE
&kp LSHFT  &trans     &trans     &trans     &trans     &trans       &kp UNDER  &kp PLUS  &kp LBRC  &kp RBRC  &kp PIPE  &kp TILDE
                                 &kp LGUI   &trans     &kp SPACE    &kp RET    &trans    &kp RALT
            >;
        };
    };
};
`;

const SAMPLE_CORNE_LAYOUT_DTSI = `
/ {
    foostan_corne_6col_layout: foostan_corne_6col_layout {
        compatible = "zmk,physical-layout";
        display-name = "6 Column";
        keys
            = <&key_physical_attrs 100 100    0   37       0     0     0>
            , <&key_physical_attrs 100 100  100   37       0     0     0>
            , <&key_physical_attrs 100 100  200   12       0     0     0>
            , <&key_physical_attrs 100 100  300    0       0     0     0>
            , <&key_physical_attrs 100 100  400   12       0     0     0>
            , <&key_physical_attrs 100 100  500   24       0     0     0>
            , <&key_physical_attrs 100 100  800   24       0     0     0>
            , <&key_physical_attrs 100 100  900   12       0     0     0>
            , <&key_physical_attrs 100 100 1000    0       0     0     0>
            , <&key_physical_attrs 100 100 1100   12       0     0     0>
            , <&key_physical_attrs 100 100 1200   37       0     0     0>
            , <&key_physical_attrs 100 100 1300   37       0     0     0>
            , <&key_physical_attrs 100 100    0  137       0     0     0>
            , <&key_physical_attrs 100 100  100  137       0     0     0>
            , <&key_physical_attrs 100 100  200  112       0     0     0>
            , <&key_physical_attrs 100 100  300  100       0     0     0>
            , <&key_physical_attrs 100 100  400  112       0     0     0>
            , <&key_physical_attrs 100 100  500  124       0     0     0>
            , <&key_physical_attrs 100 100  800  124       0     0     0>
            , <&key_physical_attrs 100 100  900  112       0     0     0>
            , <&key_physical_attrs 100 100 1000  100       0     0     0>
            , <&key_physical_attrs 100 100 1100  112       0     0     0>
            , <&key_physical_attrs 100 100 1200  137       0     0     0>
            , <&key_physical_attrs 100 100 1300  137       0     0     0>
            , <&key_physical_attrs 100 100    0  237       0     0     0>
            , <&key_physical_attrs 100 100  100  237       0     0     0>
            , <&key_physical_attrs 100 100  200  212       0     0     0>
            , <&key_physical_attrs 100 100  300  200       0     0     0>
            , <&key_physical_attrs 100 100  400  212       0     0     0>
            , <&key_physical_attrs 100 100  500  224       0     0     0>
            , <&key_physical_attrs 100 100  800  224       0     0     0>
            , <&key_physical_attrs 100 100  900  212       0     0     0>
            , <&key_physical_attrs 100 100 1000  200       0     0     0>
            , <&key_physical_attrs 100 100 1100  212       0     0     0>
            , <&key_physical_attrs 100 100 1200  237       0     0     0>
            , <&key_physical_attrs 100 100 1300  237       0     0     0>
            , <&key_physical_attrs 100 100  350  312       0     0     0>
            , <&key_physical_attrs 100 100  450  312    1200   450   412>
            , <&key_physical_attrs 100 150  548  283    2400   548   433>
            , <&key_physical_attrs 100 150  752  283  (-2400)  852   433>
            , <&key_physical_attrs 100 100  850  312  (-1200)  950   412>
            , <&key_physical_attrs 100 100  950  312       0     0     0>
            ;
    };
};
`;

const PRESET_CONFIGS = [
  {
    labelKey: "presetCorne",
    url: "https://github.com/zmkfirmware/zmk/blob/main/app/boards/shields/corne/corne.keymap",
  },
  {
    labelKey: "presetSofle",
    url: "https://github.com/zmkfirmware/zmk/blob/main/app/boards/shields/sofle/sofle.keymap",
  },
  {
    labelKey: "presetLily58",
    url: "https://github.com/zmkfirmware/zmk/blob/main/app/boards/shields/lily58/lily58.keymap",
  },
  {
    labelKey: "presetCradio",
    url: "https://github.com/zmkfirmware/zmk/blob/main/app/boards/shields/cradio/cradio.keymap",
  },
];

// MARK: - Application State

const appState = {
  lang: "zh",
  theme: "dark",
  isLoading: false,
  config: null,
  activeLayerIndex: 0,
  autoSwitchLayer: true,
  showTestedMarks: true,
  showKeyIndices: false,
  // Map of "layerIdx:keyIdx" -> "primary" | "hold"
  activeKeyVisuals: new Map(),
  // Map of physicalCode -> [{ layerIdx, keyIdx }] so keyup cleanly releases keys even after auto-layer switch
  heldCodeMatches: new Map(),
  testedPhysicalKeys: new Set(),
  testedLayerKeys: new Set(),
  eventLog: [],
  lastKeyEvent: null,
  lastBanner: null,
  unitPx: 54,
  selectedKeyIdx: null,
  lockStatus: {
    interceptEnabled: true,
    isTypingInInput: false,
    isFullscreenLocked: false,
    keyboardLockSupported: false,
    hidSupported: false,
  },
  hidDevices: [],
};

function t(key, params = {}) {
  return formatMessage(appState.lang, key, params);
}

// MARK: - DOM Elements

const els = {
  repoUrlInput: document.getElementById("repoUrlInput"),
  loadBtn: document.getElementById("loadBtn"),
  tokenInput: document.getElementById("tokenInput"),
  advancedToggleBtn: document.getElementById("advancedToggleBtn"),
  advancedPanel: document.getElementById("advancedPanel"),
  folderInput: document.getElementById("folderInput"),
  fileInput: document.getElementById("fileInput"),
  rawModal: document.getElementById("rawModal"),
  openRawModalBtn: document.getElementById("openRawModalBtn"),
  closeRawModalBtn: document.getElementById("closeRawModalBtn"),
  rawKeymapText: document.getElementById("rawKeymapText"),
  loadRawBtn: document.getElementById("loadRawBtn"),
  loadDemoBtn: document.getElementById("loadDemoBtn"),
  presetBar: document.getElementById("presetBar"),
  branchSelect: document.getElementById("branchSelect"),
  branchSelectWrap: document.getElementById("branchSelectWrap"),
  keymapSelect: document.getElementById("keymapSelect"),
  keymapSelectWrap: document.getElementById("keymapSelectWrap"),
  layoutSelect: document.getElementById("layoutSelect"),
  layoutSelectWrap: document.getElementById("layoutSelectWrap"),
  statusBanner: document.getElementById("statusBanner"),
  interceptToggle: document.getElementById("interceptToggle"),
  fullscreenLockBtn: document.getElementById("fullscreenLockBtn"),
  lockBadge: document.getElementById("lockBadge"),
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  langToggleBtn: document.getElementById("langToggleBtn"),
  connectHidBtn: document.getElementById("connectHidBtn"),
  hidBadge: document.getElementById("hidBadge"),
  devicesList: document.getElementById("devicesList"),
  metaRepo: document.getElementById("metaRepo"),
  metaLayout: document.getElementById("metaLayout"),
  metaCoverage: document.getElementById("metaCoverage"),
  resetTestedBtn: document.getElementById("resetTestedBtn"),
  soundToggle: document.getElementById("soundToggle"),
  showIndicesToggle: document.getElementById("showIndicesToggle"),
  keyboardStage: document.getElementById("keyboardStage"),
  keyboardCanvas: document.getElementById("keyboardCanvas"),
  activeModsBar: document.getElementById("activeModsBar"),
  lockHint: document.getElementById("lockHint"),
  inspectorCard: document.getElementById("inspectorCard"),
  eventLogList: document.getElementById("eventLogList"),
  clearLogBtn: document.getElementById("clearLogBtn"),
};

// MARK: - Key Matching Logic

function resolveEffectiveBinding(layerIdx, keyIdx) {
  const layers = appState.config?.layers || [];
  let cur = layers[layerIdx]?.bindings?.[keyIdx];
  if (!cur) return null;
  if (cur.behavior === "trans" && layerIdx !== 0) {
    const base = layers[0]?.bindings?.[keyIdx];
    if (base) return { ...base, inheritedFromBase: true };
  }
  return cur;
}

function findMatchesInLayer(ev, layerIdx) {
  const layer = appState.config?.layers?.[layerIdx];
  if (!layer) return [];

  const exactModified = [];
  const primaryMatches = [];
  const holdMatches = [];

  const activeMods = new Set(ev.modifiers || []);
  if (ev.shiftKey) activeMods.add("LSHFT");
  if (ev.ctrlKey) activeMods.add("LCTRL");
  if (ev.altKey) activeMods.add("LALT");
  if (ev.metaKey) activeMods.add("LGUI");

  const modEquivalent = (expectedMod) => {
    if (activeMods.has(expectedMod)) return true;
    if (expectedMod === "LSHFT" && activeMods.has("RSHFT")) return true;
    if (expectedMod === "RSHFT" && activeMods.has("LSHFT")) return true;
    if (expectedMod === "LCTRL" && activeMods.has("RCTRL")) return true;
    if (expectedMod === "RCTRL" && activeMods.has("LCTRL")) return true;
    if (expectedMod === "LALT" && activeMods.has("RALT")) return true;
    if (expectedMod === "RALT" && activeMods.has("LALT")) return true;
    if (expectedMod === "LGUI" && activeMods.has("RGUI")) return true;
    if (expectedMod === "RGUI" && activeMods.has("LGUI")) return true;
    return false;
  };

  for (let i = 0; i < layer.bindings.length; i++) {
    const b = resolveEffectiveBinding(layerIdx, i);
    if (!b || !b.matchDescriptors) continue;

    // 1. Check modified keycodes like EXCL (Shift + N1) or LC(C) (Ctrl + C)
    let matchedModified = false;
    for (const desc of b.matchDescriptors) {
      if (desc.mods && desc.mods.length > 0 && desc.base === ev.zmk) {
        if (desc.mods.every(modEquivalent)) {
          exactModified.push({ layerIdx, keyIdx: i, kind: "primary", binding: b });
          matchedModified = true;
          break;
        }
      }
    }
    if (matchedModified) continue;

    // 2. Direct tap match
    if (b.tap) {
      const tapInfo = extractModifiedKeycode(b.tap);
      if (tapInfo.mods.length === 0 && tapInfo.base === ev.zmk) {
        primaryMatches.push({ layerIdx, keyIdx: i, kind: "primary", binding: b });
        continue;
      }
    }

    // 3. Hold match (for &mt, &hm, etc.)
    if (b.hold && b.holdLayer === null) {
      const holdInfo = extractModifiedKeycode(b.hold);
      if (holdInfo.mods.length === 0 && holdInfo.base === ev.zmk) {
        holdMatches.push({ layerIdx, keyIdx: i, kind: "hold", binding: b });
      }
    }
  }

  if (exactModified.length > 0) return exactModified;
  if (primaryMatches.length > 0) return primaryMatches;
  return holdMatches;
}

function handleKeyEvent(ev) {
  if (!appState.config) return;

  // Device isolation: When WebHID hardware matrix connection is active,
  // ignore standard OS browser keydown events so other keyboards (e.g. laptop, external)
  // do not interfere with the test canvas!
  if (hidMatrixClient.isConnected) {
    return;
  }

  const codeKey = ev.code || ev.zmk;

  if (ev.action === "down") {
    let matches = [];
    const totalLayers = appState.config.layers.length;
    for (let l = 0; l < totalLayers; l++) {
      const found = findMatchesInLayer(ev, l);
      if (found.length > 0) {
        matches = found;
        break;
      }
    }

    const prevTestedCount = testedCountFor();

    // Track matches for this physical code so keyUp cleans up cleanly
    appState.heldCodeMatches.set(codeKey, matches);

    for (const m of matches) {
      appState.activeKeyVisuals.set(m.keyIdx, m.kind);
      appState.testedPhysicalKeys.add(m.keyIdx);
      appState.testedLayerKeys.add(`${m.layerIdx}:${m.keyIdx}`);
    }

    if (!ev.isRepeat) {
      const total = activeKeyTotal();
      const justFinishedAll =
        total > 0 && prevTestedCount < total && testedCountFor(total) === total;
      if (justFinishedAll) {
        soundBeeper.beepCompleted();
      } else {
        soundBeeper.beepKey({ matched: matches.length > 0 });
      }
      pushEventLog(ev, matches);
    }
    appState.lastKeyEvent = { ...ev, matched: matches.length > 0 };
    updateKeyVisualStates();
    updateCoverageMeta();
    renderActiveModifiers(ev.modifiers || []);
    if (matches.length > 0) {
      appState.selectedKeyIdx = matches[0].keyIdx;
      renderInspector(matches[0].keyIdx, appState.lastKeyEvent);
    } else {
      renderInspector(appState.selectedKeyIdx, appState.lastKeyEvent);
    }
  } else if (ev.action === "up") {
    const prevMatches = appState.heldCodeMatches.get(codeKey) || [];
    appState.heldCodeMatches.delete(codeKey);
    for (const m of prevMatches) {
      appState.activeKeyVisuals.delete(m.keyIdx);
    }
    // Sweep any active physical key whose binding across layers matches ev.zmk
    for (const keyIdx of Array.from(appState.activeKeyVisuals.keys())) {
      const layers = appState.config.layers || [];
      let matched = false;
      for (let l = 0; l < layers.length; l++) {
        const b = resolveEffectiveBinding(l, keyIdx);
        if (b && (b.tap === ev.zmk || b.hold === ev.zmk)) {
          matched = true;
          break;
        }
      }
      if (matched) appState.activeKeyVisuals.delete(keyIdx);
    }
    updateKeyVisualStates();
    renderActiveModifiers(ev.modifiers || []);
  }
}

// MARK: - Rendering

function computeUnitSize() {
  if (!appState.config) return;
  const stageRect = els.keyboardStage.getBoundingClientRect();
  const availW = Math.max(320, stageRect.width - 48);
  const availH = Math.max(220, stageRect.height - 48);
  const { widthU, heightU } = appState.config.layout;
  const byW = availW / Math.max(1, widthU);
  const byH = availH / Math.max(1, heightU);
  appState.unitPx = Math.max(32, Math.min(72, Math.floor(Math.min(byW, byH))));
}

function renderKeyboard() {
  const cfg = appState.config;
  if (!cfg) return;

  computeUnitSize();
  const u = appState.unitPx;
  const gap = Math.max(4, Math.round(u * 0.08));
  const { keys, widthU, heightU } = cfg.layout;

  els.keyboardCanvas.innerHTML = "";
  els.keyboardCanvas.style.width = `${Math.round(widthU * u)}px`;
  els.keyboardCanvas.style.height = `${Math.round(heightU * u)}px`;

  keys.forEach((k, idx) => {
    const keyEl = document.createElement("button");
    keyEl.type = "button";
    keyEl.className = "keycap";
    keyEl.dataset.keyIdx = String(idx);
    if (appState.selectedKeyIdx === idx) keyEl.classList.add("is-selected");

    const wPx = Math.max(20, Math.round(k.w * u - gap));
    const hPx = Math.max(20, Math.round(k.h * u - gap));
    const xPx = k.x * u;
    const yPx = k.y * u;

    keyEl.style.left = `${xPx}px`;
    keyEl.style.top = `${yPx}px`;
    keyEl.style.width = `${wPx}px`;
    keyEl.style.height = `${hPx}px`;

    if (k.r && Math.abs(k.r) > 0.01) {
      const ox = (k.rx - k.x) * u;
      const oy = (k.ry - k.y) * u;
      keyEl.style.transformOrigin = `${ox}px ${oy}px`;
      keyEl.style.transform = `rotate(${k.r}deg)`;
    }

    // Optional physical key index badge
    const idxEl = document.createElement("span");
    idxEl.className = "keycap-idx";
    idxEl.textContent = String(idx);
    if (!appState.showKeyIndices) idxEl.classList.add("hidden");
    keyEl.appendChild(idxEl);

    // Tested check dot
    const dotEl = document.createElement("span");
    dotEl.className = "keycap-tested-dot";
    keyEl.appendChild(dotEl);

    keyEl.title = `#${idx}`;
    keyEl.addEventListener("click", () => {
      appState.selectedKeyIdx = idx;
      renderInspector(idx, appState.lastKeyEvent);
      updateKeyVisualStates();
      // Keep focus off button so Space/Enter stay intercepted
      keyEl.blur();
    });

    els.keyboardCanvas.appendChild(keyEl);
  });

  updateKeyVisualStates();
}

function updateKeyVisualStates() {
  const keyEls = els.keyboardCanvas.querySelectorAll(".keycap");
  for (const el of keyEls) {
    const idx = Number(el.dataset.keyIdx);
    const visualKind = appState.activeKeyVisuals.get(idx);
    el.classList.toggle("is-active", visualKind === "primary");
    el.classList.toggle("is-hold-active", visualKind === "hold");
    el.classList.toggle(
      "is-tested",
      appState.showTestedMarks && appState.testedPhysicalKeys.has(idx)
    );
    el.classList.toggle("is-selected", appState.selectedKeyIdx === idx);
  }
}

/** Key count of the layout currently on screen (variants can be smaller than the keymap). */
function activeKeyTotal() {
  return appState.config?.layout?.keys?.length || appState.config?.keyCount || 0;
}

function testedCountFor(total = activeKeyTotal()) {
  let n = 0;
  for (const idx of appState.testedPhysicalKeys) {
    if (idx < total) n++;
  }
  return n;
}

function updateCoverageMeta() {
  if (!appState.config) {
    els.metaCoverage.textContent = t("metaCoverage", { tested: 0, total: 0, pct: 0 });
    return;
  }
  const total = activeKeyTotal();
  const tested = testedCountFor(total);
  const pct = total > 0 ? Math.round((tested / total) * 100) : 0;
  els.metaCoverage.textContent = t("metaCoverage", { tested, total, pct });
}

function renderActiveModifiers(mods) {
  if (!mods || mods.length === 0) {
    els.activeModsBar.innerHTML = `<span class="muted">${escapeHtml(t("modsEmpty"))}</span>`;
    return;
  }
  els.activeModsBar.innerHTML = mods
    .map((m) => `<span class="mod-pill">${escapeHtml(displayForKey(m))} (${escapeHtml(m)})</span>`)
    .join("");
}

function renderInspector(keyIdx, lastEvent) {
  const interceptedBadge = lastEvent
    ? `<span class="tag ${lastEvent.intercepted ? "tag-ok" : "tag-warn"}">${escapeHtml(
        lastEvent.intercepted ? t("inspInterceptedYes") : t("inspInterceptedNo")
      )}</span>`
    : `<span class="muted">—</span>`;

  const matchBadge = lastEvent
    ? `<span class="tag ${lastEvent.matched ? "tag-ok" : "tag-warn"}">${escapeHtml(
        lastEvent.matched ? t("inspMatchedYes") : t("inspMatchedNo")
      )}</span>`
    : `<span class="muted">—</span>`;

  const rows = [
    `<div class="insp-row"><span>${escapeHtml(t("inspLastKey"))}</span><strong>${escapeHtml(
      lastEvent?.zmk || "—"
    )}</strong></div>`,
    `<div class="insp-row"><span>${escapeHtml(t("inspBrowserCode"))}</span><code>${escapeHtml(
      lastEvent?.code || "—"
    )}</code></div>`,
    `<div class="insp-row"><span>${escapeHtml(t("inspInterception"))}</span>${interceptedBadge}</div>`,
    `<hr class="insp-sep"/>`,
    `<div class="insp-row"><span>${escapeHtml(t("inspPosition"))}</span><strong>${
      keyIdx !== null && keyIdx !== undefined ? `#${keyIdx}` : "—"
    }</strong></div>`,
    `<div class="insp-row"><span>${escapeHtml(t("inspMatched"))}</span>${matchBadge}</div>`,
  ];

  els.inspectorCard.innerHTML = rows.join("");
}

function renderEventLog() {
  if (appState.eventLog.length === 0) {
    els.eventLogList.innerHTML = `<div class="muted">${escapeHtml(t("eventLogEmpty"))}</div>`;
    return;
  }
  els.eventLogList.innerHTML = appState.eventLog
    .map(
      (item) => `
      <div class="log-item ${item.matched ? "is-matched" : ""}">
        <span class="log-time">${item.ts}</span>
        <span class="log-key">${escapeHtml(item.zmk)}</span>
        <span class="log-match">${escapeHtml(item.matchStr || t("unmatchedKey"))}</span>
      </div>`
    )
    .join("");
}

function pushEventLog(ev, matches) {
  const matchStr =
    matches.length > 0
      ? matches.map((m) => `#${m.keyIdx}`).join(", ")
      : "";

  appState.eventLog.unshift({
    ts: new Date().toLocaleTimeString(appState.lang === "zh" ? "zh-CN" : "en-US", { hour12: false }),
    zmk: ev.zmk,
    code: ev.code,
    matchStr,
    matched: matches.length > 0,
    intercepted: ev.intercepted,
  });
  if (appState.eventLog.length > 40) appState.eventLog.length = 40;
  renderEventLog();
}

function renderLockStatus(status) {
  appState.lockStatus = status;
  els.interceptToggle.checked = status.interceptEnabled;

  if (!status.interceptEnabled) {
    els.lockBadge.className = "lock-badge is-off";
    els.lockBadge.textContent = t("lockBadgeOff");
  } else if (status.isTypingInInput) {
    els.lockBadge.className = "lock-badge is-paused";
    els.lockBadge.textContent = t("lockBadgePaused");
  } else if (status.isFullscreenLocked) {
    els.lockBadge.className = "lock-badge is-locked";
    els.lockBadge.textContent = t("lockBadgeLocked");
  } else {
    els.lockBadge.className = "lock-badge is-active";
    els.lockBadge.textContent = t("lockBadgeActive");
  }

  els.fullscreenLockBtn.textContent = status.isFullscreenLocked
    ? t("btnFullscreenExit")
    : status.keyboardLockSupported
      ? t("btnFullscreenEnter")
      : t("btnFullscreenMode");
}

function renderDevices(devices) {
  appState.hidDevices = devices;
  if (!devices || devices.length === 0) {
    els.devicesList.innerHTML = `<span class="device-pill is-muted">${escapeHtml(t("devicesEmptyHint"))}</span>`;
    return;
  }
  els.devicesList.innerHTML = devices
    .map(
      (d) =>
        `<span class="device-pill is-connected" title="VID: ${d.vendorId} PID: ${d.productId}">⌨️ ${escapeHtml(
          d.name
        )}</span>`
    )
    .join("");
}

function setBanner(msgOrKey, type = "info", params = null) {
  if (!msgOrKey) {
    appState.lastBanner = null;
    els.statusBanner.classList.add("hidden");
    return;
  }
  appState.lastBanner = { msgOrKey, type, params };
  els.statusBanner.className = `status-banner is-${type}`;
  els.statusBanner.textContent = params !== null ? t(msgOrKey, params) : msgOrKey;
}

function renderPresets() {
  els.presetBar.innerHTML = "";
  PRESET_CONFIGS.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset-chip";
    btn.textContent = t(p.labelKey);
    btn.addEventListener("click", () => {
      els.repoUrlInput.value = p.url;
      loadFromUrlInput();
      btn.blur();
    });
    els.presetBar.appendChild(btn);
  });
}

function applyTheme(theme) {
  appState.theme = theme === "light" ? "light" : "dark";
  if (appState.theme === "light") {
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  els.themeToggleBtn.textContent =
    appState.theme === "light" ? t("themeToDark") : t("themeToLight");
  els.themeToggleBtn.title = t("themeTitle");
  try {
    localStorage.setItem("zmk_tester_theme", appState.theme);
  } catch {
    // ignore
  }
}

function applyLanguage(lang) {
  appState.lang = lang === "en" ? "en" : "zh";
  document.documentElement.lang = appState.lang === "zh" ? "zh-CN" : "en";
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });

  els.lockHint.innerHTML = t("lockHintHtml");
  els.langToggleBtn.textContent = t("langToggleText");
  els.langToggleBtn.title = t("langTitle");
  els.themeToggleBtn.textContent =
    appState.theme === "light" ? t("themeToDark") : t("themeToLight");
  els.themeToggleBtn.title = t("themeTitle");
  els.loadBtn.textContent = appState.isLoading ? t("loadingBtn") : t("loadBtn");

  if (typeof hidMatrixClient !== "undefined" && hidMatrixClient) {
    if (!hidMatrixClient.hidSupported) {
      els.connectHidBtn.title = t("hidUnsupported");
    } else {
      els.connectHidBtn.title = "";
    }
    if (hidMatrixClient.isConnected) {
      els.connectHidBtn.textContent = t("disconnectHidBtn");
      els.hidBadge.textContent = t("hidConnectedBadge");
    } else {
      els.connectHidBtn.textContent = t("connectHidBtn");
    }
  }

  renderPresets();
  renderDevices(appState.hidDevices);
  renderLockStatus(appState.lockStatus);
  renderActiveModifiers(keyboardCtrl ? Array.from(keyboardCtrl.activeModifiers) : []);
  renderInspector(appState.selectedKeyIdx, appState.lastKeyEvent);
  renderEventLog();
  updateCoverageMeta();

  if (appState.config) {
    const cfg = appState.config;
    const repoLabel = cfg.isDemo ? t("demoRepoLabel") : cfg.repoLabel;
    els.metaRepo.textContent = `${repoLabel} · ${cfg.keymapPath}`;
    els.metaLayout.textContent = t("metaLayoutPrefix", {
      name: cfg.layout.name,
      source: cfg.layout.source,
    });
    renderKeyboard();
  }

  if (appState.lastBanner && appState.lastBanner.params !== null) {
    setBanner(appState.lastBanner.msgOrKey, appState.lastBanner.type, appState.lastBanner.params);
  }

  try {
    localStorage.setItem("zmk_tester_lang", appState.lang);
  } catch {
    // ignore
  }
}

/**
 * Switch the displayed physical layout without reloading the config. Key
 * positions do not change (all candidates share the same key count), so the
 * test progress survives the switch.
 */
function applyLayoutChoice(layoutId) {
  const cfg = appState.config;
  if (!cfg || !Array.isArray(cfg.layouts)) return;

  const next = cfg.layouts.find((l) => String(l.id) === String(layoutId));
  if (!next) return;

  cfg.layout = next;
  els.metaLayout.textContent = t("metaLayoutPrefix", {
    name: next.name,
    source: next.source,
  });
  renderKeyboard();
  updateKeyVisualStates();
  updateCoverageMeta();
  renderInspector(appState.selectedKeyIdx, appState.lastKeyEvent);
}

function applyLoadedConfig(cfg, sourceUrl = null) {
  appState.config = cfg;
  appState.activeLayerIndex = 0;
  appState.activeKeyVisuals.clear();
  appState.heldCodeMatches.clear();
  appState.testedPhysicalKeys.clear();
  appState.testedLayerKeys.clear();
  appState.selectedKeyIdx = null;

  const repoLabel = cfg.isDemo ? t("demoRepoLabel") : cfg.repoLabel;
  const branchTag = cfg.currentBranch ? ` (${cfg.currentBranch})` : "";
  els.metaRepo.textContent = `${repoLabel}${branchTag} · ${cfg.keymapPath}`;
  els.metaLayout.textContent = t("metaLayoutPrefix", {
    name: cfg.layout.name,
    source: cfg.layout.source,
  });
  updateCoverageMeta();

  // Populate branch selector if multiple branches exist in repo
  if (cfg.branches && cfg.branches.length > 1) {
    els.branchSelectWrap.classList.remove("hidden");
    els.branchSelect.innerHTML = cfg.branches
      .map(
        (b) =>
          `<option value="${escapeHtml(b)}"${b === cfg.currentBranch ? " selected" : ""}>${escapeHtml(
            b
          )}${b === cfg.defaultBranch ? " (default)" : ""}</option>`
      )
      .join("");
  } else {
    els.branchSelectWrap.classList.add("hidden");
  }

  // Keymap selector: keep the control visible even with a single keymap so it
  // never looks like the feature disappeared.
  if (cfg.availableKeymaps && cfg.availableKeymaps.length > 0) {
    els.keymapSelectWrap.classList.remove("hidden");
    els.keymapSelect.innerHTML = cfg.availableKeymaps
      .map(
        (kp) =>
          `<option value="${escapeHtml(kp)}"${kp === cfg.keymapPath ? " selected" : ""}>${escapeHtml(
            kp
          )}</option>`
      )
      .join("");
    els.keymapSelect.disabled = cfg.availableKeymaps.length <= 1;
    els.keymapSelect.title = cfg.availableKeymaps.length <= 1 ? t("keymapSelectSingle") : "";
  } else {
    els.keymapSelectWrap.classList.add("hidden");
  }

  // Populate layout selector with every variant that fits this keymap
  const layoutChoices = Array.isArray(cfg.layouts) && cfg.layouts.length
    ? cfg.layouts
    : cfg.layout
    ? [{ ...cfg.layout, id: cfg.layout.id || "__layout__" }]
    : [];

  if (layoutChoices.length > 0) {
    els.layoutSelectWrap.classList.remove("hidden");
    els.layoutSelect.innerHTML = layoutChoices
      .map((l) => {
        const label = t("layoutOptionLabel", {
          name: l.name || l.id,
          keys: Array.isArray(l.keys) ? l.keys.length : 0,
        });
        return `<option value="${escapeHtml(String(l.id))}"${
          l.id === cfg.layout?.id ? " selected" : ""
        } title="${escapeHtml(l.source || "")}">${escapeHtml(label)}</option>`;
      })
      .join("");
    els.layoutSelect.disabled = layoutChoices.length <= 1;
    els.layoutSelect.title = layoutChoices.length <= 1 ? t("layoutSelectSingle") : "";
  } else {
    els.layoutSelectWrap.classList.add("hidden");
  }

  renderKeyboard();
  renderInspector(null, appState.lastKeyEvent);

  if (sourceUrl) {
    try {
      localStorage.setItem("zmk_tester_last_url", sourceUrl);
    } catch {
      // ignore storage errors
    }
  }
  setBanner("bannerLoaded", "success", {
    repo: `${repoLabel}${branchTag}`,
    count: cfg.keyCount,
    layers: cfg.layers.length,
  });
}

// MARK: - Loading Handlers

async function loadFromUrlInput(preferredKeymap = null, preferredBranch = null) {
  const url = els.repoUrlInput.value.trim();
  if (!url) {
    setBanner("bannerNeedUrl", "warn", {});
    return;
  }
  const token = els.tokenInput.value.trim() || null;
  appState.isLoading = true;
  els.loadBtn.disabled = true;
  els.loadBtn.textContent = t("loadingBtn");

  if (preferredBranch) {
    setBanner("bannerBranchSwitching", "info", { branch: preferredBranch });
  } else {
    setBanner("bannerLoading", "info", { url });
  }

  try {
    const cfg = await loadZmkFromGitHub(url, { token, preferredKeymap, preferredBranch });
    let effectiveUrl = url;
    if (cfg.owner && cfg.repo && cfg.currentBranch) {
      effectiveUrl = `https://github.com/${cfg.owner}/${cfg.repo}/tree/${cfg.currentBranch}`;
      els.repoUrlInput.value = effectiveUrl;
      try {
        const u = new URL(window.location.href);
        u.searchParams.set("config", effectiveUrl);
        window.history.replaceState({}, "", u.toString());
      } catch {
        // ignore history errors
      }
    }
    applyLoadedConfig(cfg, effectiveUrl);
    els.repoUrlInput.blur();
  } catch (err) {
    setBanner("bannerLoadError", "error", { msg: err.message });
  } finally {
    appState.isLoading = false;
    els.loadBtn.disabled = false;
    els.loadBtn.textContent = t("loadBtn");
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// MARK: - Bootstrap & Event Wiring

function handleHidStatusChange(status) {
  if (status.isConnected) {
    els.hidBadge.classList.remove("hidden");
    els.hidBadge.textContent = t("hidConnectedBadge");
    els.connectHidBtn.textContent = t("disconnectHidBtn");
    setBanner("hidConnectedMsg", "success", { name: status.deviceName });
  } else {
    els.hidBadge.classList.add("hidden");
    els.connectHidBtn.textContent = t("connectHidBtn");
  }
}

function handleHidMatrixEvent(ev) {
  if (!appState.config?.layout?.keys) return;

  const keys = appState.config.layout.keys;
  const targetIdx = ev.position >= 0 && ev.position < keys.length ? ev.position : -1;
  const isMatched = targetIdx >= 0;
  const keyMeta = isMatched ? keys[targetIdx] : null;
  const hasRc = keyMeta && keyMeta.row !== undefined && keyMeta.col !== undefined;
  const sideLabel = ev.source === 0xff ? "Central" : `Peripheral #${ev.source}`;
  const eventLabel = hasRc ? `[Pos #${ev.position} · R${keyMeta.row}C${keyMeta.col}]` : `[Pos #${ev.position}]`;
  const codeText = hasRc ? `Row:${keyMeta.row} Col:${keyMeta.col} (${sideLabel})` : `Pos:${ev.position} (${sideLabel})`;

  if (ev.pressed) {
    const prevTestedCount = testedCountFor();
    if (isMatched) {
      appState.activeKeyVisuals.set(targetIdx, "primary");
      appState.testedPhysicalKeys.add(targetIdx);
      appState.selectedKeyIdx = targetIdx;
      const total = activeKeyTotal();
      const justFinishedAll =
        total > 0 && prevTestedCount < total && testedCountFor(total) === total;
      if (justFinishedAll) {
        soundBeeper.beepCompleted();
      } else {
        soundBeeper.beepKey({ matched: true });
      }
    } else {
      soundBeeper.beepKey({ matched: false });
    }

    appState.lastKeyEvent = {
      action: "down",
      zmk: eventLabel,
      code: codeText,
      matched: isMatched,
      intercepted: true,
      source: "webhid-matrix",
    };

    pushEventLog(
      {
        zmk: `${t("hidLogTag")} ${eventLabel}`,
        code: codeText,
        intercepted: true,
      },
      isMatched ? [{ keyIdx: targetIdx }] : []
    );

    updateKeyVisualStates();
    updateCoverageMeta();
    renderInspector(isMatched ? targetIdx : appState.selectedKeyIdx, appState.lastKeyEvent);
  } else if (isMatched) {
    appState.activeKeyVisuals.delete(targetIdx);
    updateKeyVisualStates();
  }
}

const hidMatrixClient = new WebHidMatrixClient({
  onMatrixEvent: handleHidMatrixEvent,
  onStatusChange: handleHidStatusChange,
});

const keyboardCtrl = new KeyboardController({
  onKeyEvent: handleKeyEvent,
  onStatusChange: renderLockStatus,
  onDevicesChange: renderDevices,
});

async function loadBuiltInDemo() {
  const cfg = await loadZmkFromRawText(SAMPLE_CORNE_KEYMAP, "corne.keymap", {
    "config/corne-layouts.dtsi": SAMPLE_CORNE_LAYOUT_DTSI,
  });
  cfg.isDemo = true;
  applyLoadedConfig(cfg);
}

function init() {
  // Restore theme & language preferences
  let initTheme = "dark";
  let initLang = (navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en";
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const queryLang = urlParams.get("lang");
    if (queryLang === "zh" || queryLang === "en") {
      initLang = queryLang;
    } else {
      const savedLang = localStorage.getItem("zmk_tester_lang");
      if (savedLang === "zh" || savedLang === "en") {
        initLang = savedLang;
      }
    }
    const queryTheme = urlParams.get("theme");
    if (queryTheme === "light" || queryTheme === "dark") {
      initTheme = queryTheme;
    } else {
      const savedTheme = localStorage.getItem("zmk_tester_theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        initTheme = savedTheme;
      } else if (window.matchMedia?.("(prefers-color-scheme: light)").matches) {
        initTheme = "light";
      }
    }
  } catch {
    // ignore storage errors
  }

  applyTheme(initTheme);
  applyLanguage(initLang);

  // Top-right theme & language toggles
  els.themeToggleBtn.addEventListener("click", () => {
    applyTheme(appState.theme === "dark" ? "light" : "dark");
    els.themeToggleBtn.blur();
  });

  els.langToggleBtn.addEventListener("click", () => {
    applyLanguage(appState.lang === "zh" ? "en" : "zh");
    els.langToggleBtn.blur();
  });

  // Load button & Enter in URL input
  els.loadBtn.addEventListener("click", () => loadFromUrlInput());
  els.repoUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      loadFromUrlInput();
    }
  });
  els.repoUrlInput.addEventListener("focus", () => renderLockStatus({ ...appState.lockStatus, isTypingInInput: true }));
  els.repoUrlInput.addEventListener("blur", () => renderLockStatus({ ...appState.lockStatus, isTypingInInput: keyboardCtrl.isTypingInInput() }));
  els.tokenInput.addEventListener("focus", () => renderLockStatus({ ...appState.lockStatus, isTypingInInput: true }));
  els.tokenInput.addEventListener("blur", () => renderLockStatus({ ...appState.lockStatus, isTypingInInput: keyboardCtrl.isTypingInInput() }));

  // Branch switcher
  els.branchSelect.addEventListener("change", () => {
    loadFromUrlInput(null, els.branchSelect.value);
    els.branchSelect.blur();
  });

  // Keymap switcher for multi-keymap repos
  els.keymapSelect.addEventListener("change", () => {
    const activeBranch = els.branchSelectWrap.classList.contains("hidden")
      ? null
      : els.branchSelect.value || null;
    loadFromUrlInput(els.keymapSelect.value, activeBranch);
    els.keymapSelect.blur();
  });

  els.layoutSelect.addEventListener("change", () => {
    applyLayoutChoice(els.layoutSelect.value);
    els.layoutSelect.blur();
  });

  // Advanced panel toggle
  els.advancedToggleBtn.addEventListener("click", () => {
    els.advancedPanel.classList.toggle("hidden");
    els.advancedToggleBtn.blur();
  });

  // Local folder / file upload
  els.folderInput.addEventListener("change", async () => {
    if (!els.folderInput.files?.length) return;
    try {
      const cfg = await loadZmkFromFileList(els.folderInput.files);
      applyLoadedConfig(cfg);
    } catch (err) {
      setBanner("bannerLocalError", "error", { msg: err.message });
    }
  });

  els.fileInput.addEventListener("change", async () => {
    if (!els.fileInput.files?.length) return;
    try {
      const cfg = await loadZmkFromFileList(els.fileInput.files);
      applyLoadedConfig(cfg);
    } catch (err) {
      setBanner("bannerFileError", "error", { msg: err.message });
    }
  });

  // Paste raw .keymap modal
  els.openRawModalBtn.addEventListener("click", () => {
    els.rawModal.classList.remove("hidden");
    els.rawKeymapText.focus();
  });
  els.closeRawModalBtn.addEventListener("click", () => {
    els.rawModal.classList.add("hidden");
  });
  els.loadRawBtn.addEventListener("click", async () => {
    const txt = els.rawKeymapText.value.trim();
    if (!txt) return;
    try {
      const cfg = await loadZmkFromRawText(txt);
      els.rawModal.classList.add("hidden");
      applyLoadedConfig(cfg);
    } catch (err) {
      setBanner("bannerParseError", "error", { msg: err.message });
    }
  });

  // Demo config button
  els.loadDemoBtn.addEventListener("click", async () => {
    try {
      await loadBuiltInDemo();
    } catch (err) {
      setBanner("bannerParseError", "error", { msg: err.message });
    }
    els.loadDemoBtn.blur();
  });

  // Interception controls
  els.interceptToggle.addEventListener("change", () => {
    const enabled = els.interceptToggle.checked;
    keyboardCtrl.setInterceptEnabled(enabled);
    if (hidMatrixClient.isConnected) {
      hidMatrixClient
        .setMode(enabled ? TESTER_MODE.INTERCEPT : TESTER_MODE.PASSTHROUGH)
        .catch(() => {});
    }
    els.interceptToggle.blur();
  });

  window.addEventListener("beforeunload", () => {
    if (hidMatrixClient.isConnected) {
      hidMatrixClient.disconnect().catch(() => {});
    }
  });

  els.fullscreenLockBtn.addEventListener("click", () => {
    if (appState.lockStatus.isFullscreenLocked || document.fullscreenElement) {
      keyboardCtrl.exitFullscreenLock();
    } else {
      keyboardCtrl.enterFullscreenLock();
    }
    els.fullscreenLockBtn.blur();
  });

  // WebHID direct physical matrix button
  els.connectHidBtn.addEventListener("click", async () => {
    try {
      const mode = els.interceptToggle.checked ? TESTER_MODE.INTERCEPT : TESTER_MODE.PASSTHROUGH;
      await hidMatrixClient.toggle(mode);
    } catch (err) {
      if (err.name !== "NotFoundError") {
        setBanner(err.message, "warn");
      }
    }
    els.connectHidBtn.blur();
  });

  // Stage options
  try {
    const savedSound = localStorage.getItem("zmk_tester_sound");
    if (savedSound !== null) {
      const on = savedSound !== "false";
      els.soundToggle.checked = on;
      soundBeeper.enabled = on;
    }
  } catch {
    // ignore storage errors
  }

  els.soundToggle.addEventListener("change", () => {
    soundBeeper.enabled = els.soundToggle.checked;
    try {
      localStorage.setItem("zmk_tester_sound", String(soundBeeper.enabled));
    } catch {
      // ignore
    }
    if (soundBeeper.enabled) {
      soundBeeper.beepKey({ matched: true });
    }
    els.soundToggle.blur();
  });

  els.showIndicesToggle.addEventListener("change", () => {
    appState.showKeyIndices = els.showIndicesToggle.checked;
    renderKeyboard();
    els.showIndicesToggle.blur();
  });

  els.resetTestedBtn.addEventListener("click", () => {
    appState.testedPhysicalKeys.clear();
    appState.testedLayerKeys.clear();
    updateKeyVisualStates();
    updateCoverageMeta();
    els.resetTestedBtn.blur();
  });

  els.clearLogBtn.addEventListener("click", () => {
    appState.eventLog = [];
    renderEventLog();
    els.clearLogBtn.blur();
  });

  // Drag & drop .keymap support anywhere on stage
  els.keyboardStage.addEventListener("dragover", (e) => {
    e.preventDefault();
    els.keyboardStage.classList.add("is-dragover");
  });
  els.keyboardStage.addEventListener("dragleave", () => {
    els.keyboardStage.classList.remove("is-dragover");
  });
  els.keyboardStage.addEventListener("drop", async (e) => {
    e.preventDefault();
    els.keyboardStage.classList.remove("is-dragover");
    if (e.dataTransfer?.files?.length) {
      try {
        const cfg = await loadZmkFromFileList(e.dataTransfer.files);
        applyLoadedConfig(cfg);
      } catch (err) {
        setBanner("bannerDropError", "error", { msg: err.message });
      }
    }
  });

  // Responsive resize: only re-render when unitPx actually changes
  const ro = new ResizeObserver(() => {
    if (!appState.config) return;
    const prevU = appState.unitPx;
    computeUnitSize();
    if (appState.unitPx !== prevU) {
      renderKeyboard();
    }
  });
  ro.observe(els.keyboardStage);

  keyboardCtrl.start();
  renderDevices([]);

  // Check URL ?config=... query parameter for shareable GitHub Pages links!
  const params = new URLSearchParams(window.location.search);
  const queryConfig = params.get("config");
  const savedUrl = (() => {
    try {
      return localStorage.getItem("zmk_tester_last_url");
    } catch {
      return null;
    }
  })();

  if (queryConfig) {
    els.repoUrlInput.value = queryConfig;
    loadFromUrlInput();
  } else {
    if (savedUrl) {
      els.repoUrlInput.value = savedUrl;
    }
    loadBuiltInDemo().catch((err) => {
      setBanner("bannerParseError", "error", { msg: err.message });
    });
  }
}

init();
