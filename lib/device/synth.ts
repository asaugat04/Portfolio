/** Low notes at the front row, high notes at the back. */
const notes = [523.25, 587.33, 659.25, 349.23, 392, 440, 261.63, 293.66, 329.63];

/** Must be called from a click, because browsers refuse sound that nobody asked for. */
export function createSynth() {
  const context = new AudioContext();
  const output = context.createGain();
  output.gain.value = 0.16;
  output.connect(context.destination);
  return {
    play(key: number) {
      const now = context.currentTime;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = "triangle";
      tone.frequency.value = notes[key % notes.length];
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(1, now + 0.006);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      tone.connect(envelope).connect(output);
      tone.start(now);
      tone.stop(now + 0.34);
    },
    resume: () => void context.resume(),
    pause: () => void context.suspend(),
    close: () => void context.close(),
  };
}

export type Synth = ReturnType<typeof createSynth>;
