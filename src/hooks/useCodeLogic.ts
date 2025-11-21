import { useState, useEffect, useRef } from 'react';
import { getBlocksFromWorkspace } from '@/components/blockly-custom';
import * as Blockly from 'blockly';


// Custom Hooks
import { useCodeExecution } from '@/hooks/useCodeExecution';
import { useCommandExecutor } from '@/hooks/useCommandExecutor';

// Utils
import { SpriteDefaultsManager } from '@/utils/spriteDetaults';
import { clampToStage } from '@/utils';

// Types and Constants
import type { Backdrop, BackdropOfStage, Sprite, SpriteOfStage } from '@/types';
import {
  CONTROL_KEY,
  EVENT_KEY,
  KEY_MAPPINGS,
  LOOKS_KEY,
  MOTION_KEY,
  OPERATOR_KEY,
  SENSING_KEY,
  SOUND_KEY,
  VARIABLES_KEY,
} from '@/components/blockly-custom/constants';
import { stopAllSounds, getLoudness, getVolume as getAudioVolume, getVolume, startTimer, getTimer, resetAudio } from '@/utils/audioManager';

// Event Manager imports
import {
  initEventMicrophone,
  removeEventListenersForSprite,
} from '@/utils/eventManager';
import {
  addGenericEventListener,
  triggerFlagEvent,
  triggerKeyEvent,
  triggerSpriteClickEvent,
  triggerBackdropChangedEvent,
  addMessageEventListener,
  clearAllEventListeners,
  removeEventListenersForSpriteByType,
} from '@/utils/eventManager';
// Redux
import {
  useAppDispatch,
  useAppSelector,
  useBackdropOfStage,
  useSelectedBackdrop,
  useSelectedSprite,
  useSpritesOfStage,
} from '@/hooks/redux';
import {
  addSpriteToStage,
  setAllSprites,
  setSelectedSprite,
  removeSpriteFromStage,
  setSpritesOfStage,
  updateSpriteSelected,
  resetSprites,
} from '@/store/slices/spriteSlice';
import { createVariable, getVariable, getVariableState, loadVariables, clearAllVariables } from '@/utils/variableManager';
import {
  updateSpriteBlocks,
  clearSpriteBlocks,
  clearAllBlocks,
  removeSpriteBlocks,
  loadProject,
  markProjectSaved,
  resetProject,
} from '@/store/slices/spriteBlocksSlice';
import {
  setAllBackdrop,
  updateSelectedBackdrop,
  setBackdropsOfStage,
  addBackdropToStage,
  setSelectedBackdrop,
  resetBackdrops,
} from '@/store/slices/backdropSlice';

// Utils and Data
import { ProjectManager } from '@/utils/ProjectManager';
import { nanoid } from 'nanoid';
import { getDefaultSprite } from '@/utils';
import { store } from '@/store';
import spritesPrimary from '@/lib/sprites.json';
import spritesBackup from '@/lib/sprites-default.json';
import backdropsPrimary from '@/lib/backdrops.json';
import backdropsBackup from '@/lib/backdrop-default.json';
import { checkDataFolderExistsRenderer } from '@/utils/assetUrl';
import { stopManager } from '@/utils/stopManager';
import { resolveAssetUrl } from '@/utils/assetUrl';

// Helper functions for touching mouse pointer

// Build commands from a serialized workspace (headless)
const buildCommandsFromSerialized = (serialized: any): any[] => {
  if (!serialized) return [];
  const temp = new Blockly.Workspace();
  try {
    Blockly.serialization.workspaces.load(serialized, temp);
    return getBlocksFromWorkspace(temp as any);
  } catch {
    return [];
  } finally {
    temp.dispose();
  }
};

// Deeply attach __ownerId to a command tree
const attachOwnerDeep = (cmd: any, ownerId: string): any => {
  if (!cmd || typeof cmd !== 'object') return cmd;
  const clone: any = { ...cmd, __ownerId: ownerId };

  // Linear chain
  if (clone.next) clone.next = attachOwnerDeep(clone.next, ownerId);

  // Common fields
  if (Array.isArray(clone.subcommands)) {
    clone.subcommands = clone.subcommands.map((c: any) => attachOwnerDeep(c, ownerId));
  }
  if (Array.isArray(clone.elseSubcommands)) {
    clone.elseSubcommands = clone.elseSubcommands.map((c: any) => attachOwnerDeep(c, ownerId));
  }
  if (clone.condition) clone.condition = attachOwnerDeep(clone.condition, ownerId);
  if (clone.left) clone.left = attachOwnerDeep(clone.left, ownerId);
  if (clone.right) clone.right = attachOwnerDeep(clone.right, ownerId);
  if (clone.a) clone.a = attachOwnerDeep(clone.a, ownerId);
  if (clone.b) clone.b = attachOwnerDeep(clone.b, ownerId);
  if (clone.valueInput) clone.valueInput = attachOwnerDeep(clone.valueInput, ownerId);

  return clone;
};

const tagOwnerDeep = (cmds: any[], ownerId: string) =>
  cmds.map((c) => attachOwnerDeep(c, ownerId));

const convertMouseToStageCoordinates = (
  mouseX: number,
  mouseY: number,
  stageContainerRef: React.MutableRefObject<HTMLDivElement | null>,
) => {
  if (!stageContainerRef.current) {
    return { x: 0, y: 0 };
  }

  const rect = stageContainerRef.current.getBoundingClientRect();
  const stageWidth = rect.width;
  const stageHeight = rect.height;

  const stageX = mouseX - rect.left;
  const stageY = mouseY - rect.top;

  const worldX = stageX - stageWidth / 2;
  const worldY = stageHeight / 2 - stageY;

  return { x: worldX, y: worldY };
};

const getSpriteHitbox = (sprite: any) => {
  if (!sprite) return { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };

  const size = sprite.size || 100;
  const scale = size / 100;

  const defaultWidth = sprite.defaultWidth || sprite.width || 64;
  const defaultHeight = sprite.defaultHeight || sprite.height || 64;

  const actualWidth = defaultWidth * scale;
  const actualHeight = defaultHeight * scale;

  return {
    left: sprite.x - actualWidth / 2,
    right: sprite.x + actualWidth / 2,
    top: sprite.y + actualHeight / 2,
    bottom: sprite.y - actualHeight / 2,
    width: actualWidth,
    height: actualHeight,
    centerX: sprite.x,
    centerY: sprite.y,
  };
};

const isPointInRotatedSprite = (mouseWorldX: number, mouseWorldY: number, sprite: any) => {
  if (!sprite || !sprite.visible) return false;

  const hitbox = getSpriteHitbox(sprite);
  const angle = sprite.angle || 0;

  if (angle === 0) {
    return (
      mouseWorldX >= hitbox.left &&
      mouseWorldX <= hitbox.right &&
      mouseWorldY >= hitbox.bottom &&
      mouseWorldY <= hitbox.top
    );
  }

  const radians = (-angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const translatedX = mouseWorldX - sprite.x;
  const translatedY = mouseWorldY - sprite.y;

  const rotatedX = translatedX * cos - translatedY * sin;
  const rotatedY = translatedX * sin + translatedY * cos;

  return (
    rotatedX >= -hitbox.width / 2 &&
    rotatedX <= hitbox.width / 2 &&
    rotatedY >= -hitbox.height / 2 &&
    rotatedY <= hitbox.height / 2
  );
};

export const useCodeLogic = () => {
  // Redux state
  const backdrops = useBackdropOfStage();
  const sprites = useSpritesOfStage();
  const selectedSprite = useSelectedSprite();
  const selectedBackdrop = useSelectedBackdrop();
  const spriteBlocks = useAppSelector((state) => state.spriteBlocks.blocks);
  const projectName = useAppSelector((state) => state.spriteBlocks.projectName);
  const isProjectModified = useAppSelector((state) => state.spriteBlocks.isModified);
  const dispatch = useAppDispatch();

  // Custom hooks
  const {
    isRunning,
    setIsRunning,
    // shouldStop,
    // setShouldStop,
    executionLog,
    setExecutionLog,
    updateSpriteSelectedState,
    updateSpriteById,
  } = useCodeExecution();

  // Refs
  const backdropsRef = useRef(backdrops);
  const selectedSpriteRef = useRef(selectedSprite);
  const selectedBackdropRef = useRef(selectedBackdrop);
  const workspaceRef = useRef<any>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mousePosition = useRef({ x: 0, y: 0 });
  const mouseDownRef = useRef(false);
  const pressedKeysRef = useRef<Record<string, boolean>>({});
  const clickUnsubsRef = useRef<Map<string, (() => void)[]>>(new Map());
  const receiveUnsubsRef = useRef<Map<string, (() => void)[]>>(new Map());

  // Local state
  const [currentSprite, setCurrentSprite] = useState<string>('');
  const [clearWorkspaceFunction, setClearWorkspaceFunction] = useState<(() => void) | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showTouchingDebug, setShowTouchingDebug] = useState(false);

  // Track running scripts
  const runningScriptsRef = useRef(0);

  // Sprite defaults manager
  const spriteDefaults = SpriteDefaultsManager.getInstance();

  // Update backdrop selected state
  const updateBackdropSelectedState = (update: Partial<Backdrop>) => {
    if (!selectedBackdropRef.current || !selectedBackdropRef.current.idForStage || !update) {
      return;
    }
    dispatch(
      updateSelectedBackdrop({
        id: selectedBackdropRef.current.idForStage,
        update,
      }),
    );
  };

  // Helper functions
  const onMoveMousePoint = (): { x: number; y: number } => {
    const result = { x: 0, y: 0 };

    if (!stageContainerRef.current || !mousePosition.current) {
      return result;
    }

    const { left, top, width, height } = stageContainerRef.current.getBoundingClientRect();
    const mouseX = mousePosition.current.x;
    const mouseY = mousePosition.current.y;

    const centerX = left + width / 2;
    const centerY = top + height / 2;

    result.x = mouseX - centerX;
    result.y = centerY - mouseY;

    result.x = Math.max(-(width / 2), Math.min(width / 2, result.x));
    result.y = Math.max(-(height / 2), Math.min(height / 2, result.y));

    return result;
  };

  const glideToPosition = (
    start: { x: number; y: number },
    end: { x: number; y: number },
    duration: number,
    onFinish?: () => void,
  ) => {
    const totalDuration = duration * 1000;
    const startTime = performance.now();

    const glideStep = (currentTime: number) => {
      if (!selectedSpriteRef.current || stopManager.shouldStop()) {
        if (onFinish) onFinish();
        return;
      }

      const elapsed = currentTime - startTime;
      const t = Math.min(elapsed / totalDuration, 1);
      const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
      const easedT = easeInOut(t);

      const newX = start.x + (end.x - start.x) * easedT;
      const newY = start.y + (end.y - start.y) * easedT;
      const clamped = clampToStage(newX, newY);
      updateSpriteSelectedState(selectedSpriteRef, {
        x: clamped.x,
        y: clamped.y,
        isMoving: true,
      });

      if (t < 1 && !stopManager.shouldStop()) {
        requestAnimationFrame(glideStep);
      } else {
        const finalClamped = clampToStage(end.x, end.y);
        updateSpriteSelectedState(selectedSpriteRef, {
          x: finalClamped.x,
          y: finalClamped.y,
          isMoving: false,
        });

        if (onFinish) onFinish();
      }
    };

    requestAnimationFrame(glideStep);
  };

  // Enhanced evaluateExpression
  const evaluateExpression = async (expr: any): Promise<any> => {
    if (expr === null || expr === undefined) return expr;
    if (typeof expr !== 'object' || !expr?.type) return expr;
    if (Array.isArray(expr)) return expr;

    switch (expr.type) {
      case OPERATOR_KEY.NUMBER_INPUT:
        // Check for null, undefined, or invalid number
        if (expr.value === null || expr.value === undefined || expr.value === '' || isNaN(Number(expr.value))) {
          return 0;
        }
        return typeof expr.value === 'string' ? parseFloat(expr.value) || 0 : expr.value;

      case OPERATOR_KEY.TEXT_INPUT:
        // Check for null, undefined, or empty string (including trimmed)
        if (expr.value === null || expr.value === undefined || expr.value === '' || String(expr.value).trim() === '') {
          return '';
        }
        return String(expr.value);

      case OPERATOR_KEY.TRUE:
        return true;

      case OPERATOR_KEY.FALSE:
        return false;

      case OPERATOR_KEY.ADD:
      case OPERATOR_KEY.SUBTRACT:
      case OPERATOR_KEY.MULTIPLY:
      case OPERATOR_KEY.DIVIDE:
      case OPERATOR_KEY.MOD:
      case OPERATOR_KEY.POWER: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);
        const numA = Number(a);
        const numB = Number(b);
        switch (expr.type) {
          case OPERATOR_KEY.ADD:
            return numA + numB;
          case OPERATOR_KEY.SUBTRACT:
            return numA - numB;
          case OPERATOR_KEY.MULTIPLY:
            return numA * numB;
          case OPERATOR_KEY.DIVIDE:
            return numB !== 0 ? numA / numB : 0;
          case OPERATOR_KEY.POWER:
            return Math.pow(numA, numB);
          case OPERATOR_KEY.MOD:
            return numB !== 0 ? numA % numB : 0;
          default:
            return 0;
        }
      }

      // Handle consolidated math operator block used in toolbox
      case OPERATOR_KEY.MATH_OPERATOR: {
        const a = await evaluateExpression(expr.left);
        const b = await evaluateExpression(expr.right);
        const op = expr.operator;

        // Check for null, undefined, or invalid numbers
        if (a === null || a === undefined || a === '' || isNaN(Number(a))) {
          return 0;
        }
        if (b === null || b === undefined || b === '' || isNaN(Number(b))) {
          return 0;
        }

        // Validate that both values are numbers
        const numA = Number(a);
        const numB = Number(b);

        switch (op) {
          case 'ADD':
            return numA + numB;
          case 'SUBTRACT':
            return numA - numB;
          case 'MULTIPLY':
            return numA * numB;
          case 'DIVIDE':
            return numB !== 0 ? numA / numB : 0;
          case 'POWER':
            return Math.pow(numA, numB);
          default:
            return 0;
        }
      }

      case OPERATOR_KEY.EQUALS: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or invalid values
        if (a === null || a === undefined || b === null || b === undefined) {
          return false;
        }

        return a == b;
      }

      case OPERATOR_KEY.LT: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or invalid numbers
        if (a === null || a === undefined || a === '' || isNaN(Number(a))) {
          return false;
        }
        if (b === null || b === undefined || b === '' || isNaN(Number(b))) {
          return false;
        }

        const numA = Number(a);
        const numB = Number(b);
        return numA < numB;
      }

      case OPERATOR_KEY.GT: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or invalid numbers
        if (a === null || a === undefined || a === '' || isNaN(Number(a))) {
          return false;
        }
        if (b === null || b === undefined || b === '' || isNaN(Number(b))) {
          return false;
        }

        const numA = Number(a);
        const numB = Number(b);
        return numA > numB;
      }

      case OPERATOR_KEY.GTE: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or invalid numbers
        if (a === null || a === undefined || a === '' || isNaN(Number(a))) {
          return false;
        }
        if (b === null || b === undefined || b === '' || isNaN(Number(b))) {
          return false;
        }

        const numA = Number(a);
        const numB = Number(b);
        return numA >= numB;
      }

      case OPERATOR_KEY.LTE: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or invalid numbers
        if (a === null || a === undefined || a === '' || isNaN(Number(a))) {
          return false;
        }
        if (b === null || b === undefined || b === '' || isNaN(Number(b))) {
          return false;
        }

        const numA = Number(a);
        const numB = Number(b);
        return numA <= numB;
      }

      case OPERATOR_KEY.AND: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);
        return Boolean(a) && Boolean(b);
      }

      case OPERATOR_KEY.OR: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);
        return Boolean(a) || Boolean(b);
      }

      case OPERATOR_KEY.NOT: {
        const a = await evaluateExpression(expr.a);
        return !a;
      }

      // String operators
      case OPERATOR_KEY.JOIN: {
        const a = await evaluateExpression(expr.a);
        const b = await evaluateExpression(expr.b);

        // Check for null, undefined, or empty string (including trimmed)
        if (a === null || a === undefined || a === '' || String(a).trim() === '') {
          return '';
        }
        if (b === null || b === undefined || b === '' || String(b).trim() === '') {
          return '';
        }

        const strA = String(a);
        const strB = String(b);
        return strA + strB;
      }

      case OPERATOR_KEY.LETTER_OF: {
        const letterIndex = await evaluateExpression(expr.letter);
        const text = await evaluateExpression(expr.text);

        // Check for null, undefined, or empty string (including trimmed)
        if (text === null || text === undefined || text === '' || String(text).trim() === '') {
          return '';
        }

        const idx = Math.max(1, Number(letterIndex) || 1) - 1;
        const textStr = String(text);
        return textStr.charAt(idx);
      }

      case OPERATOR_KEY.LENGTH: {
        const text = await evaluateExpression(expr.text);

        // Check for null, undefined, or empty string (including trimmed)
        if (text === null || text === undefined || text === '' || String(text).trim() === '') {
          return 0;
        }

        const textStr = String(text);
        return textStr.length;
      }

      case OPERATOR_KEY.RANDOM: {
        const from = Number(await evaluateExpression(expr.from));
        const to = Number(await evaluateExpression(expr.to));
        if (isNaN(from) || isNaN(to)) {
          console.warn(`Invalid number values for RANDOM: from=${from}, to=${to}`);
          return 0;
        }
        const min = Math.min(from, to);
        const max = Math.max(from, to);
        return Math.floor(Math.random() * (max - min + 1) + min);
      }

      case SENSING_KEY.MOUSE_X: {
        const mousePos = onMoveMousePoint();
        const value = mousePos.x;
        return value;
      }

      case SENSING_KEY.MOUSE_Y: {
        const mousePos = onMoveMousePoint();
        return mousePos.y;
      }

      case SENSING_KEY.MOUSE_DOWN: {
        return mouseDownRef.current === true;
      }

      case SENSING_KEY.ANSWER: {
        return (selectedSpriteRef.current as any)?.answer ?? '';
      }

      case SENSING_KEY.KEY_PRESS: {
        const key = expr.key?.toLowerCase();
        if (!key || !pressedKeysRef.current) return false;

        if (key === 'any') {
          return Object.values(pressedKeysRef.current).some((pressed) => pressed);
        }

        const mappedKeys = KEY_MAPPINGS[key as keyof typeof KEY_MAPPINGS] || [key];
        return mappedKeys.some((mappedKey) => pressedKeysRef.current[mappedKey.toLowerCase()]);
      }

      // removed duplicate cases for MOUSE_Y, MOUSE_DOWN, and ANSWER

      case LOOKS_KEY.SIZE:
        return selectedSpriteRef.current?.size ?? 100;

      case SENSING_KEY.TIMER: {
        return getTimer();
      }

      case SENSING_KEY.CURRENT: {
        const unit = expr.unit || 'second';
        const now = new Date();
        switch (unit) {
          case 'year': return now.getFullYear();
          case 'month': return now.getMonth() + 1;
          case 'date': return now.getDate();
          case 'dayofweek': return now.getDay() === 0 ? 7 : now.getDay(); // Scratch uses 1..7, Sunday=7
          case 'hour': return now.getHours();
          case 'minute': return now.getMinutes();
          case 'second': return now.getSeconds();
          default: return now.getSeconds();
        }
      }

      case SENSING_KEY.LOUDNESS:
        const value = getLoudness();
        return value;

      case SOUND_KEY.GET_VOLUME as any:
        return getAudioVolume();

      case SENSING_KEY.TOUCH_OBJECT: {
        const target = expr.target;
        if (!selectedSpriteRef.current) return false;

        // Check if sprite is visible
        if (!selectedSpriteRef.current.visible) return false;

        if (target === 'mouse-pointer') {
          const mouseX = mousePosition.current?.x ?? 0;
          const mouseY = mousePosition.current?.y ?? 0;

          // Convert mouse coordinates to stage coordinates
          const mouseWorld = convertMouseToStageCoordinates(mouseX, mouseY, stageContainerRef);

          // Check if mouse is touching the sprite (no bounce, just detection)
          const isTouching = isPointInRotatedSprite(mouseWorld.x, mouseWorld.y, selectedSpriteRef.current);

          return isTouching;
        }

        if (target === 'edge') {
          const sprite = selectedSpriteRef.current;
          const hitbox = getSpriteHitbox(sprite);

          const stageWidth = 480;
          const stageHeight = 360;
          const stageLeft = -stageWidth / 2;
          const stageRight = stageWidth / 2;
          const stageTop = stageHeight / 2;
          const stageBottom = -stageHeight / 2;

          // Check if sprite is touching any edge (no bounce, just detection)
          const isTouchingEdge = (
            hitbox.left <= stageLeft ||
            hitbox.right >= stageRight ||
            hitbox.top >= stageTop ||
            hitbox.bottom <= stageBottom
          );

          return isTouchingEdge;
        }

        // Check if touching another sprite
        const targetSprite = sprites.find((sprite: any) => sprite.idForStage === target);
        if (targetSprite && targetSprite.visible) {
          const currentSprite = selectedSpriteRef.current;
          const currentHitbox = getSpriteHitbox(currentSprite);
          const targetHitbox = getSpriteHitbox(targetSprite);

          // Check if sprites are touching (simple rectangle collision)
          const isTouchingSprite = !(
            currentHitbox.right < targetHitbox.left ||
            currentHitbox.left > targetHitbox.right ||
            currentHitbox.bottom > targetHitbox.top ||
            currentHitbox.top < targetHitbox.bottom
          );

          return isTouchingSprite;
        }

        return false;
      }

      case MOTION_KEY.X_POSITION: {
        const value = selectedSpriteRef.current?.x ?? 0;
        return value;
      }

      case MOTION_KEY.Y_POSITION: {
        const value = selectedSpriteRef.current?.y ?? 0;
        return value;
      }

      case MOTION_KEY.DIRECTION: {
        const value = selectedSpriteRef.current?.angle ?? 90;
        return value;
      }

      case LOOKS_KEY.SIZE: {
        const value = selectedSpriteRef.current?.size ?? 100;
        return value;
      }

      case SOUND_KEY.GET_VOLUME: {
        const value = getVolume();
        return value;
      }

      case VARIABLES_KEY.VARIABLE_VALUE: {
        const variableName = expr.VAR || expr.variable || 'my variable';
        const spriteId = selectedSpriteRef.current?.idForStage;

        // Use the same scope detection logic as useCommandExecutor
        const state = getVariableState();

        // Check sprite-specific variables first
        if (spriteId && state.spriteVariables[spriteId]?.[variableName]) {
          return getVariable(variableName, false, spriteId);
        }
        // Then check global variables
        if (state.globalVariables[variableName]) {
          return getVariable(variableName, true);
        }
        // Default to global if not found
        return getVariable(variableName, true);
      }

      case OPERATOR_KEY.NUMBER_INPUT:
        // Check for null, undefined, or invalid number
        if (expr.value === null || expr.value === undefined || expr.value === '' || isNaN(Number(expr.value))) {
          return 0;
        }
        return parseFloat(expr.value) || 0;

      case OPERATOR_KEY.TEXT_INPUT:
        // Check for null, undefined, or empty string (including trimmed)
        if (expr.value === null || expr.value === undefined || expr.value === '' || String(expr.value).trim() === '') {
          return '';
        }
        return String(expr.value);

      case 'logic_boolean':
        return expr.value === 'TRUE' || expr.value === true;

      case OPERATOR_KEY.CONTAINS: {
        const text = await evaluateExpression(expr.text);
        const sub = await evaluateExpression(expr.sub);

        // Check for null, undefined, or empty string (including trimmed)
        if (text === null || text === undefined || text === '' || String(text).trim() === '') {
          return false;
        }
        if (sub === null || sub === undefined || sub === '' || String(sub).trim() === '') {
          return false;
        }

        const textStr = String(text);
        const subStr = String(sub);
        return textStr.includes(subStr);
      }

      case OPERATOR_KEY.ABS: {
        const n = await evaluateExpression(expr.num);
        const num = Number(n);
        if (isNaN(num)) {
          console.warn(`Invalid number value for ABS: ${n}`);
          return 0;
        }
        return Math.abs(num);
      }
      case OPERATOR_KEY.SQRT: {
        const n = await evaluateExpression(expr.num);
        const num = Number(n);
        if (isNaN(num)) {
          console.warn(`Invalid number value for SQRT: ${n}`);
          return 0;
        }
        return Math.sqrt(num);
      }
      case OPERATOR_KEY.FLOOR: {
        const n = await evaluateExpression(expr.num);
        const num = Number(n);
        if (isNaN(num)) {
          console.warn(`Invalid number value for FLOOR: ${n}`);
          return 0;
        }
        return Math.floor(num);
      }
      case OPERATOR_KEY.CEIL: {
        const n = await evaluateExpression(expr.num);
        const num = Number(n);
        if (isNaN(num)) {
          console.warn(`Invalid number value for CEIL: ${n}`);
          return 0;
        }
        return Math.ceil(num);
      }
      case OPERATOR_KEY.ROUND: {
        const n = await evaluateExpression(expr.num);
        const num = Number(n);
        if (isNaN(num)) {
          console.warn(`Invalid number value for ROUND: ${n}`);
          return 0;
        }
        return Math.round(num);
      }

      default:
        console.warn(`Unknown expression type: ${expr.type}`);
        return null;
    }
  };


  // Handler functions
  const handleSpriteBlocksChange = (spriteId: string, blocks: any) => {
    dispatch(updateSpriteBlocks({ spriteId, blocks }));
  };

  const getCurrentSpriteBlocks = () => {
    return currentSprite ? spriteBlocks[currentSprite] : null;
  };

  const handleSpriteRemove = (spriteId: string) => {
    removeEventListenersForSprite(spriteId);
    dispatch(removeSpriteFromStage(spriteId));
    dispatch(removeSpriteBlocks(spriteId));
    spriteDefaults.removeDefaults(spriteId);

    const remainingSprites = sprites.filter((s) => s.idForStage !== spriteId);
    if (remainingSprites.length > 0 && currentSprite === spriteId) {
      const currentIndex = sprites.findIndex((s) => s.idForStage === spriteId);
      const newIndex = currentIndex > 0 ? currentIndex - 1 : 0;
      setCurrentSprite(remainingSprites[newIndex].idForStage);
    }
  };

  const handleSaveProject = () => {
    try {
      const variables = getVariableState();
      ProjectManager.saveProject(
        sprites,
        backdrops,
        spriteBlocks,
        variables,
        selectedSprite?.idForStage,
        selectedBackdrop?.idForStage,
        projectName,
      );

      dispatch(markProjectSaved({ projectName: projectName || 'Untitled Project' }));
      setExecutionLog((prev) => [...prev, 'Project saved successfully']);
    } catch (error) {
      console.error('Failed to save project:', error);
      setExecutionLog((prev) => [...prev, 'Failed to save project']);
    }
  };

  const handleLoadProject = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const projectData = await ProjectManager.loadProject(file);
      await loadProjectData(projectData);
    } catch (error) {
      console.error('Failed to load project:', error);
      setExecutionLog((prev) => [
        ...prev,
        `Failed to load project: ${error instanceof Error ? error.message : String(error)}`,
      ]);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  // Common project loading logic
  const loadProjectData = async (projectData: any) => {
    dispatch(setSpritesOfStage(projectData.sprites));
    dispatch(setBackdropsOfStage(projectData.backdrops));

    projectData.sprites.forEach((sprite: any) => {
      spriteDefaults.storeDefaults(sprite);
    });

    // Load variables if they exist in the project data
    if (projectData.variables) {
      loadVariables(projectData.variables);
    }

    dispatch(loadProject({ projectData }));

    if (projectData.selectedSpriteId) {
      const selectedSprite = projectData.sprites.find(
        (s: any) => s.idForStage === projectData.selectedSpriteId,
      );
      if (selectedSprite) {
        dispatch(setSelectedSprite(selectedSprite));
        setCurrentSprite(selectedSprite.idForStage);
      }
    } else if (projectData.sprites.length > 0) {
      dispatch(setSelectedSprite(projectData.sprites[0]));
      setCurrentSprite(projectData.sprites[0].idForStage);
    }

    if (projectData.selectedBackdropId) {
      const selectedBackdrop = projectData.backdrops.find(
        (b: any) => b.idForStage === projectData.selectedBackdropId,
      );
      if (selectedBackdrop) {
        dispatch(setSelectedBackdrop(selectedBackdrop));
      }
    } else if (projectData.backdrops.length > 0) {
      // If no selected backdrop but backdrops exist, select the first one
      dispatch(setSelectedBackdrop(projectData.backdrops[0]));
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const resetSprite = () => {
    console.log('🔄 Resetting all sprites...');

    // Stop all scripts in all sprites
    stopManager.stopAll();
    // setShouldStop(true);
    setIsRunning(false);
    stopAllSounds();

    // Clear position cache to ensure fresh start
    clearAllSpriteCache();

    // Reset ALL sprites to defaults (not just selected one)
    sprites.forEach(sprite => {
      if (sprite.idForStage) {
        // Remove event listeners for this sprite
        removeEventListenersForSprite(sprite.idForStage);

        // Reset sprite to defaults
        const resetData = spriteDefaults.resetSpriteToDefaults(
          sprite.idForStage,
          sprite,
        );

        // Update sprite in Redux store
        dispatch(updateSpriteSelected({
          id: sprite.idForStage,
          update: resetData
        }));
      }
    });

    setExecutionLog([`🔄 All ${sprites.length} sprites reset to default properties`]);

    setTimeout(() => {
      // setShouldStop(false);
      stopManager.reset();
    }, 500);
  };

  const clearBlocks = () => {
    console.log('🧹 Clearing blocks...');

    // Stop all scripts in all sprites
    stopManager.stopAll();

    if (clearWorkspaceFunction) {
      clearWorkspaceFunction();
    }
    if (currentSprite) {
      dispatch(clearSpriteBlocks(currentSprite));
    }

    // setShouldStop(true);
    setIsRunning(false);
    stopAllSounds();

    // Clear position cache
    clearAllSpriteCache();

    // Clear event listeners for ALL sprites (not just selected)
    sprites.forEach(sprite => {
      if (sprite.idForStage) {
        removeEventListenersForSprite(sprite.idForStage);
      }
    });

    // Reset selected sprite
    if (selectedSpriteRef.current) {
      const resetData = spriteDefaults.resetSpriteToDefaults(
        selectedSpriteRef.current.idForStage,
        selectedSpriteRef.current,
      );
      updateSpriteSelectedState(selectedSpriteRef, resetData);
    }

    setExecutionLog(['🧹 Workspace cleared and sprites reset']);

    setTimeout(() => {
      // setShouldStop(false); 
      stopManager.reset();
    }, 500);
  };

  // Fully reset project: sprites, backdrops, blocks, variables, events, audio
  const handleNewProject = async () => {
    try {
      // Stop runtime and audio
      stopManager.stopAll();
      setIsRunning(false);
      stopAllSounds();
      resetAudio();

      // Clear events and caches
      clearAllEventListeners();
      clearAllSpriteCache();

      // Clear Blockly workspace
      if (clearWorkspaceFunction) {
        clearWorkspaceFunction();
      }

      // Reset Redux state
      dispatch(resetSprites());
      dispatch(resetBackdrops());
      dispatch(clearAllBlocks());
      dispatch(resetProject());

      // Clear variables
      clearAllVariables();

      // Rebuild libraries from bundled data
      const tempSprite: Sprite[] = await Promise.all(
        (spritesPrimary as any[]).map(async (sprite: any, index: number) => {
          const sounds = await Promise.all(
            sprite.sounds.map(async (sound: any) => ({
              id: '',
              name: sound.name,
              url: await resolveAssetUrl('sounds', sound.md5ext),
              duration: sound.rate || 0,
              format: sound.dataFormat,
            }))
          );
          const costumes = await Promise.all(
            sprite.costumes.map(async (costume: any) => ({
              id: '',
              name: costume.name,
              url: await resolveAssetUrl('images', costume.md5ext),
              format: costume.dataFormat,
            }))
          );

          return {
            id: index.toString(),
            name: sprite.name,
            category: sprite.tags || [],
            sounds,
            currentSound: sounds[0],
            costumes,
            currentCostumes: {
              id: '',
              name: sprite.costumes[0].name,
              url: await resolveAssetUrl('images', sprite.costumes[0].md5ext),
              format: sprite.costumes[0].dataFormat,
            },
            width: 0,
            height: 0,
            x: 0,
            y: 0,
          } as Sprite;
        })
      );

      const tempBackdrop: Backdrop[] = await Promise.all(
        (backdropsPrimary as any[]).map(async (backdrop: any, index: number) => ({
          id: index.toString(),
          name: backdrop.name,
          image: await resolveAssetUrl('images', backdrop.md5ext),
          category: backdrop.tags || [],
        }))
      );

      dispatch(setAllSprites(tempSprite));
      dispatch(setAllBackdrop(tempBackdrop));

      // Keep only the Cat sprite on stage
      const catSprite = tempSprite.find((s) => s.name === 'Cat') || tempSprite[0];
      if (catSprite) {
        const newSprite: Sprite = {
          ...catSprite,
          sounds: catSprite.sounds.map((item) => ({ ...item, id: nanoid() })),
          costumes: catSprite.costumes.map((item, idx) => ({ ...item, name: 'Costume' + (idx + 1), id: nanoid() })),
        } as Sprite;
        newSprite.currentSound = newSprite.sounds[0];
        newSprite.currentCostumes = newSprite.costumes[0];
        const idForStage = nanoid();
        const defaultSprite = getDefaultSprite(newSprite, idForStage);
        dispatch(addSpriteToStage(defaultSprite));
        dispatch(setSelectedSprite(defaultSprite));
        setCurrentSprite(idForStage);
        createVariable('my variable', false, idForStage, 'variable');
        spriteDefaults.storeDefaults(defaultSprite);
      }

      // Keep only one backdrop on stage
      if (tempBackdrop.length > 0) {
        const defaultBackdrop = tempBackdrop[0];
        const backdropForStage: BackdropOfStage = {
          ...defaultBackdrop,
          idForStage: nanoid(),
        } as BackdropOfStage;
        dispatch(addBackdropToStage(backdropForStage));
        dispatch(setSelectedBackdrop(backdropForStage));
      }

      setExecutionLog(['🆕 New project: cleared and reloaded Cat sprite + one backdrop']);

      setTimeout(() => {
        stopManager.reset();
      }, 300);
    } catch (error) {
      console.error('Failed to initialize new project:', error);
      setExecutionLog((prev) => [...prev, 'Failed to initialize new project']);
    }
  };


  const executeCommandChain = async (command: any): Promise<void> => {
    const scriptId = command?.__scriptId || `script_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const ownerId = command?.__ownerId;

    if (!ownerId) {
      console.warn('executeCommandChain: Missing ownerId');
      return;
    }

    let current = { ...command, __scriptId: scriptId, __ownerId: ownerId };

    while (current && !stopManager.shouldStop(scriptId, ownerId)) {
      if (current.type && Object.values(CONTROL_KEY).includes(current.type)) {
        await executeCommand({ ...current, __scriptId: scriptId, __ownerId: ownerId });
      } else if (current.subcommands && current.subcommands.length > 0) {
        for (const subCommand of current.subcommands) {
          if (stopManager.shouldStop(scriptId, ownerId)) break;
          await executeCommand({ ...subCommand, __scriptId: scriptId, __ownerId: ownerId });
          await new Promise((res) => setTimeout(res, 10));
        }
      } else if (current.type && !String(current.type).startsWith('event_')) {
        await executeCommand({ ...current, __scriptId: scriptId, __ownerId: ownerId });
      }

      await new Promise((res) => setTimeout(res, 10));
      current = current.next ? { ...current.next, __scriptId: scriptId, __ownerId: ownerId } : null as any;
    }
  };

  const testMicrophone = async () => {
    const success = await initEventMicrophone();
    if (success) {
      setExecutionLog((prev) => [...prev, 'Microphone initialized successfully']);
    } else {
      setExecutionLog((prev) => [...prev, 'Failed to initialize microphone - permission required']);
    }
  };

  const normalizeScratchAngle = (angle: number): number => {
    let normalized = angle % 360;
    if (normalized > 180) {
      normalized -= 360;
    } else if (normalized <= -180) {
      normalized += 360;
    }
    return normalized;
  };


  // Helper functions to track script execution
  const startScript = () => {
    runningScriptsRef.current += 1;
    console.log(`📈 Scripts running: ${runningScriptsRef.current} (across ${stopManager.getActiveSprites().length} sprites)`);
    if (runningScriptsRef.current === 1) {
      setIsRunning(true);
    }
  };

  const endScript = () => {
    runningScriptsRef.current = Math.max(0, runningScriptsRef.current - 1);
    console.log(`📉 Scripts running: ${runningScriptsRef.current} (across ${stopManager.getActiveSprites().length} sprites)`);
    if (runningScriptsRef.current === 0) {
      setIsRunning(false);
    }
  };

  const runProgram = async () => {
    if (isRunning) return;

    console.log('🚀 Starting multi-sprite program...');
    // setShouldStop(false);

    stopManager.reset();

    clearAllEventListeners();
    console.log('🗑️ Cleared all event listeners across all sprites');

    // Reset script counters
    runningScriptsRef.current = 0;
    setIsRunning(false);

    setExecutionLog(['Multi-sprite program started']);

    try {
      const buildCommandsFromSerialized = (serialized: any): any[] => {
        if (!serialized) return [];
        const temp = new Blockly.Workspace();
        try {
          Blockly.serialization.workspaces.load(serialized, temp);
          return getBlocksFromWorkspace(temp as any);
        } catch {
          return [];
        } finally {
          temp.dispose();
        }
      };

      const perSpriteStacks: Array<{
        spriteId: string;
        spriteName: string;
        events: any[];
        flags: any[];
        keys: any[];
        clicks: any[];
        backdrops: any[];
      }> = [];

      // Process current workspace (selected sprite)
      if (workspaceRef.current && selectedSpriteRef.current?.idForStage) {
        const currentCommands = getBlocksFromWorkspace(workspaceRef.current);
        const ownerId = selectedSpriteRef.current.idForStage;
        const spriteName = selectedSpriteRef.current.name || 'Current Sprite';

        if (currentCommands.length > 0) {
          perSpriteStacks.push({
            spriteId: ownerId,
            spriteName: spriteName,
            events: tagOwnerDeep(
              currentCommands.filter((cmd: any) =>
                [EVENT_KEY.WHEN_LOUDNESS_GREATER, EVENT_KEY.WHEN_RECEIVE].includes(cmd.type),
              ),
              ownerId,
            ),
            flags: tagOwnerDeep(currentCommands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_FLAG_CLICKED), ownerId),
            keys: tagOwnerDeep(currentCommands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_KEY_PRESSED), ownerId),
            clicks: tagOwnerDeep(currentCommands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_THIS_SPRITE_CLICKED), ownerId),
            backdrops: tagOwnerDeep(currentCommands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO), ownerId),
          });
        }
      }

      // Process ALL other sprites from saved blocks
      for (const sp of sprites) {
        const id = sp.idForStage;
        const name = sp.name || `Sprite ${id}`;
        if (!id) continue;

        // Skip if already processed from current workspace
        if (perSpriteStacks.some((e) => e.spriteId === id)) continue;

        const serialized = spriteBlocks[id];
        const commands = buildCommandsFromSerialized(serialized);
        if (!commands.length) continue;

        perSpriteStacks.push({
          spriteId: id,
          spriteName: name,
          events: tagOwnerDeep(
            commands.filter((cmd: any) =>
              [EVENT_KEY.WHEN_LOUDNESS_GREATER, EVENT_KEY.WHEN_RECEIVE].includes(cmd.type),
            ),
            id,
          ),
          flags: tagOwnerDeep(commands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_FLAG_CLICKED), id),
          keys: tagOwnerDeep(commands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_KEY_PRESSED), id),
          clicks: tagOwnerDeep(commands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_THIS_SPRITE_CLICKED), id),
          backdrops: tagOwnerDeep(commands.filter((cmd: any) => cmd.type === EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO), id),
        });
      }

      // Log what we found
      console.log(`📊 Found scripts in ${perSpriteStacks.length} sprites:`);
      perSpriteStacks.forEach(stack => {
        const totalScripts = stack.events.length + stack.flags.length + stack.keys.length +
          stack.clicks.length + stack.backdrops.length;
        console.log(`  ${stack.spriteName}: ${totalScripts} scripts (flags: ${stack.flags.length}, keys: ${stack.keys.length}, clicks: ${stack.clicks.length})`);
      });

      // Register event-based listeners (loudness/receive) for ALL sprites
      for (const entry of perSpriteStacks) {
        for (const evt of entry.events) {
          if (stopManager.shouldStop()) break;
          await executeCommand(evt);
        }
      }

      // Register interactive listeners (keys/clicks/backdrops/flags) for ALL sprites
      let totalListeners = 0;
      for (const entry of perSpriteStacks) {
        const ownerId = entry.spriteId;
        const spriteName = entry.spriteName;

        // Key listeners for this sprite
        for (const k of entry.keys) {
          const scriptId = `key_${ownerId}_${k.key}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          addGenericEventListener(scriptId, 'key', async () => {
            stopManager.reset();
            stopManager.registerScript(scriptId, ownerId, 'key');
            startScript();

            try {
              console.log(`⌨️ Executing key "${k.key}" script for ${spriteName}`);
              await executeCommandChain({ ...k, __scriptId: scriptId, __ownerId: ownerId });
            } finally {
              stopManager.unregisterScript(scriptId);
              endScript();
            }
          }, ownerId, { key: (k.key || 'space').toLowerCase() });
          totalListeners++;
        }

        // Click listeners for this sprite
        for (const c of entry.clicks) {
          const scriptId = `click_${ownerId}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          addGenericEventListener(scriptId, 'click', async () => {
            stopManager.reset();
            stopManager.registerScript(scriptId, ownerId, 'click');
            startScript();

            try {
              console.log(`🖱️ Executing click script for ${spriteName}`);
              await executeCommandChain({ ...c, __scriptId: scriptId, __ownerId: ownerId });
            } finally {
              stopManager.unregisterScript(scriptId);
              endScript();
            }
          }, ownerId);
          totalListeners++;
        }

        // Backdrop listeners for this sprite
        for (const b of entry.backdrops) {
          const scriptId = `backdrop_${ownerId}_${b.backdrop}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          addGenericEventListener(scriptId, 'backdrop', async () => {
            stopManager.reset();
            stopManager.registerScript(scriptId, ownerId, 'backdrop');
            startScript();

            try {
              console.log(`🎭 Executing backdrop "${b.backdrop}" script for ${spriteName}`);
              for (const sub of b.subcommands || []) {
                if (stopManager.shouldStop(scriptId, ownerId)) break;
                await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
                await new Promise((res) => setTimeout(res, 10));
              }
            } finally {
              stopManager.unregisterScript(scriptId);
              endScript();
            }
          }, ownerId, { backdrop: b.backdrop || 'any' });
          totalListeners++;
        }

        // Flag listeners for this sprite
        for (const f of entry.flags) {
          const scriptId = `flag_${ownerId}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
          addGenericEventListener(scriptId, 'flag', async () => {
            stopManager.reset();
            stopManager.registerScript(scriptId, ownerId, 'flag');
            startScript();

            try {
              console.log(`🚩 Executing flag script for ${spriteName}`);
              await executeCommandChain({ ...f, __scriptId: scriptId, __ownerId: ownerId });
            } finally {
              stopManager.unregisterScript(scriptId);
              endScript();
            }
          }, ownerId);
          totalListeners++;
        }
      }

      // Trigger green flag to start all flag-based scripts across all sprites
      console.log(`🚩 Triggering green flag for all sprites (${totalListeners} total listeners)`);
      triggerFlagEvent();

      setExecutionLog((prev) => [...prev, `Program setup completed: ${perSpriteStacks.length} sprites, ${totalListeners} event listeners`]);
    } catch (error) {
      console.error('❌ Error in multi-sprite runProgram:', error);
      setExecutionLog((prev) => [...prev, `Error: ${error}`]);

      // Force stop all sprites on error
      runningScriptsRef.current = 0;
      setIsRunning(false);
      stopManager.reset();
    }
  };

  const handleClickSprite = async (spriteId?: string) => {
    stopManager.reset();
    const id = spriteId || selectedSpriteRef.current?.idForStage;
    if (!id) return;
    triggerSpriteClickEvent(id);
  };

  const updateSpritePosition = (x: number, y: number) => {
    stopManager.reset();
    if (!selectedSpriteRef.current) return;
    const clamped = clampToStage(x, y);
    updateSpriteSelectedState(selectedSpriteRef, { x: clamped.x, y: clamped.y });
  };

  const updateSpriteAngle = (angle: number) => {
    stopManager.reset();
    if (!selectedSpriteRef.current) return;

    const normalizedAngle = normalizeScratchAngle(angle);
    updateSpriteSelectedState(selectedSpriteRef, {
      angle: normalizedAngle,
    });
  };

  const updateSpriteVisibility = (visible: boolean) => {
    stopManager.reset();
    if (!selectedSpriteRef.current) return;
    updateSpriteSelectedState(selectedSpriteRef, { visible });
  };

  const updateSpriteName = (name: string) => {
    stopManager.reset();
    if (!selectedSpriteRef.current) return;
    updateSpriteSelectedState(selectedSpriteRef, { name });
  };

  const handleExecuteCommandWhenClickBlock = async (command: any) => {
    stopManager.reset();
    // If clicking the reporter block "answer", evaluate and log its current value

    if (command?.type === SENSING_KEY.ANSWER) {
      const val = await evaluateExpression(command);
      setExecutionLog((prev) => [...prev, `answer: "${String(val ?? '')}"`]);
      return;
    }

    // Ensure command has required properties for execution
    if (!command.__scriptId) {
      command.__scriptId = `click_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    }
    if (!command.__ownerId && selectedSpriteRef.current?.idForStage) {
      command.__ownerId = selectedSpriteRef.current.idForStage;
    }

    // Check if this is an event block with subcommands
    if (command.subcommands && command.subcommands.length > 0) {
      await executeCommandChain(command);
    } else {
      // For individual block clicks, execute the command directly
      await executeCommand(command);
    }
  };

  const handleSpriteSelectionChange = (newSprite: SpriteOfStage) => {
    dispatch(setSelectedSprite(newSprite));
    setCurrentSprite(newSprite.idForStage);
  };

  const stopProgram = () => {
    console.log('🛑 Stopping multi-sprite program...');

    // Get current state before stopping
    const debugInfo = stopManager.getDebugInfo();
    console.log('🛑 Current state before stop:', debugInfo);

    // Stop ALL scripts in ALL sprites via Enhanced StopManager
    stopManager.stopAll();

    // Update local state
    // setShouldStop(true);
    setIsRunning(false);

    // Stop all external systems
    stopAllSounds();
    // clearAllEventListeners();
    // clearAllSpriteCache();

    // Reset script tracking
    runningScriptsRef.current = 0;

    // Reset all sprites to non-moving state
    const affectedSprites = debugInfo.activeSprites;
    affectedSprites.forEach(spriteId => {
      dispatch(updateSpriteSelected({
        id: spriteId,
        update: {
          isMoving: false,
          message: '',
          messageType: null,
        }
      }));
    });

    setExecutionLog([`🛑 Program stopped - terminated scripts in ${affectedSprites.length} sprites`]);

    // Reset flags after cleanup
    setTimeout(() => {
      // setShouldStop(false);
      stopManager.reset();
    }, 100);
  };

  const updateSpriteSize = (size: number) => {
    stopManager.reset();
    if (!selectedSpriteRef.current) return;
    updateSpriteSelectedState(selectedSpriteRef, {
      size: size,
    });
  };
  // Initialize refs

  // useEffect(() => {
  //   stopManager.setContextStop(shouldStop);
  // }, [shouldStop]);

  useEffect(() => {
    selectedSpriteRef.current = selectedSprite;
  }, [selectedSprite]);

  useEffect(() => {
    backdropsRef.current = backdrops;
  }, [backdrops]);

  useEffect(() => {
    selectedBackdropRef.current = selectedBackdrop;
    if (selectedBackdropRef.current?.idForStage) {
      try {
        // Listeners are registered with idForStage from block dropdown
        triggerBackdropChangedEvent(selectedBackdropRef.current.idForStage);
      } catch { }
    }
  }, [selectedBackdrop]);


  // Assign keyboard event listeners for ALL sprites via useEffect (no need to click flag)
  useEffect(() => {
    // Build per-sprite key event lists
    const entries: Array<{ spriteId: string; keys: any[] }> = [];

    // Helper: load commands from serialized blocks
    const buildFromSerialized = (serialized: any): any[] => {
      if (!serialized) return [];
      // Use imported Blockly API; Workspace is available here (used earlier in runProgram)
      const temp = new (Blockly as any).Workspace();
      try {
        (Blockly as any).serialization.workspaces.load(serialized, temp);
        return getBlocksFromWorkspace(temp as any);
      } catch {
        return [];
      } finally {
        temp.dispose();
      }
    };

    // Selected sprite: prefer live workspace for up-to-date editing
    if (selectedSprite?.idForStage) {
      let commands: any[] = [];
      try {
        commands = workspaceRef.current
          ? getBlocksFromWorkspace(workspaceRef.current as any)
          : buildFromSerialized(spriteBlocks[selectedSprite.idForStage]);
      } catch {
        commands = [];
      }
      const keys = tagOwnerDeep(
        commands.filter((c: any) => c.type === EVENT_KEY.WHEN_KEY_PRESSED),
        selectedSprite.idForStage,
      );
      entries.push({ spriteId: selectedSprite.idForStage, keys });
    }

    // Other sprites: use serialized blocks
    sprites.forEach((sp) => {
      const id = sp.idForStage;
      if (!id) return;
      if (selectedSprite?.idForStage === id && workspaceRef.current) return; // already added above
      const commands = buildFromSerialized(spriteBlocks[id]);
      if (!commands?.length) return;
      const keys = tagOwnerDeep(
        commands.filter((c: any) => c.type === EVENT_KEY.WHEN_KEY_PRESSED),
        id,
      );
      if (keys.length) entries.push({ spriteId: id, keys });
    });

    // Register listeners
    entries.forEach((entry) => {
      try { removeEventListenersForSpriteByType(entry.spriteId, 'key'); } catch { }
      entry.keys.forEach((k) => {
        const regId = `key_${entry.spriteId}_${k.key || 'space'}_${Date.now()}_${Math.random()}`;
        const ownerId = entry.spriteId;
        const keyData = { key: (k.key || 'space').toLowerCase() } as any;
        addGenericEventListener(
          regId,
          'key',
          async () => {
            startScript();
            try {
              const tagged = { ...k, __scriptId: `key_${regId}` };
              await executeCommandChain(tagged);
            } finally {
              endScript();
            }
          },
          ownerId,
          keyData,
        );
      });
    });

    return () => {
      entries.forEach((e) => {
        try { removeEventListenersForSpriteByType(e.spriteId, 'key'); } catch { }
      });
    };
  }, [sprites, selectedSprite?.idForStage, spriteBlocks]);

  useEffect(() => {
    if (selectedSprite?.idForStage && currentSprite !== selectedSprite.idForStage) {
      setCurrentSprite(selectedSprite.idForStage);
    }
  }, [selectedSprite?.idForStage]);

  useEffect(() => {
    return () => {
      if (selectedSprite?.idForStage) {
        removeEventListenersForSprite(selectedSprite.idForStage);
      }
    };
  }, [selectedSprite?.idForStage]);

  // Mouse and keyboard event handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    const handleMouseDown = () => {
      mouseDownRef.current = true;
    };
    const handleMouseUp = () => {
      mouseDownRef.current = false;
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key) {
        pressedKeysRef.current[e.key.toLowerCase()] = true;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key) {
        pressedKeysRef.current[e.key.toLowerCase()] = false;
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Re-register "when this sprite clicked" listeners for all sprites
  useEffect(() => {
    // 1) Unsubscribe existing click listeners
    clickUnsubsRef.current.forEach(unsubs => {
      unsubs.forEach(unsub => {
        try { unsub(); } catch { }
      });
    });
    clickUnsubsRef.current.clear();

    // 2) Register new listeners from saved blocks of each sprite
    const newMap = new Map<string, (() => void)[]>();
    for (const sp of sprites) {
      const ownerId = sp.idForStage;
      if (!ownerId) continue;

      // Prefer saved serialization
      const serialized = spriteBlocks[ownerId];
      let commands = buildCommandsFromSerialized(serialized);

      // Also merge current workspace if the selected sprite is this one (to catch unsaved)
      if (workspaceRef.current && selectedSpriteRef.current?.idForStage === ownerId) {
        const live = getBlocksFromWorkspace(workspaceRef.current);
        commands = Array.isArray(commands) ? [...commands, ...live] : live;
      }

      const clickGroups = (commands || []).filter(
        (cmd: any) => cmd?.type === EVENT_KEY.WHEN_THIS_SPRITE_CLICKED,
      );

      if (clickGroups.length === 0) continue;

      const unsubs: (() => void)[] = [];
      for (const group of clickGroups) {
        const tagged = attachOwnerDeep(group, ownerId);
        const id = `click_${ownerId}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        const unsub = addGenericEventListener(
          id,
          'click',
          async () => {
            // Execute the already owner-tagged chain
            await executeCommandChain(tagged);
          },
          ownerId,
        );
        unsubs.push(unsub);
      }
      if (unsubs.length) newMap.set(ownerId, unsubs);
    }

    clickUnsubsRef.current = newMap;
    // Cleanup on unmount
    return () => {
      clickUnsubsRef.current.forEach(unsubs => {
        unsubs.forEach(unsub => {
          try { unsub(); } catch { }
        });
      });
      clickUnsubsRef.current.clear();
    };
    // Re-run when sprites list or any sprite's blocks change, or selection changes (for live workspace merge)
  }, [sprites, spriteBlocks, selectedSprite?.idForStage]);

  // Re-register "when I receive" listeners for all sprites
  useEffect(() => {
    // Unsubscribe existing
    receiveUnsubsRef.current.forEach(unsubs => {
      unsubs.forEach(unsub => { try { unsub(); } catch { } });
    });
    receiveUnsubsRef.current.clear();

    let isCancelled = false;
    const rebuild = async () => {
      const newMap = new Map<string, (() => void)[]>();
      for (const sp of sprites) {
        const ownerId = sp.idForStage;
        if (!ownerId) continue;

        // Prefer saved blocks
        const serialized = spriteBlocks[ownerId];
        let commands = buildCommandsFromSerialized(serialized);

        // Merge live workspace if this sprite is currently open
        if (workspaceRef.current && selectedSpriteRef.current?.idForStage === ownerId) {
          const live = getBlocksFromWorkspace(workspaceRef.current);
          commands = Array.isArray(commands) ? [...commands, ...live] : live;
        }

        const receiveGroups = (commands || []).filter(
          (cmd: any) => cmd?.type === EVENT_KEY.WHEN_RECEIVE,
        );
        if (receiveGroups.length === 0) continue;

        const unsubs: (() => void)[] = [];
        for (const group of receiveGroups) {
          const tagged = attachOwnerDeep(group, ownerId); // deep owner-tag
          // Normalize message to string in case it is an expression object
          let evaluatedMessage: any;
          try {
            evaluatedMessage = await evaluateExpression((group as any).message);
          } catch {
            evaluatedMessage = undefined;
          }
          const messageStr = String(evaluatedMessage ?? (group as any).message ?? 'message1');
          const listenerId = `receive_${ownerId}_${messageStr.toLowerCase()}_${Date.now()}`;
          const unsub = addMessageEventListener(
            listenerId,
            messageStr,
            async () => {
              // Execute the already owner-tagged chain
              await executeCommandChain(tagged);
            },
            ownerId,
          );
          unsubs.push(unsub);
        }
        if (unsubs.length) newMap.set(ownerId, unsubs);
      }

      if (!isCancelled) {
        receiveUnsubsRef.current = newMap;
      }
    };

    rebuild();

    // Cleanup
    return () => {
      isCancelled = true;
      receiveUnsubsRef.current.forEach(unsubs => {
        unsubs.forEach(unsub => { try { unsub(); } catch { } });
      });
      receiveUnsubsRef.current.clear();
    };
  }, [sprites, spriteBlocks, selectedSprite?.idForStage]);

  // Re-register "when backdrop switches to" listeners for all sprites
  useEffect(() => {
    // Unsubscribe existing backdrop listeners for all sprites
    sprites.forEach(sp => {
      try { removeEventListenersForSpriteByType(sp.idForStage, 'backdrop'); } catch { }
    });

    const newEntries: Array<{ spriteId: string; unsubs: (() => void)[] }> = [];

    const buildFromSerialized = (serialized: any): any[] => {
      if (!serialized) return [];
      const temp = new (Blockly as any).Workspace();
      try {
        (Blockly as any).serialization.workspaces.load(serialized, temp);
        return getBlocksFromWorkspace(temp as any);
      } catch {
        return [];
      } finally {
        temp.dispose();
      }
    };

    sprites.forEach((sp) => {
      const ownerId = sp.idForStage;
      if (!ownerId) return;

      let commands: any[] = [];
      try {
        if (workspaceRef.current && selectedSpriteRef.current?.idForStage === ownerId) {
          commands = getBlocksFromWorkspace(workspaceRef.current as any);
        } else {
          commands = buildFromSerialized(spriteBlocks[ownerId]);
        }
      } catch { commands = []; }

      const backdropGroups = (commands || []).filter((cmd: any) => cmd?.type === EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO);
      if (!backdropGroups.length) return;

      const unsubs: (() => void)[] = [];
      backdropGroups.forEach((b) => {
        const tagged = attachOwnerDeep(b, ownerId);
        const regId = `backdrop_${ownerId}_${(b as any).backdrop || 'any'}_${Date.now()}_${Math.random()}`;
        const unsub = addGenericEventListener(
          regId,
          'backdrop',
          async () => {
            try {
              for (const sub of (tagged.subcommands || [])) {
                await executeCommand({ ...sub, __scriptId: regId, __ownerId: ownerId });
              }
            } catch { }
          },
          ownerId,
          { backdrop: (b as any).backdrop || 'any' },
        );
        unsubs.push(unsub);
      });

      if (unsubs.length) newEntries.push({ spriteId: ownerId, unsubs });
    });

    return () => {
      newEntries.forEach(e => {
        try { removeEventListenersForSpriteByType(e.spriteId, 'backdrop'); } catch { }
        e.unsubs.forEach(u => { try { u(); } catch { } });
      });
    };
  }, [sprites, spriteBlocks, selectedSprite?.idForStage]);

  // Initialize sprites and backdrops
  useEffect(() => {
    const build = async () => {
      // Choose data source once at init
      let useExternal = true;
      try {
        // Probe with an image md5ext from sprites/backdrops if available; fall back to a generic name
        const spriteFirst = (spritesPrimary as any[])[0]?.costumes?.[0]?.md5ext || 'probe.png';
        useExternal = await checkDataFolderExistsRenderer({ type: 'images', filename: spriteFirst });
      } catch { useExternal = false; }

      const spriteSource = (useExternal ? spritesPrimary : (spritesBackup as any[]));
      const backdropSource = (useExternal ? backdropsPrimary : (backdropsBackup as any[]));

      const tempSprite: Sprite[] = await Promise.all(
        spriteSource.map(async (sprite: any, index: number) => {
          const sounds = await Promise.all(
            sprite.sounds.map(async (sound: any) => ({
              id: nanoid(),
              name: sound.name,
              url: await resolveAssetUrl('sounds', sound.md5ext),
              duration: sound.sampleCount
                ? Math.round((sound.sampleCount / sound.rate) * 10) / 10
                : undefined,
              format: sound.format,
            }))
          );

          const costumes = await Promise.all(
            sprite.costumes.map(async (costume: any) => ({
              id: '',
              name: costume.name,
              url: await resolveAssetUrl('images', costume.md5ext),
              format: costume.dataFormat,
            }))
          );

          return {
            id: index.toString(),
            name: sprite.name,
            category: sprite.tags || [],
            sounds,
            currentSound: sounds[0],
            costumes,
            currentCostumes: {
              id: '',
              name: sprite.costumes[0].name,
              url: await resolveAssetUrl('images', sprite.costumes[0].md5ext),
              format: sprite.costumes[0].dataFormat,
            },
            width: 0,
            height: 0,
            x: 0,
            y: 0,
          };
        })
      );

      const tempBackdrop: Backdrop[] = await Promise.all(
        backdropSource.map(async (backdrop: any, index: number) => {
          const image = await resolveAssetUrl('images', backdrop.md5ext);
          return {
            id: index.toString(),
            name: backdrop.name,
            image: image,
            category: backdrop.tags || [],
          };
        })
      );

      dispatch(setAllSprites(tempSprite));
      dispatch(setAllBackdrop(tempBackdrop));

      // Function to add default sprites/backdrops if needed
      const addDefaultsIfNeeded = () => {
        const currentState = store.getState();
        const currentBackdrops = currentState.backdrop.backdropOfStage;
        const currentSprites = currentState.sprite.spritesOfStage;

        // Add default backdrop to stage if no backdrops exist
        if (currentBackdrops.length === 0 && tempBackdrop.length > 0) {
          const defaultBackdrop = tempBackdrop[0];
          const backdropForStage: BackdropOfStage = {
            ...defaultBackdrop,
            idForStage: nanoid(),
          };
          dispatch(addBackdropToStage(backdropForStage));
          dispatch(setSelectedBackdrop(backdropForStage));
        }

        // Add default Cat sprite if no sprites exist
        const catSprite = tempSprite.find((sprite) => sprite.name === 'Cat');
        if (catSprite && currentSprites.length === 0) {
          const newSprite: Sprite = {
            ...catSprite,
            sounds: catSprite.sounds.map((item) => ({
              ...item,
              id: nanoid(),
            })),
            costumes: catSprite.costumes.map((item, index) => ({
              ...item,
              name: 'Costume' + (index + 1),
              id: nanoid(),
            })),
          };
          newSprite.currentSound = newSprite.sounds[0];
          newSprite.currentCostumes = newSprite.costumes[0];
          const idForStage = nanoid();
          const defaultSprite = getDefaultSprite(newSprite, idForStage);
          dispatch(addSpriteToStage(defaultSprite));
          dispatch(setSelectedSprite(defaultSprite));
          setCurrentSprite(idForStage);

          // Create default "my variable" for the sprite
          createVariable('my variable', false, idForStage, 'variable');

          spriteDefaults.storeDefaults(defaultSprite);
        }
      };

      // Track if we've already handled defaults
      let defaultsHandled = false;

      // Listen for autosave events to know when to add defaults
      const handleAutosaveRestoreComplete = () => {
        // Autosave restored successfully, don't add defaults
        defaultsHandled = true;
      };

      const handleAutosaveNewProjectReady = () => {
        // No autosave or invalid data - handleNewProject will be called by Layout
        // Don't add defaults here, let handleNewProject handle it
        defaultsHandled = true;
      };

      window.addEventListener('autosave-restore-complete', handleAutosaveRestoreComplete);
      window.addEventListener('autosave-new-project-ready', handleAutosaveNewProjectReady);

      // Fallback: if events don't fire within 1 second, check and add defaults
      // This ensures we always have defaults even if autosave system fails
      setTimeout(() => {
        if (!defaultsHandled) {
          addDefaultsIfNeeded();
        }
        // Clean up listeners
        window.removeEventListener('autosave-restore-complete', handleAutosaveRestoreComplete);
        window.removeEventListener('autosave-new-project-ready', handleAutosaveNewProjectReady);
      }, 1000);

      startTimer();
    };

    // fire and forget
    build();

  }, []);

  // Keyboard event handling
  useEffect(() => {
    const handleKeyPress = async (event: KeyboardEvent) => {
      const activeElement = document.activeElement as HTMLElement | null;
      const tagName = activeElement?.tagName.toLowerCase();
      const isTextInput =
        tagName === 'input' || tagName === 'textarea' || activeElement?.isContentEditable;
      const isBlocklyInput = activeElement?.classList.contains('blocklyHtmlInput');
      if (isTextInput || isBlocklyInput) return;

      triggerKeyEvent(event.key);
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Backdrop change handler
  useEffect(() => {
    const blocklyCommands = getBlocksFromWorkspace(workspaceRef.current);
    const actionKeyGroups = blocklyCommands.filter(
      (command: any) => command.type === EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO,
    );

    for (let i = 0; i < actionKeyGroups.length; i++) {
      executeCommand(actionKeyGroups[i]);
    }
  }, [selectedBackdrop]);

  // File input handler
  useEffect(() => {
    if (fileInputRef.current) {
      fileInputRef.current.onchange = (event: Event) => {
        handleLoadProject(event as unknown as React.ChangeEvent<HTMLInputElement>);
      };
    }
  }, []);

  // Create handlers object
  const handlers = {
    // Basic handlers
    handleSpriteBlocksChange,
    setClearWorkspaceFunction,
    handleExecuteCommandWhenClickBlock,

    // Enhanced code execution
    runProgram,
    stopProgram,
    resetSprite,
    clearBlocks,
    handleNewProject,
    testMicrophone,
    handleClickSprite,

    // Sprite interaction (remain the same)
    updateSpritePosition,
    updateSpriteAngle,
    updateSpriteVisibility,
    updateSpriteName,
    updateSpriteSize,
    handleSpriteSelectionChange,
    handleSpriteRemove,

    // Project management (remain the same)
    handleSaveProject,
    handleUploadClick,

    // State setters (remain the same)
    setIsFullscreen,
    setShowTouchingDebug,

    // Utility
    getCurrentSpriteBlocks,
  };

  // Command executor hook
  const { executeCommand, clearAllSpriteCache } = useCommandExecutor({
    selectedSpriteRef,
    selectedBackdropRef,
    backdropsRef,
    // shouldStop,
    updateSpriteSelectedState,
    updateSpriteById,
    updateBackdropSelectedState,
    setExecutionLog,
    evaluateExpression,
    glideToPosition,
    onMoveMousePoint,
    getSpriteById: (id: string | undefined) => {
      if (!id) return null;
      const s = sprites.find((sp: SpriteOfStage) => sp.idForStage === id);
      return s || null;
    },
  });

  // Create refs object
  const refs = {
    workspaceRef,
    stageContainerRef,
    fileInputRef,
    mousePosition,
    selectedSpriteRef,
    backdropsRef,
    selectedBackdropRef,
  };

  // Return all state and handlers
  return {
    // Redux state
    backdrops,
    sprites,
    selectedSprite,
    selectedBackdrop,
    spriteBlocks,
    projectName,
    isProjectModified,

    // Local state
    isRunning,
    // shouldStop,
    executionLog,
    currentSprite,
    isFullscreen,
    showTouchingDebug,

    // Enhanced handler functions
    handlers,

    // Refs
    refs,

    // Helper functions
    convertMouseToStageCoordinates,
    getSpriteHitbox,
    isPointInRotatedSprite,
  };
};
