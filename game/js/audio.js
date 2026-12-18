// Ember & Ebb — procedural harbour audio: card flips, lantern chimes,
// chain bells and soft booms, all synthesised. No audio files, no network.

let audioContext = null;
let muted = false;

export function unlockAudio() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return;
  }
  const Factory = window.AudioContext || window.webkitAudioContext;
  if (!Factory) return;
  audioContext = new Factory();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone({ frequency, endFrequency, duration, type, gain, delay }) {
  if (!audioContext || muted) return;
  const start = audioContext.currentTime + (delay || 0);
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type || 'sine';
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(gain || 0.12, start + 0.015);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(envelope).connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function noiseBurst({ duration, gain, filterFrequency, delay }) {
  if (!audioContext || muted) return;
  const start = audioContext.currentTime + (delay || 0);
  const length = Math.max(1, Math.floor(audioContext.sampleRate * duration));
  const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) channel[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFrequency || 900;
  const envelope = audioContext.createGain();
  envelope.gain.setValueAtTime(gain || 0.16, start);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(envelope).connect(audioContext.destination);
  source.start(start);
}

export function playFlip() {
  noiseBurst({ duration: 0.09, gain: 0.07, filterFrequency: 3200 });
  tone({ frequency: 620, endFrequency: 880, duration: 0.08, type: 'triangle', gain: 0.045 });
}

export function playSnap() {
  noiseBurst({ duration: 0.06, gain: 0.14, filterFrequency: 1800 });
  tone({ frequency: 240, endFrequency: 150, duration: 0.1, type: 'triangle', gain: 0.1 });
}

export function playChainBell(count) {
  const base = 660 + Math.min(count, 5) * 90;
  tone({ frequency: base, duration: 0.34, type: 'sine', gain: 0.11 });
  tone({ frequency: base * 1.5, duration: 0.26, type: 'sine', gain: 0.06, delay: 0.05 });
}

export function playBoom() {
  noiseBurst({ duration: 0.32, gain: 0.24, filterFrequency: 420 });
  tone({ frequency: 130, endFrequency: 52, duration: 0.34, type: 'sine', gain: 0.22 });
}

export function playMend() {
  tone({ frequency: 523, duration: 0.3, type: 'sine', gain: 0.09 });
  tone({ frequency: 784, duration: 0.38, type: 'sine', gain: 0.09, delay: 0.09 });
}

export function playVictoryChime() {
  [523, 659, 784, 1047].forEach((frequency, index) => {
    tone({ frequency, duration: 0.55, type: 'triangle', gain: 0.12, delay: index * 0.16 });
  });
}

export function playDefeatBell() {
  tone({ frequency: 392, duration: 0.9, type: 'sine', gain: 0.13 });
  tone({ frequency: 311, duration: 1.2, type: 'sine', gain: 0.12, delay: 0.34 });
}
