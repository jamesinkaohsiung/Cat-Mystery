export type SoundCue = "tap" | "place" | "remove" | "hint" | "success" | "complete" | "error";

const cueNotes: Record<SoundCue, { frequencies: number[]; duration: number; gain: number }> = {
  tap: { frequencies: [420], duration: .06, gain: .04 },
  place: { frequencies: [440, 560], duration: .12, gain: .045 },
  remove: { frequencies: [380, 300], duration: .11, gain: .035 },
  hint: { frequencies: [620, 780], duration: .18, gain: .04 },
  success: { frequencies: [523, 659, 784], duration: .3, gain: .045 },
  complete: { frequencies: [523, 659, 784, 1047], duration: .42, gain: .05 },
  error: { frequencies: [190, 155], duration: .22, gain: .04 },
};

export const playTone = (kind: SoundCue): void => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const cue = cueNotes[kind];
    const gain = context.createGain();
    gain.gain.setValueAtTime(cue.gain, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + cue.duration);
    gain.connect(context.destination);
    cue.frequencies.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = kind === "error" ? "triangle" : "sine";
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      const start = context.currentTime + index * .045;
      oscillator.start(start);
      oscillator.stop(context.currentTime + cue.duration);
      if (index === cue.frequencies.length - 1) {
        oscillator.addEventListener("ended", () => void context.close().catch(() => undefined), { once: true });
      }
    });
  } catch {
    // Sound is optional; blocked audio must never interrupt gameplay.
  }
};
