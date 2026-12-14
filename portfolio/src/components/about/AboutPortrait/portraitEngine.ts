// @ts-nocheck
import { FLOW_G, FLOW_MAX_PX, FLOW_B64 } from "./flowData";
import { playDizzyWarble, playPortraitBurst } from "../../../engines/audioEngine";

export type PortraitTheme = "dark" | "light";

export interface PortraitOptions {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  getTheme: () => PortraitTheme;
  onMoodChange?: (moodIndex: number) => void;
}

export interface PortraitController {
  setEmotion: (moodIndex: number, autoCalmSec?: number) => void;
  randomMood: () => void;
  replay: () => void;
  setTheme: (theme: PortraitTheme) => void;
  pause: () => void;
  resume: () => void;
  destroy: () => void;
}

export const MOOD_NAMES = [
  "Calm",
  "Happy",
  "Laughing",
  "Wink",
  "Cool",
  "Shy",
  "Thinking",
  "Confused",
  "Surprised",
  "Skeptical",
  "Annoyed",
  "Sleepy",
] as const;

export const PRIMARY_MOOD_IDS = [0, 1, 3, 6, 8] as const;
export const SECONDARY_MOOD_IDS = [2, 4, 5, 7, 9, 10, 11] as const;

const MAPS: Record<string, string> = {
  darkCalm: "/portrait/darkCalm.png",
  lightCalm: "/portrait/lightCalm.png",
  darkHappy: "/portrait/darkHappy.png",
  lightHappy: "/portrait/lightHappy.png",
  darkLaughing: "/portrait/darkLaughing.png",
  lightLaughing: "/portrait/lightLaughing.png",
  darkWink: "/portrait/darkWink.png",
  lightWink: "/portrait/lightWink.png",
  darkThinking: "/portrait/darkThinking.png",
  lightThinking: "/portrait/lightThinking.png",
  darkSurprised: "/portrait/darkSurprised.png",
  lightSurprised: "/portrait/lightSurprised.png",
  darkSkeptical: "/portrait/darkSkeptical.png",
  lightSkeptical: "/portrait/lightSkeptical.png",
  darkAnnoyed: "/portrait/darkAnnoyed.png",
  lightAnnoyed: "/portrait/lightAnnoyed.png",
  darkConfused: "/portrait/darkConfused.png",
  lightConfused: "/portrait/lightConfused.png",
  darkCool: "/portrait/darkCool.png",
  lightCool: "/portrait/lightCool.png",
  darkShy: "/portrait/darkShy.png",
  lightShy: "/portrait/lightShy.png",
  darkSleepy: "/portrait/darkSleepy.png",
  lightSleepy: "/portrait/lightSleepy.png",
  darkPoseUL: "/portrait/darkPoseUL.png",
  lightPoseUL: "/portrait/lightPoseUL.png",
  darkPoseU: "/portrait/darkPoseU.png",
  lightPoseU: "/portrait/lightPoseU.png",
  darkPoseUR: "/portrait/darkPoseUR.png",
  lightPoseUR: "/portrait/lightPoseUR.png",
  darkPoseL: "/portrait/darkPoseL.png",
  lightPoseL: "/portrait/lightPoseL.png",
  darkPoseR: "/portrait/darkPoseR.png",
  lightPoseR: "/portrait/lightPoseR.png",
  darkPoseDL: "/portrait/darkPoseDL.png",
  lightPoseDL: "/portrait/lightPoseDL.png",
  darkPoseD: "/portrait/darkPoseD.png",
  lightPoseD: "/portrait/lightPoseD.png",
  darkPoseDR: "/portrait/darkPoseDR.png",
  lightPoseDR: "/portrait/lightPoseDR.png",
  lightPoseG01: "/portrait/lightPoseG01.png",
  darkPoseG01: "/portrait/darkPoseG01.png",
  lightPoseG02: "/portrait/lightPoseG02.png",
  darkPoseG02: "/portrait/darkPoseG02.png",
  lightPoseG04: "/portrait/lightPoseG04.png",
  darkPoseG04: "/portrait/darkPoseG04.png",
  lightPoseG05: "/portrait/lightPoseG05.png",
  darkPoseG05: "/portrait/darkPoseG05.png",
  lightPoseG10: "/portrait/lightPoseG10.png",
  darkPoseG10: "/portrait/darkPoseG10.png",
  lightPoseG11: "/portrait/lightPoseG11.png",
  darkPoseG11: "/portrait/darkPoseG11.png",
  lightPoseG12: "/portrait/lightPoseG12.png",
  darkPoseG12: "/portrait/darkPoseG12.png",
  lightPoseG13: "/portrait/lightPoseG13.png",
  darkPoseG13: "/portrait/darkPoseG13.png",
  lightPoseG14: "/portrait/lightPoseG14.png",
  darkPoseG14: "/portrait/darkPoseG14.png",
  lightPoseG15: "/portrait/lightPoseG15.png",
  darkPoseG15: "/portrait/darkPoseG15.png",
  lightPoseG16: "/portrait/lightPoseG16.png",
  darkPoseG16: "/portrait/darkPoseG16.png",
  lightPoseG20: "/portrait/lightPoseG20.png",
  darkPoseG20: "/portrait/darkPoseG20.png",
  lightPoseG21: "/portrait/lightPoseG21.png",
  darkPoseG21: "/portrait/darkPoseG21.png",
  lightPoseG22: "/portrait/lightPoseG22.png",
  darkPoseG22: "/portrait/darkPoseG22.png",
  lightPoseG23: "/portrait/lightPoseG23.png",
  darkPoseG23: "/portrait/darkPoseG23.png",
  lightPoseG24: "/portrait/lightPoseG24.png",
  darkPoseG24: "/portrait/darkPoseG24.png",
  lightPoseG25: "/portrait/lightPoseG25.png",
  darkPoseG25: "/portrait/darkPoseG25.png",
  lightPoseG26: "/portrait/lightPoseG26.png",
  darkPoseG26: "/portrait/darkPoseG26.png",
  lightPoseG31: "/portrait/lightPoseG31.png",
  darkPoseG31: "/portrait/darkPoseG31.png",
  lightPoseG32: "/portrait/lightPoseG32.png",
  darkPoseG32: "/portrait/darkPoseG32.png",
  lightPoseG34: "/portrait/lightPoseG34.png",
  darkPoseG34: "/portrait/darkPoseG34.png",
  lightPoseG35: "/portrait/lightPoseG35.png",
  darkPoseG35: "/portrait/darkPoseG35.png",
  lightPoseG40: "/portrait/lightPoseG40.png",
  darkPoseG40: "/portrait/darkPoseG40.png",
  lightPoseG41: "/portrait/lightPoseG41.png",
  darkPoseG41: "/portrait/darkPoseG41.png",
  lightPoseG42: "/portrait/lightPoseG42.png",
  darkPoseG42: "/portrait/darkPoseG42.png",
  lightPoseG43: "/portrait/lightPoseG43.png",
  darkPoseG43: "/portrait/darkPoseG43.png",
  lightPoseG44: "/portrait/lightPoseG44.png",
  darkPoseG44: "/portrait/darkPoseG44.png",
  lightPoseG45: "/portrait/lightPoseG45.png",
  darkPoseG45: "/portrait/darkPoseG45.png",
  lightPoseG46: "/portrait/lightPoseG46.png",
  darkPoseG46: "/portrait/darkPoseG46.png",
  lightPoseG50: "/portrait/lightPoseG50.png",
  darkPoseG50: "/portrait/darkPoseG50.png",
  lightPoseG51: "/portrait/lightPoseG51.png",
  darkPoseG51: "/portrait/darkPoseG51.png",
  lightPoseG52: "/portrait/lightPoseG52.png",
  darkPoseG52: "/portrait/darkPoseG52.png",
  lightPoseG53: "/portrait/lightPoseG53.png",
  darkPoseG53: "/portrait/darkPoseG53.png",
  lightPoseG54: "/portrait/lightPoseG54.png",
  darkPoseG54: "/portrait/darkPoseG54.png",
  lightPoseG55: "/portrait/lightPoseG55.png",
  darkPoseG55: "/portrait/darkPoseG55.png",
  lightPoseG56: "/portrait/lightPoseG56.png",
  darkPoseG56: "/portrait/darkPoseG56.png",
  lightPoseG61: "/portrait/lightPoseG61.png",
  darkPoseG61: "/portrait/darkPoseG61.png",
  lightPoseG62: "/portrait/lightPoseG62.png",
  darkPoseG62: "/portrait/darkPoseG62.png",
  lightPoseG64: "/portrait/lightPoseG64.png",
  darkPoseG64: "/portrait/darkPoseG64.png",
  lightPoseG65: "/portrait/lightPoseG65.png",
  darkPoseG65: "/portrait/darkPoseG65.png",
};

export function createPortrait({
  canvas,
  stage,
  getTheme,
  onMoodChange,
}: PortraitOptions): PortraitController {
  const POSE_GRID = 7;
  const POSE_COUNT = 49;
  const POSE_CENTER = 24;
  const POSE_NAMES = ["UL", "G01", "G02", "U", "G04", "G05", "UR", "G10", "G11", "G12", "G13", "G14", "G15", "G16", "G20", "G21", "G22", "G23", "G24", "G25", "G26", "L", "G31", "G32", "C", "G34", "G35", "R", "G40", "G41", "G42", "G43", "G44", "G45", "G46", "G50", "G51", "G52", "G53", "G54", "G55", "G56", "DL", "G61", "G62", "D", "G64", "G65", "DR"];
  const POSE_KEYS_LIGHT = ["lightPoseUL", "lightPoseG01", "lightPoseG02", "lightPoseU", "lightPoseG04", "lightPoseG05", "lightPoseUR", "lightPoseG10", "lightPoseG11", "lightPoseG12", "lightPoseG13", "lightPoseG14", "lightPoseG15", "lightPoseG16", "lightPoseG20", "lightPoseG21", "lightPoseG22", "lightPoseG23", "lightPoseG24", "lightPoseG25", "lightPoseG26", "lightPoseL", "lightPoseG31", "lightPoseG32", "lightCalm", "lightPoseG34", "lightPoseG35", "lightPoseR", "lightPoseG40", "lightPoseG41", "lightPoseG42", "lightPoseG43", "lightPoseG44", "lightPoseG45", "lightPoseG46", "lightPoseG50", "lightPoseG51", "lightPoseG52", "lightPoseG53", "lightPoseG54", "lightPoseG55", "lightPoseG56", "lightPoseDL", "lightPoseG61", "lightPoseG62", "lightPoseD", "lightPoseG64", "lightPoseG65", "lightPoseDR"];
  const POSE_KEYS_DARK = ["darkPoseUL", "darkPoseG01", "darkPoseG02", "darkPoseU", "darkPoseG04", "darkPoseG05", "darkPoseUR", "darkPoseG10", "darkPoseG11", "darkPoseG12", "darkPoseG13", "darkPoseG14", "darkPoseG15", "darkPoseG16", "darkPoseG20", "darkPoseG21", "darkPoseG22", "darkPoseG23", "darkPoseG24", "darkPoseG25", "darkPoseG26", "darkPoseL", "darkPoseG31", "darkPoseG32", "darkCalm", "darkPoseG34", "darkPoseG35", "darkPoseR", "darkPoseG40", "darkPoseG41", "darkPoseG42", "darkPoseG43", "darkPoseG44", "darkPoseG45", "darkPoseG46", "darkPoseG50", "darkPoseG51", "darkPoseG52", "darkPoseG53", "darkPoseG54", "darkPoseG55", "darkPoseG56", "darkPoseDL", "darkPoseG61", "darkPoseG62", "darkPoseD", "darkPoseG64", "darkPoseG65", "darkPoseDR"];
  const SRC_SIZE = 160;
  const TAU = Math.PI * 2;

  const FONT5X7 = {
    A: ["01110","10001","10001","11111","10001","10001","10001"],
    B: ["11110","10001","10001","11110","10001","10001","11110"],
    C: ["01110","10001","10000","10000","10000","10001","01110"],
    D: ["11110","10001","10001","10001","10001","10001","11110"],
    E: ["11111","10000","10000","11110","10000","10000","11111"],
    F: ["11111","10000","10000","11110","10000","10000","10000"],
    G: ["01110","10001","10000","10111","10001","10001","01110"],
    H: ["10001","10001","10001","11111","10001","10001","10001"],
    I: ["01110","00100","00100","00100","00100","00100","01110"],
    J: ["00111","00010","00010","00010","10010","10010","01100"],
    K: ["10001","10010","10100","11000","10100","10010","10001"],
    L: ["10000","10000","10000","10000","10000","10000","11111"],
    M: ["10001","11011","10101","10101","10001","10001","10001"],
    N: ["10001","11001","10101","10011","10001","10001","10001"],
    O: ["01110","10001","10001","10001","10001","10001","01110"],
    P: ["11110","10001","10001","11110","10000","10000","10000"],
    Q: ["01110","10001","10001","10001","10101","10010","01101"],
    R: ["11110","10001","10001","11110","10100","10010","10001"],
    S: ["01111","10000","10000","01110","00001","00001","11110"],
    T: ["11111","00100","00100","00100","00100","00100","00100"],
    U: ["10001","10001","10001","10001","10001","10001","01110"],
    V: ["10001","10001","10001","10001","10001","01010","00100"],
    W: ["10001","10001","10001","10101","10101","11011","10001"],
    X: ["10001","10001","01010","00100","01010","10001","10001"],
    Y: ["10001","10001","01010","00100","00100","00100","00100"],
    Z: ["11111","00001","00010","00100","01000","10000","11111"],
    "!": ["00100","00100","00100","00100","00100","00000","00100"],
    ".": ["00000","00000","00000","00000","00000","00100","00100"],
    ",": ["00000","00000","00000","00000","00000","00100","01000"],
    "'": ["00100","00100","00000","00000","00000","00000","00000"],
    "-": ["00000","00000","00000","01110","00000","00000","00000"],
    "?": ["01110","10001","00010","00100","00100","00000","00100"],
    " ": ["00000","00000","00000","00000","00000","00000","00000"],
  };

  const MOOD_COUNT = 12;
  const MOOD_KEYS_LIGHT = ["lightCalm", "lightHappy", "lightLaughing", "lightWink", "lightCool", "lightShy", "lightThinking", "lightConfused", "lightSurprised", "lightSkeptical", "lightAnnoyed", "lightSleepy"];
  const MOOD_KEYS_DARK = ["darkCalm", "darkHappy", "darkLaughing", "darkWink", "darkCool", "darkShy", "darkThinking", "darkConfused", "darkSurprised", "darkSkeptical", "darkAnnoyed", "darkSleepy"];
  const MOOD_NAMES = ["Calm", "Happy", "Laughing", "Wink", "Cool", "Shy", "Thinking", "Confused", "Surprised", "Skeptical", "Annoyed", "Sleepy"];
  const PRIMARY_MOODS = new Set([0, 1, 3, 6, 8]);

  const MOOD_SPEECH = {
    1: ["HEY! GOOD TO SEE YOU.", "GLAD YOU STOPPED BY."],
    2: ["HAHA, LOVE THAT!", "OKAY THAT'S FUNNY."],
    3: ["OH, YOU FOUND THIS.", "NICE CLICK."],
    4: ["STAY SMOOTH.", "ALL GOOD HERE."],
    5: ["OH, STOP IT...", "THANKS FOR VISITING."],
    6: ["HMM... GOOD IDEA.", "RECOLLECTING..."],
    7: ["WHOA, STOP SPINNING!", "WAIT... I'M DIZZY!", "HOLD ON, SLOW DOWN!"],
    8: ["WHOA, EASY THERE!", "WAIT A SECOND!"],
    9: ["REALLY? AGAIN?", "I SEE WHAT YOU DID."],
    10: [
      "HEY, DON'T DO THAT.",
      "STOP POKING ME.",
      "FIXED MY HAIR...",
      "I'M WATCHING YOU.",
    ],
    11: ["STILL THERE?", "NEED COFFEE...", "ZZZ..."],
  };



  // Filmic Dizzy / Wobble state triggered by spinning or shaking cursor
  let dizzyAmp = 0;
  let dizzyTime = 0;
  let dizzyDir = 1;

  // Peak 160x160 native studio settings (matching 01_about_anuj_dighe HTML reference)
  const state = {
    theme: getTheme(),
    style: "halftone",
    grid: 160,
    dotSize: 1.03,
    threshold: 0.15,
    speed: 1.25,
    wave: 1.15,
    scatter: 220,
    arc: 42,
    ripple: true,
    emotions: true,
    headTrack: true,
    flowAmt: 100,
    blastRadius: 95,
    blastForce: 120,
    blastHold: 1.4,
    recollectSpeed: 1.0,
    recollectRandomness: 70,
  };

  const imgBuf = {};
  const inflight = new Map<string, Promise<any>>();
  let needsHydrate = false;

  function ensureKey(k: string) {
    if (imgBuf[k]) return Promise.resolve(imgBuf[k]);
    if (inflight.has(k)) return inflight.get(k);
    const p = loadImgData(MAPS[k])
      .then((data) => {
        if (!destroyed) imgBuf[k] = data;
        inflight.delete(k);
        return data;
      })
      .catch(() => {
        inflight.delete(k);
        return null;
      });
    inflight.set(k, p);
    return p;
  }

  async function ensureKeys(keyList: string[], concurrency = 8) {
    const queue = keyList.filter((k) => MAPS[k] && !imgBuf[k]);
    if (!queue.length) return;
    let cursor = 0;
    const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
      while (!destroyed && cursor < queue.length) {
        const key = queue[cursor++];
        await ensureKey(key);
      }
    });
    await Promise.all(workers);
  }

  let dotCount = 0;
  let curG = 160;
  let dTx, dTy, dGx, dGy, dR = [], dGold, dSx, dSy, dCx, dCy, dDelay, dDur, dRx, dRy, dHeadMask;
  let pRadsGrid = [], pGoldGrid = [];
  let dPoseFxCell = [], dPoseFyCell = [];
  let bState, bOx, bOy, bVx, bVy, bHold, bStartX, bStartY, bArcX, bArcY, bRecT, bRecDur;
  let totalDuration = 4.4;

  const flowGrids = POSE_NAMES.map((name) => {
    const bin = atob(FLOW_B64[name]);
    const fx = new Float32Array(FLOW_G * FLOW_G);
    const fy = new Float32Array(FLOW_G * FLOW_G);
    for (let i = 0; i < FLOW_G * FLOW_G; i++) {
      let vx = bin.charCodeAt(i * 2); if (vx > 127) vx -= 256;
      let vy = bin.charCodeAt(i * 2 + 1); if (vy > 127) vy -= 256;
      fx[i] = (vx / 127) * FLOW_MAX_PX;
      fy[i] = (vy / 127) * FLOW_MAX_PX;
    }
    return { fx, fy };
  });

  function sampleFlow(grid, nx, ny) {
    const u = Math.max(0, Math.min(FLOW_G - 1.001, nx * (FLOW_G - 1)));
    const v = Math.max(0, Math.min(FLOW_G - 1.001, ny * (FLOW_G - 1)));
    const x0 = Math.floor(u), y0 = Math.floor(v);
    const x1 = Math.min(FLOW_G - 1, x0 + 1), y1 = Math.min(FLOW_G - 1, y0 + 1);
    const tx = u - x0, ty = v - y0;
    const i00 = y0 * FLOW_G + x0, i10 = y0 * FLOW_G + x1, i01 = y1 * FLOW_G + x0, i11 = y1 * FLOW_G + x1;
    const fx = (grid.fx[i00] * (1 - tx) + grid.fx[i10] * tx) * (1 - ty) + (grid.fx[i01] * (1 - tx) + grid.fx[i11] * tx) * ty;
    const fy = (grid.fy[i00] * (1 - tx) + grid.fy[i10] * tx) * (1 - ty) + (grid.fy[i01] * (1 - tx) + grid.fy[i11] * tx) * ty;
    return [fx, fy];
  }

  let targetMood = 0;
  const moodW = new Float32Array(MOOD_COUNT);
  moodW[0] = 1;
  let moodTimer = 0;
  let pokeCount = 0;
  let lastPokeTs = 0;
  const moodLineIdx = new Int32Array(MOOD_COUNT);

  let headX = 0, headY = 0, headVx = 0, headVy = 0;

  // Subtle autonomous idle glances (active ONLY when cursor is outside portrait stage)
  const idleLife = {
    nextAt: 0,
    phase: "rest", // "rest" | "glance"
    endAt: 0,
    tx: 0,
    ty: 0,
  };
  const GLANCE_TARGETS = [
    [-0.62, -0.36],
    [0.64, -0.22],
    [-0.50, 0.34],
    [0.52, 0.30],
    [0.0, -0.58],
    [-0.72, 0.04],
    [0.72, -0.05],
  ];
  let lastGlanceIdx = -1;

  // Dizzy head-whirl transition into Confused (7x7 360-deg orbit + dot swirl!)
  let dizzySpinT = 0;
  const DIZZY_DUR = 0.78;

  // Dot-matrix speech bubble + self-aware onboarding hints spoken by the portrait itself
  let bubbleDots = [];
  let bubbleState = "hidden";
  let bubbleTime = 0;
  let hintBubbleTimer = 0;

  const guide = {
    settledAt: 0,
    hasMoved: false,
    firstMoveAt: 0,
    hasClicked: false,
    firstClickAt: 0,
    hasShaken: false,
    shownMoveHint: false,
    shownClickHint: false,
    shownShakeHint: false,
  };

  const shockwaves = [];
  const ambient = [];

  let mode = "play";
  let simTime = 0;
  let lastTs = 0;
  let scatterBlend = 0;
  let activeBlastCount = 0;

  const view = { w: 980, h: 600, dpr: 1, scale: 1, offX: 190, offY: 10 };
  let pointer = { x: 300, y: 270, normX: 0, normY: 0, active: false };

  const ctx = canvas.getContext("2d", { alpha: true })!;
  const prefersReduced =
    typeof window !== "undefined" &&
    Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  let destroyed = false;
  let booted = false;
  let paused = false;
  let rafId = 0;

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function loadImgData(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = SRC_SIZE;
        c.height = SRC_SIZE;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0, SRC_SIZE, SRC_SIZE);
        resolve(g.getImageData(0, 0, SRC_SIZE, SRC_SIZE).data);
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    // Center the 600x600 portrait cleanly inside the dedicated pure stage
    const fitCss = Math.min(rect.width - 20, rect.height - 16, 590);
    view.w = rect.width;
    view.h = rect.height;
    view.dpr = dpr;
    view.scale = (fitCss / 600) * dpr;
    view.offX = ((rect.width - fitCss) * 0.5) * dpr;
    view.offY = ((rect.height - fitCss) * 0.5 + 8) * dpr;
  }

  function initAmbient() {
    ambient.length = 0;
    const rand = mulberry32(991122);
    for (let i = 0; i < 52; i++) {
      const a = rand() * TAU;
      const rad = 220 + rand() * 165;
      const x = 300 + Math.cos(a) * rad * 1.4;
      const y = 305 + Math.sin(a) * rad * 0.96;
      ambient.push({
        x, y,
        r: 0.8 + rand() * 1.05,
        fx: (rand() - 0.5) * 10,
        fy: (rand() - 0.5) * 10,
        spd: 0.6 + rand() * 0.7,
        ph: rand() * TAU,
      });
    }
  }

  // Parametric 5x7 dot-matrix speech bubble
  function spawnDotSpeechBubble(rawText) {
    const text = rawText.toUpperCase();
    const pitch = 2.35;
    const charStep = 6 * pitch;
    const textW = text.length * charStep - pitch;
    const textH = 7 * pitch;

    const padX = 18;
    const padY = 12;
    const bw = Math.min(340, textW + padX * 2);
    const bh = textH + padY * 2;
    const bx = Math.max(246, 582 - bw);
    const by = 14;
    const rad = 13;

    const nextDots = [];
    const addDot = (tx, ty, isBorder, normX) => {
      const ang = Math.random() * TAU;
      const dist = 22 + Math.random() * 48;
      const sx = tx + Math.cos(ang) * dist;
      const sy = ty + Math.sin(ang) * dist - 10;
      const delay = isBorder
        ? normX * 0.22 + Math.random() * 0.06
        : 0.14 + normX * 0.52 + Math.random() * 0.04;
      nextDots.push({ tx, ty, sx, sy, r: isBorder ? 1.15 : 1.08, isBorder, delay });
    };

    const segStep = 3.2;
    const sampleLine = (x1, y1, x2, y2) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.round(len / segStep));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;
        addDot(x, y, true, (x - bx) / bw);
      }
    };
    const sampleArc = (cx, cy, r, a0, a1) => {
      const len = Math.abs(a1 - a0) * r;
      const n = Math.max(2, Math.round(len / segStep));
      for (let k = 1; k < n; k++) {
        const a = a0 + (a1 - a0) * (k / n);
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        addDot(x, y, true, (x - bx) / bw);
      }
    };

    sampleLine(bx + rad, by, bx + bw - rad, by);
    sampleArc(bx + bw - rad, by + rad, rad, -Math.PI / 2, 0);
    sampleLine(bx + bw, by + rad, bx + bw, by + bh - rad);
    sampleArc(bx + bw - rad, by + bh - rad, rad, 0, Math.PI / 2);

    const tailRight = bx + 48;
    const tailTipX = bx + 28;
    const tailTipY = by + bh + 15;
    const tailLeft = bx + 32;
    sampleLine(bx + bw - rad, by + bh, tailRight, by + bh);
    sampleLine(tailRight, by + bh, tailTipX, tailTipY);
    sampleLine(tailTipX, tailTipY, tailLeft, by + bh);
    sampleLine(tailLeft, by + bh, bx + rad, by + bh);

    sampleArc(bx + rad, by + bh - rad, rad, Math.PI / 2, Math.PI);
    sampleLine(bx, by + bh - rad, bx, by + rad);
    sampleArc(bx + rad, by + rad, rad, Math.PI, Math.PI * 1.5);

    const startX = bx + (bw - textW) / 2;
    const startY = by + (bh - textH) / 2;
    for (let ci = 0; ci < text.length; ci++) {
      const glyph = FONT5X7[text[ci]] || FONT5X7[" "];
      const gx0 = startX + ci * charStep;
      for (let row = 0; row < 7; row++) {
        const bits = glyph[row];
        for (let col = 0; col < 5; col++) {
          if (bits[col] === "1") {
            const tx = gx0 + col * pitch;
            const ty = startY + row * pitch;
            addDot(tx, ty, false, (tx - bx) / bw);
          }
        }
      }
    }

    bubbleDots = nextDots;
    bubbleState = "in";
    bubbleTime = 0;
  }

  function showPortraitHint(text, durationSec = 4.0) {
    spawnDotSpeechBubble(text);
    hintBubbleTimer = durationSec;
  }

  function dismissBubble() {
    hintBubbleTimer = 0;
    if (bubbleState === "in") {
      bubbleState = "out";
      bubbleTime = 0;
    }
  }

  function setEmotion(moodIndex: number, autoCalmSec = 0) {
    if (mode !== "settled") {
      mode = "settled";
      simTime = totalDuration;
      scatterBlend = 0;
    }
    targetMood = moodIndex;
    moodTimer = autoCalmSec;
    hintBubbleTimer = 0;
    onMoodChange?.(moodIndex);

    const activeKeys = state.theme === "light" ? MOOD_KEYS_LIGHT : MOOD_KEYS_DARK;
    const reqKey = activeKeys[moodIndex];
    if (reqKey && !imgBuf[reqKey]) {
      ensureKey(reqKey).then((data) => {
        if (data && !destroyed) scheduleHydrate();
      });
    }

    if (moodIndex === 0) {
      dismissBubble();
      if (prefersReduced && booted) {
        moodW.fill(0);
        moodW[0] = 1;
        drawFrame(performance.now());
      }
      return;
    }

    if (moodIndex === 7 && !prefersReduced) {
      dizzySpinT = DIZZY_DUR;
      dizzyDir = Math.random() > 0.5 ? 1 : -1;
      if (dizzyAmp < 0.85) {
        dizzyAmp = 0.85;
        dizzyTime = 0;
      }
      playDizzyWarble();
    } else {
      dizzySpinT = 0;
    }

    const lines = MOOD_SPEECH[moodIndex];
    const line = lines[moodLineIdx[moodIndex]++ % lines.length];
    if (!prefersReduced) {
      spawnDotSpeechBubble(line);
    } else if (booted) {
      moodW.fill(0);
      moodW[moodIndex] = 1;
      drawFrame(performance.now());
    }
  }

  function clearBlasts() {
    if (bState) {
      bState.fill(0);
      bOx.fill(0);
      bOy.fill(0);
      bVx.fill(0);
      bVy.fill(0);
      bHold.fill(0);
    }
    activeBlastCount = 0;
    shockwaves.length = 0;
    setEmotion(0, 0);
  }

  function sampleMap(data, G, isLight) {
    const intensity = new Float32Array(G * G);
    const goldFlags = new Uint8Array(G * G);
    for (let gy = 0; gy < G; gy++) {
      const sy0 = Math.floor((gy / G) * SRC_SIZE);
      const sy1 = Math.max(sy0 + 1, Math.floor(((gy + 1) / G) * SRC_SIZE));
      const inBandY = gy / G >= 0.34 && gy / G <= 0.56;
      for (let gx = 0; gx < G; gx++) {
        const sx0 = Math.floor((gx / G) * SRC_SIZE);
        const sx1 = Math.max(sx0 + 1, Math.floor(((gx + 1) / G) * SRC_SIZE));
        const inBand = inBandY && gx / G >= 0.22 && gx / G <= 0.78;
        let sumLum = 0, goldHits = 0, cnt = 0;
        for (let sy = sy0; sy < sy1 && sy < SRC_SIZE; sy++) {
          for (let sx = sx0; sx < sx1 && sx < SRC_SIZE; sx++) {
            const idx = (sy * SRC_SIZE + sx) * 4;
            const r = data[idx], g = data[idx + 1], b = data[idx + 2];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            sumLum += lum;
            if (inBand) {
              const warm = r - b;
              if (!isLight && warm > 36 && lum > 0.20) goldHits++;
              if (isLight && warm > 26 && lum > 0.10 && lum < 0.72) goldHits++;
            }
            cnt++;
          }
        }
        const avgLum = cnt ? sumLum / cnt : 0;
        const idx = gy * G + gx;
        intensity[idx] = isLight ? 1 - avgLum : avgLum;
        // Specs & portrait use pure monochrome ink dots (no tan/gold discoloration on glasses)
      }
    }
    return { intensity, goldFlags };
  }

  // Deterministic stipple hash in [0, 1] for organic halftone edge dissolution
  function cellHash(gx, gy) {
    let h = Math.imul(gx + 17, 374761393) ^ Math.imul(gy + 31, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function computeRadii(intensity, goldFlags, G, CELL, isLight, darkIntRef) {
    const radii = new Float32Array(G * G);
    // Hybrid Light-Mode Detail Pipeline: 3x3 unsharp micro-detail enhancement + dark-map 3D skin-plane recovery
    let srcInt = intensity;
    if (isLight) {
      const normL = new Float32Array(G * G);
      for (let i = 0; i < G * G; i++) {
        normL[i] = Math.max(0, Math.min(1, (intensity[i] - 0.048) / 0.952));
      }
      const enhanced = new Float32Array(G * G);
      for (let gy = 0; gy < G; gy++) {
        const y0 = gy > 0 ? gy - 1 : 0;
        const y2 = gy + 1 < G ? gy + 1 : G - 1;
        for (let gx = 0; gx < G; gx++) {
          const x0 = gx > 0 ? gx - 1 : 0;
          const x2 = gx + 1 < G ? gx + 1 : G - 1;
          const i = gy * G + gx;
          const mean3 =
            (normL[y0 * G + x0] + normL[y0 * G + gx] + normL[y0 * G + x2] +
             normL[gy * G + x0] + normL[i]           + normL[gy * G + x2] +
             normL[y2 * G + x0] + normL[y2 * G + gx] + normL[y2 * G + x2]) / 9;
          let vSharp = Math.max(0, Math.min(1, normL[i] + 0.50 * (normL[i] - mean3)));
          if (darkIntRef) {
            const dVal = darkIntRef[i];
            if (dVal > 0.25) {
              const skinMask = Math.min(1, (dVal - 0.25) / 0.22);
              const skinTone = (0.082 + (1 - Math.min(1, dVal)) * 0.165) * skinMask;
              if (skinTone > vSharp) vSharp = skinTone;
            }
          }
          enhanced[i] = vSharp;
        }
      }
      srcInt = enhanced;
    }

    const thresh = isLight ? 0.072 : state.threshold;
    for (let gy = 0; gy < G; gy++) {
      const ny = (gy + 0.5) / G;
      let bottomFade = 1;
      if (ny > 0.79) {
        const t = Math.min(1, (ny - 0.79) / 0.205);
        bottomFade = 1 - t * t * (3 - 2 * t);
      }
      for (let gx = 0; gx < G; gx++) {
        const i = gy * G + gx;
        const v = srcInt[i];
        const isGold = goldFlags[i] === 1;
        if (v > thresh || isGold) {
          const nx = (gx + 0.5) / G;
          let sideFade = 1;
          if (ny > 0.64) {
            const edgeDist = Math.min(nx, 1 - nx);
            if (edgeDist < 0.13) {
              const st = Math.min(1, (0.13 - edgeDist) / 0.125);
              sideFade = 1 - st * st * (3 - 2 * st);
            }
          }
          const edgeFade = bottomFade * sideFade;
          if (edgeFade < 0.995) {
            const h = cellHash(gx, gy);
            if (h > Math.pow(edgeFade, 0.74)) continue;
          }
          const eff = isGold ? Math.max(v, isLight ? 0.58 : 0.62) : v;
          const norm = Math.max(0, Math.min(1, (eff - thresh * 0.5) / (1 - thresh * 0.5)));
          const rScale = edgeFade < 0.995 ? (0.42 + 0.58 * Math.sqrt(edgeFade)) : 1;
          if (isLight) {
            radii[i] = (0.085 + 0.395 * Math.pow(norm, 1.18)) * CELL * rScale;
          } else {
            radii[i] = (0.20 + 0.32 * Math.pow(norm, 0.80)) * CELL * state.dotSize * rScale;
          }
        }
      }
    }
    return radii;
  }

  function extractAndBuild(autoPlay = true) {
    const isLight = state.theme === "light";
    const keys = isLight ? MOOD_KEYS_LIGHT : MOOD_KEYS_DARK;
    const pKeys = isLight ? POSE_KEYS_LIGHT : POSE_KEYS_DARK;
    const baseKey = isLight ? "lightCalm" : "darkCalm";
    const baseData = imgBuf[baseKey];
    if (!baseData) return;
    const darkBaseData = imgBuf["darkCalm"] || baseData;

    const G = state.grid;
    curG = G;
    const CELL = 500 / G;

    const maps = keys.map((k) => sampleMap(imgBuf[k] || baseData, G, isLight));
    const darkMapsRef = isLight ? MOOD_KEYS_DARK.map((k) => sampleMap(imgBuf[k] || darkBaseData, G, false).intensity) : null;
    const rads = maps.map((m, idx) => computeRadii(m.intensity, m.goldFlags, G, CELL, isLight, darkMapsRef ? darkMapsRef[idx] : null));

    const pMaps = pKeys.map((k, idx) => (idx === POSE_CENTER ? maps[0] : sampleMap(imgBuf[k] || baseData, G, isLight)));
    const darkPoseRef = isLight ? POSE_KEYS_DARK.map((k, idx) => (idx === POSE_CENTER ? darkMapsRef[0] : sampleMap(imgBuf[k] || darkBaseData, G, false).intensity)) : null;
    pRadsGrid = pMaps.map((m, idx) => (idx === POSE_CENTER ? rads[0] : computeRadii(m.intensity, m.goldFlags, G, CELL, isLight, darkPoseRef ? darkPoseRef[idx] : null)));
    pGoldGrid = pMaps.map((m) => m.goldFlags);

    const activeMask = new Uint8Array(G * G);
    for (let i = 0; i < G * G; i++) {
      for (let m = 0; m < MOOD_COUNT; m++) {
        if (rads[m][i] > 0) { activeMask[i] = 1; break; }
      }
      if (!activeMask[i]) {
        for (let p = 0; p < POSE_COUNT; p++) {
          if (pRadsGrid[p][i] > 0) { activeMask[i] = 1; break; }
        }
      }
    }
    const keepIdx = [];
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        const i = gy * G + gx;
        if (
          activeMask[i] ||
          (gx > 0 && activeMask[i - 1]) ||
          (gx + 1 < G && activeMask[i + 1]) ||
          (gy > 0 && activeMask[i - G]) ||
          (gy + 1 < G && activeMask[i + G])
        ) {
          keepIdx.push(i);
        }
      }
    }

    dotCount = keepIdx.length;
    dTx = new Float32Array(dotCount);
    dTy = new Float32Array(dotCount);
    dGx = new Float32Array(dotCount);
    dGy = new Float32Array(dotCount);
    dR = Array.from({ length: MOOD_COUNT }, () => new Float32Array(dotCount));
    dPoseFxCell = Array.from({ length: POSE_COUNT }, () => new Float32Array(dotCount));
    dPoseFyCell = Array.from({ length: POSE_COUNT }, () => new Float32Array(dotCount));
    dGold = new Uint8Array(dotCount);
    dSx = new Float32Array(dotCount);
    dSy = new Float32Array(dotCount);
    dCx = new Float32Array(dotCount);
    dCy = new Float32Array(dotCount);
    dDelay = new Float32Array(dotCount);
    dDur = new Float32Array(dotCount);
    dRx = new Float32Array(dotCount);
    dRy = new Float32Array(dotCount);
    dHeadMask = new Float32Array(dotCount);

    bState = new Uint8Array(dotCount);
    bOx = new Float32Array(dotCount);
    bOy = new Float32Array(dotCount);
    bVx = new Float32Array(dotCount);
    bVy = new Float32Array(dotCount);
    bHold = new Float32Array(dotCount);
    bStartX = new Float32Array(dotCount);
    bStartY = new Float32Array(dotCount);
    bArcX = new Float32Array(dotCount);
    bArcY = new Float32Array(dotCount);
    bRecT = new Float32Array(dotCount);
    bRecDur = new Float32Array(dotCount);
    activeBlastCount = 0;

    const rand = mulberry32(20261212);
    let maxEnd = 0;

    for (let i = 0; i < dotCount; i++) {
      const cellIdx = keepIdx[i];
      const gx = cellIdx % G;
      const gy = (cellIdx - gx) / G;
      const nx = (gx + 0.5) / G;
      const ny = (gy + 0.5) / G;
      const tx = 50 + (gx + 0.5) * CELL;
      const ty = 50 + (gy + 0.5) * CELL;
      dTx[i] = tx;
      dTy[i] = ty;
      dGx[i] = gx;
      dGy[i] = gy;
      let isGold = 0;
      for (let m = 0; m < MOOD_COUNT; m++) {
        dR[m][i] = rads[m][cellIdx];
        if (maps[m].goldFlags[cellIdx]) isGold = 1;
      }
      for (let p = 0; p < POSE_COUNT; p++) {
        if (p === POSE_CENTER) continue;
        const [fx, fy] = sampleFlow(flowGrids[p], nx, ny);
        dPoseFxCell[p][i] = fx / CELL;
        dPoseFyCell[p][i] = fy / CELL;
      }
      dGold[i] = isGold;

      const ht = Math.max(0, Math.min(1, (0.76 - ny) / 0.24));
      dHeadMask[i] = ht * ht * (3 - 2 * ht);

      const fromBottom = Math.max(0, Math.min(1, (550 - ty) / 500));
      const theta = Math.atan2(ty - 305, tx - 300) + (rand() - 0.5) * 0.78;
      const dist = state.scatter * (0.62 + rand() * 0.92);
      const dx = Math.cos(theta) * dist;
      const dy = Math.sin(theta) * dist + 14 + rand() * 24;

      dSx[i] = tx + dx;
      dSy[i] = ty + dy;

      const perpSign = (tx >= 300 ? 1 : -1) * (rand() > 0.25 ? 1 : -1);
      const curveAmp = state.arc * (0.55 + rand() * 0.95);
      const len = Math.hypot(dx, dy) || 1;
      dCx[i] = tx + dx * 0.48 + (-dy / len) * curveAmp * perpSign;
      dCy[i] = ty + dy * 0.48 + (dx / len) * curveAmp * perpSign;

      const waveCurve = Math.sin(((tx - 50) / 500) * Math.PI) * -0.09;
      const delay = Math.max(0, fromBottom * state.wave + waveCurve + rand() * 0.20);
      const dur = 0.86 + rand() * 0.34;
      dDelay[i] = delay;
      dDur[i] = dur;
      if (delay + dur > maxEnd) maxEnd = delay + dur;
    }

    totalDuration = Math.max(1.2, maxEnd + 0.05);

    if (autoPlay) {
      playBottomUp();
    } else {
      mode = "settled";
      simTime = totalDuration;
      scatterBlend = 0;
    }
  }

  function blobRadiusAt(baseR, ang, blob) {
    return (
      baseR *
      (0.76 +
        blob.a1 * Math.sin(2 * ang + blob.p1) +
        blob.a2 * Math.cos(3 * ang + blob.p2) +
        blob.a3 * Math.sin(5 * ang + blob.p3))
    );
  }

  function triggerLocalBlast(cx, cy) {
    if (mode !== "settled") {
      if (mode === "scattered") {
        playBottomUp();
        return;
      }
    }

    const R = state.blastRadius * (0.78 + Math.random() * 0.46);
    const maxBound = R * 1.48;
    const maxBound2 = maxBound * maxBound;
    const blob = {
      a1: 0.14 + Math.random() * 0.16,
      a2: 0.10 + Math.random() * 0.14,
      a3: 0.05 + Math.random() * 0.09,
      p1: Math.random() * TAU,
      p2: Math.random() * TAU,
      p3: Math.random() * TAU,
    };
    const forceBase = state.blastForce * (0.82 + Math.random() * 0.36);
    const holdBase = state.blastHold;
    const randFactor = state.recollectRandomness / 100;
    const recSpeed = state.recollectSpeed;

    shockwaves.push({ x: cx, y: cy, scale: 0.08, targetR: R * 1.06, blob, alpha: 0.38 });

    let hitAny = false;
    for (let i = 0; i < dotCount; i++) {
      const dx = dTx[i] - cx;
      const dy = dTy[i] - cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > maxBound2) continue;

      const dist = Math.sqrt(d2) || 0.5;
      const angToDot = Math.atan2(dy, dx);
      const localR = blobRadiusAt(R, angToDot, blob) * (0.88 + Math.random() * 0.24);
      if (dist > localR) continue;

      hitAny = true;
      const falloff = Math.pow(Math.max(0, 1 - dist / localR), 1.15);
      const ang = angToDot + (Math.random() - 0.5) * 0.95;
      const impulse = forceBase * (0.45 + falloff * 1.15) * (0.75 + Math.random() * 0.55);

      bOx[i] += dRx[i];
      bOy[i] += dRy[i];
      dRx[i] = 0;
      dRy[i] = 0;

      bVx[i] = Math.cos(ang) * impulse * 4.8;
      bVy[i] = Math.sin(ang) * impulse * 4.8;

      const patchFromBottom = Math.max(0, Math.min(1, (cy + R - dTy[i]) / (2 * R)));
      const orderedHold = holdBase * (0.75 + patchFromBottom * 0.35);
      const randomHold = holdBase * (0.30 + Math.random() * 1.45);
      bHold[i] = orderedHold * (1 - randFactor) + randomHold * randFactor;

      bState[i] = 1;
      bRecT[i] = 0;
      bRecDur[i] = Math.max(0.22, (0.72 + randFactor * Math.random() * 0.78) / recSpeed);
    }

    if (hitAny) {
      playPortraitBurst();
    }

    if (hitAny && state.emotions) {
      const now = performance.now();
      if (!guide.hasClicked) {
        guide.hasClicked = true;
        guide.firstClickAt = now;
      }
      if (now - lastPokeTs > 7500) pokeCount = 0;
      pokeCount++;
      lastPokeTs = now;

      if (pokeCount === 1) {
        setEmotion(8, 3.4);
      } else if (pokeCount === 2) {
        setEmotion(9, 3.8);
      } else {
        setEmotion(10, 4.8);
      }
    }
  }

  function playBottomUp() {
    clearBlasts();
    mode = "play";
    simTime = 0;
    scatterBlend = 0;
    pokeCount = 0;
    guide.settledAt = 0;
  }

  function easeOutQuint(t) {
    const u = 1 - t;
    return 1 - u * u * u * u * u;
  }

  const inkBuckets = [[], [], [], []];
  const goldBucket = [];

  function drawFrame(now: number) {
    if (destroyed) return;
    if (paused && !prefersReduced) {
      rafId = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
    lastTs = now;

    if (mode === "play") {
      simTime += dt * state.speed;
      if (simTime >= totalDuration) {
        simTime = totalDuration;
        mode = "settled";
        guide.settledAt = now;
        if (needsHydrate) {
          needsHydrate = false;
          extractAndBuild(false);
        }
      }
    } else if (mode === "scattered") {
      scatterBlend += (1 - scatterBlend) * Math.min(1, dt * 6.5);
    } else {
      scatterBlend += (0 - scatterBlend) * Math.min(1, dt * 8);
    }

    // Self-guided dot-matrix speech hints from the portrait itself (replaces static HUD text)
    if (hintBubbleTimer > 0) {
      hintBubbleTimer -= dt;
      if (hintBubbleTimer <= 0 && targetMood === 0) {
        dismissBubble();
      }
    } else if (
      !prefersReduced &&
      state.emotions &&
      mode === "settled" &&
      targetMood === 0 &&
      activeBlastCount === 0 &&
      bubbleState === "hidden" &&
      guide.settledAt > 0
    ) {
      if (!guide.shownMoveHint && !guide.hasMoved && now - guide.settledAt > 1300) {
        guide.shownMoveHint = true;
        showPortraitHint("MOVE CURSOR AROUND.", 4.2);
      } else if (!guide.shownClickHint && guide.hasMoved && !guide.hasClicked && now - guide.firstMoveAt > 3600) {
        guide.shownClickHint = true;
        showPortraitHint("TRY CLICKING ON ME.", 4.0);
      } else if (!guide.shownShakeHint && guide.hasClicked && !guide.hasShaken && now - guide.firstClickAt > 5200) {
        guide.shownShakeHint = true;
        showPortraitHint("TRY SPINNING CURSOR!", 4.0);
      }
    }

    // Smooth 12-emotion morph weights + 22s idle Sleepy auto-trigger
    if (moodTimer > 0) {
      moodTimer -= dt;
      if (moodTimer <= 0) {
        setEmotion(0, 0);
      }
    } else if (
      state.emotions &&
      mode === "settled" &&
      targetMood === 0 &&
      activeBlastCount === 0 &&
      now - lastActivityTs > 22000
    ) {
      setEmotion(11, 0);
    }

    if (dizzyAmp > 0.003) {
      dizzyTime += dt;
      dizzyAmp *= Math.exp(-dt * 0.72);
      if (dizzyAmp < 0.005) dizzyAmp = 0;
    }

    const mLerp = Math.min(1, dt * 8.2);
    let wSum = 0;
    for (let m = 0; m < MOOD_COUNT; m++) {
      const tgt = m === targetMood ? 1 : 0;
      let nextW = moodW[m] + (tgt - moodW[m]) * mLerp;
      if (tgt === 0 && nextW < 0.018) nextW = 0;
      if (tgt === 1 && nextW > 0.985) nextW = 1;
      moodW[m] = nextW;
      wSum += nextW;
    }
    const activeMoods = [];
    const invSum = wSum > 0.0001 ? 1 / wSum : 1;
    for (let m = 0; m < MOOD_COUNT; m++) {
      moodW[m] *= invSum;
      if (moodW[m] > 0.001) activeMoods.push(m);
    }

    // Update dizzy whirl timer (spins head rapidly around 7x7 perimeter before snapping into Confused)
    let dizzySwirlAmp = 0;
    if (dizzySpinT > 0) {
      dizzySpinT = Math.max(0, dizzySpinT - dt);
      const prog = 1 - dizzySpinT / DIZZY_DUR; // 0 -> 1
      const ang = dizzyDir * prog * TAU * 1.35;
      const env = Math.sin(Math.min(1, prog * 1.12) * Math.PI);
      headX = Math.max(-1, Math.min(1, Math.cos(ang) * 0.94 * env));
      headY = Math.max(-1, Math.min(1, Math.sin(ang) * 0.86 * env));
      headVx = 0;
      headVy = 0;
      dizzySwirlAmp = env * 14.5;
    } else {
      let tgtHX = 0, tgtHY = 0;
      if (state.headTrack && targetMood === 0 && mode === "settled") {
        if (pointer.active) {
          // Cursor inside stage: yield immediately to direct tracking
          idleLife.phase = "rest";
          idleLife.nextAt = now + 4200 + Math.random() * 2800;
          tgtHX = pointer.normX;
          tgtHY = pointer.normY;
        } else if (activeBlastCount === 0 && now - lastActivityTs < 20000 && guide.settledAt > 0 && now - guide.settledAt > 2400) {
          // Cursor outside stage: natural occasional glances
          if (!idleLife.nextAt) idleLife.nextAt = now + 2600;
          if (idleLife.phase === "rest" && now >= idleLife.nextAt) {
            let pick = lastGlanceIdx;
            while (pick === lastGlanceIdx) pick = Math.floor(Math.random() * GLANCE_TARGETS.length);
            lastGlanceIdx = pick;
            idleLife.tx = GLANCE_TARGETS[pick][0];
            idleLife.ty = GLANCE_TARGETS[pick][1];
            idleLife.phase = "glance";
            idleLife.endAt = now + 1350 + Math.random() * 1150;
          } else if (idleLife.phase === "glance") {
            tgtHX = idleLife.tx;
            tgtHY = idleLife.ty;
            if (now >= idleLife.endAt) {
              idleLife.phase = "rest";
              idleLife.nextAt = now + 3400 + Math.random() * 3400;
            }
          }
        }
      }
      const isIdleGlance = !pointer.active && idleLife.phase === "glance";
      const kSpring = isIdleGlance ? 22.0 : 46.0;
      const kDamp = isIdleGlance ? 9.6 : 13.6;
      headVx += ((tgtHX - headX) * kSpring - headVx * kDamp) * dt;
      headVy += ((tgtHY - headY) * kSpring - headVy * kDamp) * dt;
      headX = Math.max(-1, Math.min(1, headX + headVx * dt));
      headY = Math.max(-1, Math.min(1, headY + headVy * dt));
      if (Math.abs(tgtHX - headX) < 0.001 && Math.abs(headVx) < 0.001) { headX = tgtHX; headVx = 0; }
      if (Math.abs(tgtHY - headY) < 0.001 && Math.abs(headVy) < 0.001) { headY = tgtHY; headVy = 0; }
    }

    // During the first 55% of dizzy spin, hold the spinning head poses before snapping into Confused face
    const effectiveMood = (dizzySpinT > DIZZY_DUR * 0.38) ? 0 : targetMood;
    if (effectiveMood !== targetMood) {
      // Keep calm spinning poses dominant while whirling, then morph crisply into Confused
      moodW[0] = Math.min(1, moodW[0] + (1 - moodW[0]) * Math.min(1, dt * 16));
      moodW[7] = Math.max(0, 1 - moodW[0]);
      activeMoods.length = 0;
      if (moodW[0] > 0.001) activeMoods.push(0);
      if (moodW[7] > 0.001) activeMoods.push(7);
    }

    const doHeadTurn = mode === "settled" && moodW[0] > 0.01 && (Math.abs(headX) > 0.003 || Math.abs(headY) > 0.003);
    const flowScale = (state.flowAmt / 100) * moodW[0];
    let p0 = POSE_CENTER, p1 = POSE_CENTER, p2 = POSE_CENTER, p3 = POSE_CENTER;
    let pw0 = 1, pw1 = 0, pw2 = 0, pw3 = 0;
    let isBlendingPoses = false;
    if (doHeadTurn) {
      // 5x5 grid (25 poses): 4 sub-cells per axis -> half the angular step, razor-sharp at every diagonal!
      const gxPos = (headX + 1) * 3; // 0..6
      const gyPos = (headY + 1) * 3; // 0..6
      const c0 = Math.min(5, Math.max(0, Math.floor(gxPos)));
      const r0 = Math.min(5, Math.max(0, Math.floor(gyPos)));
      const uRaw = Math.max(0, Math.min(1, gxPos - c0));
      const vRaw = Math.max(0, Math.min(1, gyPos - r0));
      // Quintic smoothstep snaps cleanly into each pose with minimal transition blur
      const u = uRaw * uRaw * uRaw * (uRaw * (uRaw * 6 - 15) + 10);
      const v = vRaw * vRaw * vRaw * (vRaw * (vRaw * 6 - 15) + 10);

      // Barycentric triangle split (blends AT MOST 3 adjacent poses — never 4-way double-exposure!)
      const iTL = r0 * POSE_GRID + c0;
      const iTR = iTL + 1;
      const iBL = iTL + POSE_GRID;
      const iBR = iBL + 1;
      if (u + v <= 1) {
        p0 = iTL; pw0 = 1 - u - v;
        p1 = iTR; pw1 = u;
        p2 = iBL; pw2 = v;
        p3 = iBR; pw3 = 0;
      } else {
        p0 = iBR; pw0 = u + v - 1;
        p1 = iTR; pw1 = 1 - v;
        p2 = iBL; pw2 = 1 - u;
        p3 = iTL; pw3 = 0;
      }
      const maxW = Math.max(pw0, pw1, pw2);
      isBlendingPoses = maxW < 0.94;
    }
    const G = curG;
    const Gm1 = G - 1.001;
    const gR0 = pRadsGrid[p0], gR1 = pRadsGrid[p1], gR2 = pRadsGrid[p2], gR3 = pRadsGrid[p3];
    const gG0 = pGoldGrid[p0], gG1 = pGoldGrid[p1], gG2 = pGoldGrid[p2], gG3 = pGoldGrid[p3];
    const pFx0 = dPoseFxCell[p0], pFx1 = dPoseFxCell[p1], pFx2 = dPoseFxCell[p2], pFx3 = dPoseFxCell[p3];
    const pFy0 = dPoseFyCell[p0], pFy1 = dPoseFyCell[p1], pFy2 = dPoseFyCell[p2], pFy3 = dPoseFyCell[p3];

    function sampleBilin(grid, sx, sy) {
      if (sx < 0 || sy < 0 || sx > Gm1 || sy > Gm1) return 0;
      const x0 = sx | 0, y0 = sy | 0;
      const fx = sx - x0, fy = sy - y0;
      const row0 = y0 * G + x0;
      const row1 = row0 + G;
      const a = grid[row0] + (grid[row0 + 1] - grid[row0]) * fx;
      const b = grid[row1] + (grid[row1 + 1] - grid[row1]) * fx;
      return a + (b - a) * fy;
    }

    resizeCanvas();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);

    const isLight = state.theme === "light";
    const inkColor = isLight ? "#0f1115" : "#f3efe8";
    const goldColor = isLight ? "#8e5f25" : "#dfb074";
    const mutedColor = isLight ? "rgba(130, 135, 148, 0.32)" : "rgba(102, 107, 120, 0.30)";

    // 1. Ambient particles
    const sec = now * 0.001;
    ctx.fillStyle = mutedColor;
    ctx.beginPath();
    for (let i = 0; i < ambient.length; i++) {
      const a = ambient[i];
      const ax = a.x + Math.sin(sec * a.spd + a.ph) * a.fx;
      const ay = a.y + Math.cos(sec * a.spd * 0.9 + a.ph) * a.fy;
      ctx.moveTo(ax + a.r, ay);
      ctx.arc(ax, ay, a.r, 0, TAU);
    }
    ctx.fill();

    // 2. Organic blob shockwave
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.scale += (1 - sw.scale) * Math.min(1, dt * 9.5);
      sw.alpha -= dt * 1.15;
      if (sw.alpha <= 0.01) {
        shockwaves.splice(i, 1);
      } else {
        ctx.save();
        ctx.strokeStyle = goldColor;
        ctx.globalAlpha = sw.alpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const steps = 48;
        for (let k = 0; k <= steps; k++) {
          const a = (k / steps) * TAU;
          const rr = blobRadiusAt(sw.targetR * sw.scale, a, sw.blob);
          const px = sw.x + Math.cos(a) * rr;
          const py = sw.y + Math.sin(a) * rr;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Portrait dots
    inkBuckets[0].length = 0;
    inkBuckets[1].length = 0;
    inkBuckets[2].length = 0;
    inkBuckets[3].length = 0;
    goldBucket.length = 0;

    const doRipple = state.ripple && mode === "settled";
    const mx = pointer.x;
    const my = pointer.y;
    const rRad = 66;
    const rRad2 = rRad * rRad;
    const springLerp = Math.min(1, dt * 11);
    const drag = Math.exp(-dt * 4.8);
    const aLen = activeMoods.length;
    const singleMood = aLen === 1 ? dR[activeMoods[0]] : null;
    const singleW = aLen === 1 ? moodW[activeMoods[0]] : 0;
    let blastsNow = 0;
    const breathY = !prefersReduced && mode === "settled" ? Math.sin(sec * 1.65) * 1.05 : 0;
    const hasDizzy = dizzyAmp > 0.005 && mode === "settled";
    const wobX = hasDizzy ? Math.sin(dizzyTime * 8.4 * dizzyDir) * 14.5 * dizzyAmp : 0;
    const wobY = hasDizzy ? Math.sin(dizzyTime * 16.8) * 4.2 * dizzyAmp : 0;
    const wobAngle = hasDizzy ? Math.cos(dizzyTime * 8.4 * dizzyDir) * 0.068 * dizzyAmp : 0;
    const cosWob = Math.cos(wobAngle);
    const sinWob = Math.sin(wobAngle);

    for (let i = 0; i < dotCount; i++) {
      let baseR = 0;
      let goldScore = 0;
      const useTurn = doHeadTurn && (singleMood ? activeMoods[0] === 0 : moodW[0] > 0.01);
      if (useTurn) {
        const gx = dGx[i], gy = dGy[i];
        const fx0 = pFx0[i], fx1 = pFx1[i], fx2 = pFx2[i], fx3 = pFx3[i];
        const fy0 = pFy0[i], fy1 = pFy1[i], fy2 = pFy2[i], fy3 = pFy3[i];
        const avgFx = (fx0 * pw0 + fx1 * pw1 + fx2 * pw2 + fx3 * pw3) * flowScale;
        const avgFy = (fy0 * pw0 + fy1 * pw1 + fy2 * pw2 + fy3 * pw3) * flowScale;

        let turnR = 0;
        if (pw0 > 0.002) {
          const sx = gx + (fx0 * flowScale - avgFx), sy = gy + (fy0 * flowScale - avgFy);
          turnR += sampleBilin(gR0, sx, sy) * pw0;
          const rx = sx + 0.5 | 0, ry = sy + 0.5 | 0;
          if (rx >= 0 && rx < G && ry >= 0 && ry < G && gG0[ry * G + rx]) goldScore += pw0;
        }
        if (pw1 > 0.002) {
          const sx = gx + (fx1 * flowScale - avgFx), sy = gy + (fy1 * flowScale - avgFy);
          turnR += sampleBilin(gR1, sx, sy) * pw1;
          const rx = sx + 0.5 | 0, ry = sy + 0.5 | 0;
          if (rx >= 0 && rx < G && ry >= 0 && ry < G && gG1[ry * G + rx]) goldScore += pw1;
        }
        if (pw2 > 0.002) {
          const sx = gx + (fx2 * flowScale - avgFx), sy = gy + (fy2 * flowScale - avgFy);
          turnR += sampleBilin(gR2, sx, sy) * pw2;
          const rx = sx + 0.5 | 0, ry = sy + 0.5 | 0;
          if (rx >= 0 && rx < G && ry >= 0 && ry < G && gG2[ry * G + rx]) goldScore += pw2;
        }
        if (pw3 > 0.002) {
          const sx = gx + (fx3 * flowScale - avgFx), sy = gy + (fy3 * flowScale - avgFy);
          turnR += sampleBilin(gR3, sx, sy) * pw3;
          const rx = sx + 0.5 | 0, ry = sy + 0.5 | 0;
          if (rx >= 0 && rx < G && ry >= 0 && ry < G && gG3[ry * G + rx]) goldScore += pw3;
        }

        if (singleMood) {
          baseR = turnR * singleW;
        } else {
          for (let k = 0; k < aLen; k++) {
            const m = activeMoods[k];
            baseR += (m === 0 ? turnR : dR[m][i]) * moodW[m];
          }
        }
      } else if (singleMood) {
        baseR = singleMood[i] * singleW;
      } else {
        for (let k = 0; k < aLen; k++) {
          const m = activeMoods[k];
          baseR += dR[m][i] * moodW[m];
        }
      }

      const isMorphing = isBlendingPoses || aLen > 1;
      const minCut = isMorphing ? (500 / G) * (isLight ? 0.13 : state.dotSize * 0.145) : 0.10;
      if (baseR < minCut) continue;

      let x, y, r, alpha;

      if (mode === "settled" && scatterBlend < 0.01) {
        const bs = bState[i];
        if (bs === 1) {
          blastsNow++;
          bOx[i] += bVx[i] * dt + Math.sin(sec * 2.2 + i * 0.7) * 4.5 * dt;
          bOy[i] += bVy[i] * dt + Math.cos(sec * 1.9 + i * 0.5) * 4.5 * dt;
          bVx[i] *= drag;
          bVy[i] *= drag;
          bHold[i] -= dt;
          if (bHold[i] <= 0) {
            bState[i] = 2;
            bStartX[i] = bOx[i];
            bStartY[i] = bOy[i];
            const len = Math.hypot(bOx[i], bOy[i]) || 1;
            const sign = i % 2 === 0 ? 1 : -1;
            const randScale = 0.55 + (state.recollectRandomness / 100) * Math.random() * 0.9;
            const curve = Math.min(state.arc * randScale, len * 0.52);
            bArcX[i] = bOx[i] * 0.48 + (-bOy[i] / len) * curve * sign;
            bArcY[i] = bOy[i] * 0.48 + (bOx[i] / len) * curve * sign;
            bRecT[i] = 0;
          }
          x = dTx[i] + bOx[i];
          y = dTy[i] + bOy[i];
          r = baseR * 0.76;
          alpha = 0.68;
        } else if (bs === 2) {
          blastsNow++;
          bRecT[i] += dt / bRecDur[i];
          if (bRecT[i] >= 1) {
            bState[i] = 0;
            bOx[i] = 0;
            bOy[i] = 0;
            x = dTx[i];
            y = dTy[i];
            r = baseR;
            alpha = 1;
          } else {
            const e = easeOutQuint(bRecT[i]);
            const u = 1 - e;
            const ox = u * u * bStartX[i] + 2 * u * e * bArcX[i];
            const oy = u * u * bStartY[i] + 2 * u * e * bArcY[i];
            bOx[i] = ox;
            bOy[i] = oy;
            x = dTx[i] + ox;
            y = dTy[i] + oy;
            r = baseR * (0.76 + 0.24 * e);
            alpha = 0.68 + 0.32 * e;
          }
        } else {
          let targetRx = 0, targetRy = 0;
          if (doRipple && pointer.active) {
            const vx = dTx[i] - mx;
            const vy = dTy[i] - my;
            const d2 = vx * vx + vy * vy;
            if (d2 < rRad2 && d2 > 0.01) {
              const dist = Math.sqrt(d2);
              const force = Math.pow(1 - dist / rRad, 1.8) * 24;
              targetRx = (vx / dist) * force;
              targetRy = (vy / dist) * force;
            }
          }
          dRx[i] += (targetRx - dRx[i]) * springLerp;
          dRy[i] += (targetRy - dRy[i]) * springLerp;
          let swx = 0, swy = 0;
          if (dizzySwirlAmp > 0.05 && dTy[i] < 410) {
            const dxC = dTx[i] - 300;
            const dyC = dTy[i] - 255;
            const distC = Math.hypot(dxC, dyC) || 1;
            const headFalloff = Math.max(0, 1 - distC / 210);
            const swirl = headFalloff * headFalloff * dizzySwirlAmp * dizzyDir;
            swx = (-dyC / distC) * swirl;
            swy = (dxC / distC) * swirl * 0.55;
          }
          x = dTx[i] + dRx[i] + swx;
          y = dTy[i] + dRy[i] + swy;
          r = baseR;
          alpha = 1;
        }
      } else if (mode === "scattered") {
        const b = scatterBlend;
        x = dTx[i] + (dSx[i] - dTx[i]) * b;
        y = dTy[i] + (dSy[i] - dTy[i]) * b;
        r = baseR * (1 - 0.65 * b);
        alpha = 1 - 0.78 * b;
      } else {
        const localT = (simTime - dDelay[i]) / dDur[i];
        if (localT <= 0) continue;
        if (localT >= 1) {
          x = dTx[i];
          y = dTy[i];
          r = baseR;
          alpha = 1;
        } else {
          const e = easeOutQuint(localT);
          const u = 1 - e;
          x = u * u * dSx[i] + 2 * u * e * dCx[i] + e * e * dTx[i];
          y = u * u * dSy[i] + 2 * u * e * dCy[i] + e * e * dTy[i];
          r = baseR * (0.28 + 0.72 * e);
          alpha = localT < 0.2 ? (localT / 0.2) * 0.75 : 0.75 + 0.25 * e;
        }
      }

      const bi = alpha >= 0.94 ? 3 : alpha >= 0.68 ? 2 : alpha >= 0.4 ? 1 : 0;
      inkBuckets[bi].push(x, y, r);
    }

    activeBlastCount = blastsNow;

    // 4. Flush portrait ink buckets
    const alphas = [0.24, 0.56, 0.78, 1.0];
    ctx.fillStyle = inkColor;
    for (let b = 0; b < 4; b++) {
      const arr = inkBuckets[b];
      if (!arr.length) continue;
      ctx.globalAlpha = alphas[b];
      ctx.beginPath();
      for (let j = 0; j < arr.length; j += 3) {
        const x = arr[j], y = arr[j + 1], r = arr[j + 2];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
    }

    // 5. Flush gold rim accent
    if (goldBucket.length) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = goldColor;
      if (!isLight) {
        ctx.shadowColor = "rgba(223, 176, 116, 0.55)";
        ctx.shadowBlur = 5;
      }
      ctx.beginPath();
      for (let j = 0; j < goldBucket.length; j += 3) {
        const x = goldBucket[j], y = goldBucket[j + 1], r = goldBucket[j + 2];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 5b. Tasteful halftone orbiting dizzy halo above curls during spin-induced confusion
    if (hasDizzy && dizzyAmp > 0.06) {
      const haloAl = Math.min(1, dizzyAmp * 1.45);
      const cxH = 300 + wobX * 1.15;
      const cyH = 92 + wobY * 0.8;
      ctx.fillStyle = mutedColor;
      ctx.globalAlpha = haloAl * 0.55;
      ctx.beginPath();
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * TAU + dizzyTime * 2.2 * dizzyDir;
        const ox = cxH + Math.cos(a) * 62;
        const oy = cyH + Math.sin(a) * 14;
        ctx.moveTo(ox + 0.9, oy);
        ctx.arc(ox, oy, 0.9, 0, TAU);
      }
      ctx.fill();
      ctx.fillStyle = goldColor;
      ctx.globalAlpha = haloAl * 0.95;
      ctx.beginPath();
      for (let s = 0; s < 3; s++) {
        const a = dizzyTime * 5.2 * dizzyDir + (s * TAU) / 3;
        const sx = cxH + Math.cos(a) * 62;
        const sy = cyH + Math.sin(a) * 14;
        const sr = 2.1 + 0.7 * Math.sin(a);
        ctx.moveTo(sx + sr, sy);
        ctx.arc(sx, sy, sr, 0, TAU);
        const a2 = a - 0.16 * dizzyDir;
        const tx = cxH + Math.cos(a2) * 62;
        const ty = cyH + Math.sin(a2) * 14;
        ctx.moveTo(tx + 1.1, ty);
        ctx.arc(tx, ty, 1.1, 0, TAU);
      }
      ctx.fill();
    }

    // 6. Render 5x7 Dot-Matrix Speech Bubble
    if (bubbleState !== "hidden" && bubbleDots.length) {
      bubbleTime += dt;
      const borderPts = [];
      const textPts = [];
      let allGone = true;

      for (let i = 0; i < bubbleDots.length; i++) {
        const d = bubbleDots[i];
        let x, y, r;
        if (bubbleState === "in") {
          allGone = false;
          const lt = (bubbleTime - d.delay) / 0.42;
          if (lt <= 0) continue;
          const e = lt >= 1 ? 1 : easeOutQuint(lt);
          x = d.sx + (d.tx - d.sx) * e;
          y = d.sy + (d.ty - d.sy) * e;
          r = d.r * (0.35 + 0.65 * e);
        } else {
          const lt = bubbleTime / 0.50;
          if (lt >= 1) continue;
          allGone = false;
          const e = easeOutQuint(lt);
          x = d.tx + (d.sx - d.tx) * e;
          y = d.ty + (d.sy - d.ty) * e;
          r = d.r * (1 - 0.6 * e);
        }
        if (d.isBorder) borderPts.push(x, y, r);
        else textPts.push(x, y, r);
      }

      if (bubbleState === "out" && allGone) {
        bubbleState = "hidden";
        bubbleDots = [];
      } else {
        const al = bubbleState === "out" ? Math.max(0, 1 - bubbleTime / 0.50) : 1;
        if (borderPts.length) {
          ctx.fillStyle = goldColor;
          ctx.globalAlpha = al * 0.95;
          ctx.beginPath();
          for (let j = 0; j < borderPts.length; j += 3) {
            ctx.moveTo(borderPts[j] + borderPts[j + 2], borderPts[j + 1]);
            ctx.arc(borderPts[j], borderPts[j + 1], borderPts[j + 2], 0, TAU);
          }
          ctx.fill();
        }
        if (textPts.length) {
          ctx.fillStyle = inkColor;
          ctx.globalAlpha = al;
          ctx.beginPath();
          for (let j = 0; j < textPts.length; j += 3) {
            ctx.moveTo(textPts[j] + textPts[j + 2], textPts[j + 1]);
            ctx.arc(textPts[j], textPts[j + 1], textPts[j + 2], 0, TAU);
          }
          ctx.fill();
        }
      }
    }

    ctx.globalAlpha = 1;
    if (!destroyed && !paused && !prefersReduced) {
      rafId = requestAnimationFrame(drawFrame);
    } else {
      rafId = 0;
    }
  }

  // Scoped pointer interaction: ONLY inside the hero stage square
  let lastActivityTs = performance.now();
  let lastShakeX = null, lastShakeY = null, prevDirX = 0, prevDirY = 0;
  let lastConfusedTs = 0;
  let lastSpinAng = null;
  const shakeTurns = [];
  const shakeMoves = [];
  const spinSamples = [];

  function triggerDizzy(dirSign) {
    guide.hasShaken = true;
    lastConfusedTs = performance.now();
    shakeTurns.length = 0;
    shakeMoves.length = 0;
    spinSamples.length = 0;
    lastSpinAng = null;
    spinSamples.length = 0;
    dizzyAmp = 1.0;
    dizzyTime = 0;
    dizzySpinT = DIZZY_DUR;
    dizzyDir = dirSign >= 0 ? 1 : -1;
    setEmotion(7, 4.2);
  }

  function clientToVirtual(clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    const px = (clientX - rect.left) * view.dpr;
    const py = (clientY - rect.top) * view.dpr;
    const vx = (px - view.offX) / view.scale;
    const vy = (py - view.offY) / view.scale;
    const normX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2.15));
    const normY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.46) * 2.15));
    return { vx, vy, normX, normY };
  }

  const onPointerMove = (e: PointerEvent) => {
    if (prefersReduced) return;
    const now = performance.now();
    const { vx, vy, normX, normY } = clientToVirtual(e.clientX, e.clientY);
    pointer.x = vx;
    pointer.y = vy;
    pointer.normX = normX;
    pointer.normY = normY;
    pointer.active = true;

    if (!guide.hasMoved && mode === "settled") {
      guide.hasMoved = true;
      guide.firstMoveAt = now;
    }

    if (state.emotions && targetMood === 11 && mode === "settled") {
      setEmotion(1, 2.2);
    }
    lastActivityTs = now;

    if (lastShakeX !== null) {
      const dx = e.clientX - lastShakeX;
      const dy = e.clientY - lastShakeY;
      const dist = Math.hypot(dx, dy);
      if (dist >= 10) {
        const ux = dx / dist;
        const uy = dy / dist;
        if (prevDirX !== 0 || prevDirY !== 0) {
          const dot = ux * prevDirX + uy * prevDirY;
          if (dot < 0.30) shakeTurns.push(now);
        }
        prevDirX = ux;
        prevDirY = uy;
        shakeMoves.push({ t: now, d: dist });
        lastShakeX = e.clientX;
        lastShakeY = e.clientY;

        const cutoff = now - 1600;
        while (shakeTurns.length && shakeTurns[0] < cutoff) shakeTurns.shift();
        while (shakeMoves.length && shakeMoves[0].t < cutoff) shakeMoves.shift();

        const spDx = vx - 300;
        const spDy = vy - 270;
        if (Math.hypot(spDx, spDy) > 26) {
          const ang = Math.atan2(spDy, spDx);
          if (lastSpinAng !== null) {
            let dAng = ang - lastSpinAng;
            if (dAng > Math.PI) dAng -= TAU;
            if (dAng < -Math.PI) dAng += TAU;
            if (Math.abs(dAng) < 1.35) {
              spinSamples.push({ t: now, da: dAng });
            }
          }
          lastSpinAng = ang;
          const spinCutoff = now - 2100;
          while (spinSamples.length && spinSamples[0].t < spinCutoff) spinSamples.shift();
          let totalSpin = 0;
          for (let k = 0; k < spinSamples.length; k++) totalSpin += spinSamples[k].da;
          if (
            state.emotions &&
            mode === "settled" &&
            targetMood !== 7 &&
            Math.abs(totalSpin) >= TAU * 1.45 &&
            now - lastConfusedTs > 5000
          ) {
            triggerDizzy(totalSpin);
          }
        }

        if (
          state.emotions &&
          mode === "settled" &&
          targetMood !== 7 &&
          shakeTurns.length >= 5 &&
          now - lastConfusedTs > 5000
        ) {
          let totalDist = 0;
          for (let k = 0; k < shakeMoves.length; k++) totalDist += shakeMoves[k].d;
          if (totalDist > 660) {
            triggerDizzy(prevDirX >= 0 ? 1 : -1);
          }
        }
      }
    } else {
      lastShakeX = e.clientX;
      lastShakeY = e.clientY;
    }
  };

  const onPointerLeave = () => {
    pointer.active = false;
    lastShakeX = null;
    lastShakeY = null;
    prevDirX = 0;
    prevDirY = 0;
    shakeTurns.length = 0;
    shakeMoves.length = 0;
  };

  const onStageClick = (e: MouseEvent) => {
    if (prefersReduced) return;
    lastActivityTs = performance.now();
    const { vx, vy } = clientToVirtual(e.clientX, e.clientY);
    triggerLocalBlast(vx, vy);
  };




  const onResize = () => {
    resizeCanvas();
    if (prefersReduced && booted && !destroyed) {
      drawFrame(performance.now());
    }
  };

  stage.addEventListener("pointermove", onPointerMove);
  stage.addEventListener("pointerleave", onPointerLeave);
  stage.addEventListener("click", onStageClick);
  window.addEventListener("resize", onResize);

  function scheduleHydrate() {
    if (destroyed || !booted) return;
    if (mode === "play") {
      needsHydrate = true;
    } else {
      needsHydrate = false;
      extractAndBuild(false);
    }
  }

  async function preloadThemeAssets(theme: PortraitTheme) {
    const isLight = theme === "light";
    const moodKeys = isLight ? MOOD_KEYS_LIGHT : MOOD_KEYS_DARK;
    const poseKeys = isLight ? POSE_KEYS_LIGHT : POSE_KEYS_DARK;
    const extraDark = isLight ? [...MOOD_KEYS_DARK, ...POSE_KEYS_DARK] : [];

    // Prioritize remaining emotion expressions so mood buttons respond immediately
    await ensureKeys([...moodKeys, ...(isLight ? MOOD_KEYS_DARK : [])], 8);
    if (destroyed) return;
    if (state.theme === theme) scheduleHydrate();

    // Stream remaining head-tracking gaze poses in background
    await ensureKeys([...poseKeys, ...extraDark], 8);
    if (destroyed) return;
    if (state.theme === theme) scheduleHydrate();
  }

  function paintPrebootAmbient() {
    resizeCanvas();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.offX, view.offY);
    const isLight = state.theme === "light";
    ctx.fillStyle = isLight ? "rgba(130, 135, 148, 0.32)" : "rgba(102, 107, 120, 0.30)";
    ctx.beginPath();
    for (let i = 0; i < ambient.length; i++) {
      const a = ambient[i];
      ctx.moveTo(a.x + a.r, a.y);
      ctx.arc(a.x, a.y, a.r, 0, TAU);
    }
    ctx.fill();
  }

  async function boot() {
    initAmbient();
    paintPrebootAmbient();

    const initialTheme = state.theme;
    const bootKeys = initialTheme === "light" ? ["lightCalm", "darkCalm"] : ["darkCalm"];
    await ensureKeys(bootKeys, 2);
    if (destroyed) return;
    if (!imgBuf[initialTheme === "light" ? "lightCalm" : "darkCalm"]) return;

    booted = true;
    extractAndBuild(!prefersReduced);
    if (prefersReduced) {
      drawFrame(performance.now());
    } else if (!paused) {
      lastTs = 0;
      rafId = requestAnimationFrame(drawFrame);
    }

    // Load active theme moods + poses in background, then warm opposite theme
    await preloadThemeAssets(initialTheme);
    if (destroyed) return;
    const otherTheme: PortraitTheme = initialTheme === "light" ? "dark" : "light";
    const otherBase = otherTheme === "light" ? ["lightCalm"] : ["darkCalm"];
    await ensureKeys(otherBase, 2);
    if (!destroyed) {
      await preloadThemeAssets(otherTheme);
    }
  }

  boot();

  return {
    setEmotion(moodIndex: number, autoCalmSec = 0) {
      if (destroyed) return;
      if (moodIndex === 7 && !prefersReduced) {
        dizzyAmp = 0.85;
        dizzyTime = 0;
        dizzyDir = 1;
      }
      setEmotion(moodIndex, autoCalmSec);
    },
    randomMood() {
      if (destroyed) return;
      let next = targetMood;
      while (next === targetMood) {
        next = 1 + Math.floor(Math.random() * (MOOD_COUNT - 1));
      }
      if (next === 7 && !prefersReduced) {
        dizzyAmp = 0.85;
        dizzyTime = 0;
        dizzyDir = 1;
      }
      setEmotion(next, 0);
    },
    replay() {
      if (destroyed) return;
      if (prefersReduced) {
        setEmotion(0, 0);
        return;
      }
      playBottomUp();
    },
    setTheme(nextTheme: PortraitTheme) {
      if (destroyed || state.theme === nextTheme) return;
      state.theme = nextTheme;
      if (!booted) return;
      const baseKey = nextTheme === "light" ? "lightCalm" : "darkCalm";
      if (!imgBuf[baseKey]) {
        const needed = nextTheme === "light" ? ["lightCalm", "darkCalm"] : ["darkCalm"];
        ensureKeys(needed, 2).then(() => {
          if (destroyed || state.theme !== nextTheme) return;
          extractAndBuild(false);
          drawFrame(performance.now());
          preloadThemeAssets(nextTheme);
        });
        return;
      }
      extractAndBuild(false);
      const wasPaused = paused;
      paused = false;
      drawFrame(performance.now());
      if (wasPaused) {
        paused = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    },
    pause() {
      if (destroyed || paused) return;
      paused = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
    resume() {
      if (destroyed || !paused) return;
      paused = false;
      if (!booted) return;
      if (prefersReduced) {
        drawFrame(performance.now());
        return;
      }
      if (!rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(drawFrame);
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      paused = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("click", onStageClick);
      window.removeEventListener("resize", onResize);
    },
  };
}
