export const playTone = (kind: "tap" | "success" | "error"): void => {
  if (typeof window === "undefined") return;
  try {
    const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = kind === "success" ? 740 : kind === "error" ? 180 : 420;
    gain.gain.setValueAtTime(.055, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + (kind === "tap" ? .06 : .22));
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + (kind === "tap" ? .06 : .22));
    oscillator.addEventListener("ended", () => void context.close().catch(() => undefined), { once: true });
  } catch {
    // Sound is optional; blocked audio must never interrupt gameplay.
  }
};
