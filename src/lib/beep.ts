// Short "rest over" sound with the Web Audio API. iOS only plays audio that a user gesture
// started, so unlockAudio() is called from taps (marking a set done, timer buttons).

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } }

let context: AudioContext | null = null

export function unlockAudio(): void {
  try {
    const audioSession = (navigator as AudioSessionNavigator).audioSession
    // Mix with music that is already playing and respect the silent switch.
    if (audioSession) audioSession.type = 'ambient'
    context ??= new AudioContext()
    if (context.state !== 'running') void context.resume()
  } catch {
    context = null
  }
}

/** Two short tones. Silent if audio was never unlocked or is interrupted. */
export function beep(): void {
  if (!context || context.state !== 'running') return
  const start = context.currentTime
  for (const offset of [0, 0.25]) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, start + offset)
    gain.gain.exponentialRampToValueAtTime(0.3, start + offset + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.18)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start + offset)
    oscillator.stop(start + offset + 0.2)
  }
}
