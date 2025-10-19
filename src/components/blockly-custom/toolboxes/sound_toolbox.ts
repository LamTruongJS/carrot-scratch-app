import { BLOCK_COLORS, SOUND_KEY } from '../constants';
import { AUDIO_DEFAULTS } from '@/constants/audioConstants';
import type { Translations } from '@/contexts/i18nContext';

export const createSoundToolBox = (t: Translations) => {
  return {
    kind: 'category',
    name: t.blockly.categories.sound,
    colour: BLOCK_COLORS.SOUND,
    contents: [
      { kind: 'block', type: SOUND_KEY.PLAY },
      { kind: 'block', type: SOUND_KEY.PLAY_UNTIL_DONE },
      { kind: 'block', type: SOUND_KEY.STOP_ALL_SOUNDS },
      {
        kind: 'block',
        type: SOUND_KEY.CHANGE_VOLUME_BY,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.VOLUME_INCREMENT, // 10
              },
            },
          },
        },
      },
      {
        kind: 'block',
        type: SOUND_KEY.SET_VOLUME_TO,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.INITIAL_VOLUME, // 100
              },
            },
          },
        },
      },
      { kind: 'block', type: SOUND_KEY.GET_VOLUME },
      {
        kind: 'block',
        type: SOUND_KEY.CHANGE_PITCH_BY,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.PITCH_INCREMENT, // 1
              },
            },
          },
        },
      },
      {
        kind: 'block',
        type: SOUND_KEY.SET_PITCH_TO,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.INITIAL_PITCH, // 0
              },
            },
          },
        },
      },
      {
        kind: 'block',
        type: SOUND_KEY.CHANGE_PAN_BY,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.PAN_INCREMENT, // 10
              },
            },
          },
        },
      },
      {
        kind: 'block',
        type: SOUND_KEY.SET_PAN_TO,
        inputs: {
          VALUE: {
            shadow: {
              type: 'operator_number_input',
              fields: {
                NUM: AUDIO_DEFAULTS.INITIAL_PAN, // 0
              },
            },
          },
        },
      },
    ],
  };
};
