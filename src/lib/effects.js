import confetti from 'canvas-confetti';
import { Howl } from 'howler';

let completionSound;

function makeToneDataUri(frequency = 660, duration = 0.16) {
  const sampleRate = 22050;
  const sampleCount = Math.floor(sampleRate * duration);
  const headerSize = 44;
  const buffer = new ArrayBuffer(headerSize + sampleCount * 2);
  const view = new DataView(buffer);

  const writeString = (offset, value) => {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + sampleCount * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, sampleCount * 2, true);

  for (let index = 0; index < sampleCount; index += 1) {
    const fade = 1 - index / sampleCount;
    const sample = Math.sin((2 * Math.PI * frequency * index) / sampleRate) * 0.34 * fade;
    view.setInt16(headerSize + index * 2, sample * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export function playCompletionSound() {
  if (!completionSound) {
    completionSound = new Howl({
      src: [makeToneDataUri()],
      format: ['wav'],
      volume: 0.45,
    });
  }
  completionSound.play();
}

export function burstConfetti() {
  confetti({
    particleCount: 110,
    spread: 72,
    origin: { y: 0.72 },
    colors: ['#f0a878', '#c2652a', '#00dce5', '#fbe8d8'],
  });
}
