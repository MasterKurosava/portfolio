// The sounds of the toys, made on the spot with Web Audio: no files to load. Silent until the
// visitor turns them on in the header, and never remembered: a page should not open with noise.
export type Sound = "knock" | "clack" | "chime" | "ring" | "whoosh";

let audio: AudioContext | undefined;
let out: GainNode | undefined;
let on = false;
const last: Partial<Record<Sound, number>> = {};
/** Shortest gap between two sounds of a kind, s. */
const GAP: Record<Sound, number> = { knock: 0.035, clack: 0.05, chime: 0.07, ring: 0.09, whoosh: 0.2 };

export const soundOn = (): boolean => on;

export function setSound(next: boolean): void {
  on = next;
  if (next && !audio) {
    audio = new AudioContext();
    out = audio.createGain();
    const soft = audio.createDynamicsCompressor();
    out.gain.value = 0.5;
    out.connect(soft).connect(audio.destination);
  }
  if (next) void audio?.resume();
  else void audio?.suspend();
  // The letters of the name answer with a wave (set-hero).
  if (next) window.dispatchEvent(new Event("portfolio:sound"));
}

function tone(type: OscillatorType, from: number, to: number, seconds: number, level: number): void {
  if (!audio || !out) return;
  const t = audio.currentTime;
  const o = audio.createOscillator();
  const g = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + seconds + 0.02);
}

/** `pitch` 0..1 moves a sound up a little, so a run of them does not repeat itself. */
export function play(sound: Sound, pitch = 0.5): void {
  if (!on || !audio || audio.state !== "running") return;
  if (audio.currentTime - (last[sound] ?? -1) < GAP[sound]) return;
  last[sound] = audio.currentTime;
  const k = 0.8 + pitch * 0.5;
  if (sound === "knock") {
    tone("sine", 300 * k, 120 * k, 0.12, 0.55);
    tone("triangle", 980 * k, 420 * k, 0.035, 0.22);
  } else if (sound === "clack") {
    tone("square", 720 * k, 260 * k, 0.03, 0.12);
    tone("triangle", 1500 * k, 700 * k, 0.025, 0.2);
  } else if (sound === "chime") tone("sine", 1050 * k, 1040 * k, 0.35, 0.09);
  else if (sound === "ring") {
    tone("sine", 1720, 1700, 0.13, 0.14);
    tone("sine", 2150, 2130, 0.11, 0.1);
  } else tone("sine", 190 * k, 90 * k, 0.3, 0.3);
}
