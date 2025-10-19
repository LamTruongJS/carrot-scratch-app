export const AUDIO_DEFAULTS = {
  // Initial values (must match audioManager initial state)
  INITIAL_VOLUME: 100,
  INITIAL_PITCH: 0,
  INITIAL_PAN: 0,

  // Default increments for "change by" blocks
  VOLUME_INCREMENT: 10,
  PITCH_INCREMENT: 1,
  PAN_INCREMENT: 10,

  // Limits
  MIN_VOLUME: 0,
  MAX_VOLUME: 100,
  MIN_PITCH: -24,
  MAX_PITCH: 24,
  MIN_PAN: -100,
  MAX_PAN: 100,
} as const;

// Human-readable descriptions
export const AUDIO_DESCRIPTIONS = {
  VOLUME: {
    range: '0-100%',
    description: 'Audio volume level',
    initial: `${AUDIO_DEFAULTS.INITIAL_VOLUME}%`,
  },
  PITCH: {
    range: '-24 to +24 semitones',
    description: 'Audio pitch in semitones (12 semitones = 1 octave)',
    initial: `${AUDIO_DEFAULTS.INITIAL_PITCH} semitones (normal)`,
  },
  PAN: {
    range: '-100 (left) to +100 (right)',
    description: 'Stereo panning position',
    initial: `${AUDIO_DEFAULTS.INITIAL_PAN} (center)`,
  },
} as const;
