import { createMotionToolbox, createLooksToolbox, createEventToolbox, createControlToolbox, createVariablesToolbox } from '.';
import { createOperatorToolBox } from './toolboxes/operator_toolbox';
import { createSensingToolBox } from './toolboxes/sensing_toolbox';
import { createSoundToolBox } from './toolboxes/sound_toolbox';
import type { Translations } from '@/contexts/i18nContext';

export const createToolboxConfig = (t: Translations, currentSpriteId?: string) => ({
  kind: 'categoryToolbox',
  contents: [
    createMotionToolbox(t),
    createLooksToolbox(t),
    createSoundToolBox(t),
    createEventToolbox(t),
    createControlToolbox(t),
    createSensingToolBox(t),
    createOperatorToolBox(t),
    createVariablesToolbox(t, currentSpriteId),
  ],
});
