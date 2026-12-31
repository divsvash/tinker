/* Every sound in the town is generated, so there are no audio files to load. */

let audioContext = null
let muted = false

function audio() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
    } catch {
      audioContext = null
    }
  }
  if (audioContext && audioContext.state === 'suspended') {
    try {
      audioContext.resume()
    } catch {
      /* the browser will let us know again on the next gesture */
    }
  }
  return audioContext
}

function tone({ f, to, dur = 0.2, gain = 0.07, type = 'triangle', delay = 0 }) {
  const ac = audio()
  if (!ac || muted) return
  const start = ac.currentTime + delay
  const osc = ac.createOscillator()
  const amp = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(f, start)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + dur)
  amp.gain.setValueAtTime(0.0001, start)
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.012)
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(amp)
  amp.connect(ac.destination)
  osc.start(start)
  osc.stop(start + dur + 0.03)
}

function noise({ f = 1800, dur = 0.12, gain = 0.05, delay = 0 }) {
  const ac = audio()
  if (!ac || muted) return
  const start = ac.currentTime + delay
  const length = Math.floor(ac.sampleRate * dur)
  const buffer = ac.createBuffer(1, length, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.2)
  }
  const source = ac.createBufferSource()
  source.buffer = buffer
  const band = ac.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = f
  band.Q.value = 0.8
  const amp = ac.createGain()
  amp.gain.value = gain
  source.connect(band)
  band.connect(amp)
  amp.connect(ac.destination)
  source.start(start)
}

const VOICES = {
  pick: () => tone({ f: 520, to: 640, dur: 0.09, gain: 0.045, type: 'sine' }),
  drop: () => {
    tone({ f: 300, to: 200, dur: 0.12, gain: 0.05, type: 'sine' })
    noise({ f: 900, dur: 0.08, gain: 0.03 })
  },
  right: () => {
    tone({ f: 660, dur: 0.13, gain: 0.06 })
    tone({ f: 990, dur: 0.2, gain: 0.055, delay: 0.1 })
    noise({ f: 2600, dur: 0.14, gain: 0.035, delay: 0.02 })
  },
  wrong: () => {
    tone({ f: 260, to: 168, dur: 0.24, gain: 0.05, type: 'sine' })
    tone({ f: 196, to: 130, dur: 0.26, gain: 0.035, delay: 0.02 })
  },
  win: () => {
    ;[523, 659, 784, 1047].forEach((f, i) => tone({ f, dur: 0.3, gain: 0.055, delay: i * 0.1 }))
    noise({ f: 3000, dur: 0.5, gain: 0.03, delay: 0.1 })
  },
  tap: () => tone({ f: 420, dur: 0.06, gain: 0.03, type: 'sine' }),
}

export function sfx(name) {
  if (muted) return
  VOICES[name]?.()
}

/** Browsers only allow audio after a gesture, so call this from one. */
export function unlockAudio() {
  audio()
}

export function setMuted(value) {
  muted = value
}
