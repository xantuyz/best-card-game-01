// Ember & Ebb — procedural harbour audio: card flips, lantern chimes,
// chain bells, keyword voices and soft booms, all synthesised.
// No audio files, no network. Press M to mute.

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

// Each keyword has its own voice, so a Guard landing sounds like a gate
// closing and a Drain sounds like a lantern drinking light back in.
export function playKeyword(keyword) {
  switch (keyword) {
    case 'guard':
      tone({ frequency: 196, endFrequency: 147, duration: 0.28, type: 'triangle', gain: 0.16 });
      noiseBurst({ duration: 0.12, gain: 0.1, filterFrequency: 700 });
      tone({ frequency: 392, duration: 0.3, type: 'sine', gain: 0.07, delay: 0.06 });
      break;
    case 'drain':
      tone({ frequency: 880, endFrequency: 523, duration: 0.34, type: 'sine', gain: 0.1 });
      tone({ frequency: 659, duration: 0.3, type: 'sine', gain: 0.07, delay: 0.12 });
      break;
    case 'swift':
      noiseBurst({ duration: 0.16, gain: 0.09, filterFrequency: 4200 });
      tone({ frequency: 740, endFrequency: 1180, duration: 0.14, type: 'triangle', gain: 0.07 });
      break;
    case 'surge':
      noiseBurst({ duration: 0.22, gain: 0.16, filterFrequency: 1400 });
      tone({ frequency: 330, endFrequency: 990, duration: 0.2, type: 'sawtooth', gain: 0.045 });
      break;
    case 'bulwark':
      tone({ frequency: 262, duration: 0.22, type: 'triangle', gain: 0.12 });
      noiseBurst({ duration: 0.08, gain: 0.08, filterFrequency: 600 });
      break;
    default:
      playSnap();
  }
}

export function playGuardBlock() {
  tone({ frequency: 175, endFrequency: 131, duration: 0.24, type: 'triangle', gain: 0.15 });
  noiseBurst({ duration: 0.1, gain: 0.12, filterFrequency: 800 });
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
