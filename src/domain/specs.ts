import type { ReflectorId, ReflectorSpec, RotorId, RotorSpec } from './types'

/** Historical Wehrmacht/Luftwaffe Enigma I rotor wirings. */
export const ROTOR_SPECS: Readonly<Record<RotorId, RotorSpec>> = {
  I: { id: 'I', wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notches: 'Q' },
  II: { id: 'II', wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notches: 'E' },
  III: { id: 'III', wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notches: 'V' },
  IV: { id: 'IV', wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notches: 'J' },
  V: { id: 'V', wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notches: 'Z' },
}

/** Historical wide Enigma I reflectors (Umkehrwalzen). */
export const REFLECTOR_SPECS: Readonly<Record<ReflectorId, ReflectorSpec>> = {
  B: { id: 'B', wiring: 'YRUHQSLDPXNGOKMIEBFZCWVJAT' },
  C: { id: 'C', wiring: 'FVPJIAOYEDRZXWGCTKUQSBNMHL' },
}
