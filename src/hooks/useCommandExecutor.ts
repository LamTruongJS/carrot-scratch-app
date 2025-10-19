import { useCallback, useRef } from 'react';

import {
  MOTION_KEY,
  LOOKS_KEY,
  SOUND_KEY,
  CONTROL_KEY,
  SENSING_KEY,
  OPERATOR_KEY,
  EVENT_KEY,
  VARIABLES_KEY,
} from '@/components/blockly-custom/constants';

// Extend Window interface for position cache
declare global {
  interface Window {
    __scratchPositionCache?: Map<string, { x: number; y: number; angle: number; size: number }>;
  }
}

import {
  playSound,
  playSoundUntilDone,
  stopAllSounds,
  changeVolumeBy,
  setVolumeTo,
  changePitchBy,
  setPitchTo,
  changePanBy,
  setPanTo,
  resetTimer,
} from '@/utils/audioManager';

import {
  addLoudnessEventListener,
  addMessageEventListener,
  broadcastEvent,
  broadcastEventAndWait,
  initEventMicrophone,
} from '@/utils/eventManager';

import {
  setVariable,
  getVariable,
  changeVariable,
  addToList,
  deleteFromList,
  insertToList,
  replaceInList,
  getItemFromList,
  getListLength,
  listContains,
  getVariableState,
} from '@/utils/variableManager';

import type { SpriteOfStage, Backdrop, RotationStyle } from '@/types';
import { clampToStage } from '@/utils';
import { stopManager } from '@/utils/stopManager';

interface CommandExecutorContext {
  selectedSpriteRef: React.MutableRefObject<SpriteOfStage | null>;
  selectedBackdropRef: React.MutableRefObject<any>;
  backdropsRef: React.MutableRefObject<any[]>;
  // shouldStop: boolean;
  updateSpriteSelectedState: (selectedSpriteRef: any, update: Partial<SpriteOfStage>) => void;
  updateSpriteById: (id: string | undefined, update: Partial<SpriteOfStage>) => void;
  updateBackdropSelectedState: (update: Partial<Backdrop>) => void;
  setExecutionLog: (updater: (prev: string[]) => string[]) => void;
  evaluateExpression: (expr: any) => Promise<any>;
  glideToPosition: (
    start: { x: number; y: number },
    end: { x: number; y: number },
    duration: number,
    onFinish?: () => void,
  ) => void;
  onMoveMousePoint: () => { x: number; y: number };
  getSpriteById: (id: string | undefined) => SpriteOfStage | null;
}

// Helper function to determine variable scope
const getVariableScope = (name: string, currentSpriteId?: string) => {
  const state = getVariableState();

  // Check sprite-specific variables first
  if (currentSpriteId && state.spriteVariables[currentSpriteId]?.[name]) {
    return { isGlobal: false, spriteId: currentSpriteId };
  }
  // Then check global variables
  if (state.globalVariables[name]) {
    return { isGlobal: true, spriteId: undefined };
  }
  // Default to global if not found, or if no currentSpriteId
  return { isGlobal: true, spriteId: undefined };
};

export const useCommandExecutor = (context: CommandExecutorContext) => {
  const messageTimersRef = useRef<Map<string, number>>(new Map());


  // Helper function to validate number and return null if invalid (for skip operations)
  const validateNumberOrSkip = (value: any): number | null => {
    if (typeof value === 'number' && !isNaN(value)) {
      return value;
    }
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      if (!isNaN(parsed)) {
        return parsed;
      }
    }
    // If not a valid number, return null to skip operation
    console.warn(`Invalid number value: ${value}, skipping operation`);
    return null;
  };

  const backdropTimersRef = useRef<Map<string, number>>(new Map());
  const spritePositionCache = useRef<Map<string, { x: number; y: number; angle: number; size: number }>>(new Map());
  const spriteCostumeCache = useRef<Map<string, string>>(new Map());
  const spriteSoundCache = useRef<Map<string, { sounds: any[]; currentSound: any }>>(new Map());

  // Expose cache globally for drag and drop synchronization
  if (typeof window !== 'undefined') {
    (window as any).__scratchPositionCache = spritePositionCache.current;
  }

  // Helper function to get current sprite position (with caching)
  const getCurrentSpritePosition = (spriteId: string) => {
    // Prefer cached
    const cached = spritePositionCache.current.get(spriteId);
    if (cached) return cached;

    // Fallback to fresh read by id
    const sprite = context.getSpriteById(spriteId);
    if (!sprite) return { x: 0, y: 0, angle: 90, size: 100 };

    const freshData = {
      x: sprite.x,
      y: sprite.y,
      angle: sprite.angle || 90,
      size: sprite.size || 100,
    };
    spritePositionCache.current.set(spriteId, freshData);
    return freshData;
  };

  // Helper function to update cached position
  const updateCachedPosition = (spriteId: string, update: { x?: number; y?: number; angle?: number; size?: number }) => {
    const current = getCurrentSpritePosition(spriteId);
    const newCache = {
      ...current,
      ...update
    };
    spritePositionCache.current.set(spriteId, newCache);
  };

  const isMovingTowardsEdge = (angle: number, edge: 'left' | 'right' | 'top' | 'bottom'): boolean => {
    const trigAngle = 90 - angle;
    const radians = (trigAngle * Math.PI) / 180;
    const dx = Math.cos(radians);
    const dy = Math.sin(radians);

    const result = (() => {
      switch (edge) {
        case 'left':
          return dx < 0;
        case 'right':
          return dx > 0;
        case 'top':
          return dy > 0;
        case 'bottom':
          return dy < 0;
        default:
          return false;
      }
    })();

    // Debug: Log direction calculation
    context.setExecutionLog((prev) => [...prev, `Direction calc for ${edge}: angle=${Math.round(angle)}°, trig=${Math.round(trigAngle)}°, dx=${Math.round(dx * 100) / 100}, dy=${Math.round(dy * 100) / 100}, result=${result}`]);

    return result;
  };


  // Helper function to check and apply bounce if sprite is on edge
  const checkAndApplyBounce = (spriteId: string): boolean => {
    const currentPos = getCurrentSpritePosition(spriteId);
    const sprite = context.getSpriteById(spriteId);
    if (!sprite) return false;

    // Get sprite hitbox for edge detection
    const size = currentPos.size || 100;
    const scale = size / 100;
    const defaultWidth = sprite.defaultWidth || sprite.width || 64;
    const defaultHeight = sprite.defaultHeight || sprite.height || 64;
    const actualWidth = defaultWidth * scale;
    const actualHeight = defaultHeight * scale;

    const hitbox = {
      left: currentPos.x - actualWidth / 2,
      right: currentPos.x + actualWidth / 2,
      top: currentPos.y + actualHeight / 2,
      bottom: currentPos.y - actualHeight / 2,
    };

    // Stage boundaries
    const stageWidth = 480;
    const stageHeight = 360;
    const stageLeft = -stageWidth / 2;
    const stageRight = stageWidth / 2;
    const stageTop = stageHeight / 2;
    const stageBottom = -stageHeight / 2;

    let newAngle = currentPos.angle;
    let bounced = false;

    // Check each edge separately and only bounce if sprite is moving towards that edge
    const isTouchingLeft = hitbox.left <= stageLeft;
    const isTouchingRight = hitbox.right >= stageRight;
    const isTouchingTop = hitbox.top >= stageTop;
    const isTouchingBottom = hitbox.bottom <= stageBottom;

    const isMovingLeft = isMovingTowardsEdge(currentPos.angle, 'left');
    const isMovingRight = isMovingTowardsEdge(currentPos.angle, 'right');
    const isMovingTop = isMovingTowardsEdge(currentPos.angle, 'top');
    const isMovingBottom = isMovingTowardsEdge(currentPos.angle, 'bottom');

    if (isTouchingLeft && isMovingLeft) {
      newAngle = -newAngle;
      bounced = true;
      context.setExecutionLog((prev) => [...prev, `Bounced off left edge: ${Math.round(currentPos.angle)}° → ${Math.round(newAngle)}°`]);
    } else if (isTouchingRight && isMovingRight) {
      newAngle = -newAngle;
      bounced = true;
      context.setExecutionLog((prev) => [...prev, `Bounced off right edge: ${Math.round(currentPos.angle)}° → ${Math.round(newAngle)}°`]);
    } else if (isTouchingTop && isMovingTop) {
      newAngle = 180 - newAngle;
      bounced = true;
      context.setExecutionLog((prev) => [...prev, `Bounced off top edge: ${Math.round(currentPos.angle)}° → ${Math.round(newAngle)}°`]);
    } else if (isTouchingBottom && isMovingBottom) {
      newAngle = 180 - newAngle;
      bounced = true;
      context.setExecutionLog((prev) => [...prev, `Bounced off bottom edge: ${Math.round(currentPos.angle)}° → ${Math.round(newAngle)}°`]);
    }

    if (bounced) {
      newAngle = ((newAngle % 360) + 360) % 360;
      if (newAngle > 180) newAngle -= 360;

      const { logicAngle, visualAngle } = updateSpriteWithRotation(spriteId, newAngle);

      updateCachedPosition(spriteId, { angle: newAngle });

      const updatedPos = getCurrentSpritePosition(spriteId);
      context.setExecutionLog((prev) => [...prev, `Cache updated: angle ${Math.round(updatedPos.angle)}°, logic ${Math.round(logicAngle)}°, visual ${Math.round(visualAngle)}°`]);

      return true;
    }

    return false;
  };


  // Helper to get current costume id (cached first)
  const getCurrentCostumeId = (spriteId: string): string => {
    const cached = spriteCostumeCache.current.get(spriteId);
    if (cached) return cached;
    const current = context.getSpriteById(spriteId);
    const id = current?.idForStage === spriteId ? (current.currentCostumes?.id || '') : '';
    if (id) spriteCostumeCache.current.set(spriteId, id);
    return id;
  };

  // Helper to update cached costume id
  const updateCachedCostumeId = (spriteId: string, costumeId: string) => {
    if (!spriteId || !costumeId) return;
    spriteCostumeCache.current.set(spriteId, costumeId);
  };

  // Helper to get current sprite sounds (with caching)
  const getCurrentSpriteSounds = (spriteId: string) => {
    const cached = spriteSoundCache.current.get(spriteId);

    // Read current sprite (direct or ref fallback)
    const directSprite = context.getSpriteById(spriteId);
    const refSprite = context.selectedSpriteRef?.current && context.selectedSpriteRef.current.idForStage === spriteId
      ? (context.selectedSpriteRef.current as any)
      : null;
    const sprite = directSprite || refSprite;

    if (!sprite) {
      // If no live sprite, return cached if any to avoid breaking first play
      return cached || { sounds: [], currentSound: null };
    }

    const freshData = {
      sounds: Array.isArray(sprite.sounds) ? sprite.sounds : [],
      currentSound: sprite.currentSound || null,
    };

    // If cache exists and looks the same, reuse it; otherwise refresh
    if (cached) {
      const sameLength = (cached.sounds?.length || 0) === (freshData.sounds?.length || 0);
      const sameFirstUrl = (cached.sounds?.[0]?.url || '') === (freshData.sounds?.[0]?.url || '');
      const sameCurrent = (cached.currentSound?.url || '') === (freshData.currentSound?.url || '');
      if (sameLength && sameFirstUrl && sameCurrent) {
        return cached;
      }
    }

    spriteSoundCache.current.set(spriteId, freshData);
    return freshData;
  };

  // Helper to update cached sounds
  const updateCachedSounds = (spriteId: string, update: { sounds?: any[]; currentSound?: any }) => {
    const current = getCurrentSpriteSounds(spriteId);
    spriteSoundCache.current.set(spriteId, {
      ...current,
      ...update
    });
  };

  // Helper to invalidate sound cache (when sprite sounds change externally)
  const invalidateSoundCache = (spriteId: string) => {
    spriteSoundCache.current.delete(spriteId);
  };


  // Function to update sound cache when sounds change externally
  const updateSoundCache = (spriteId: string, sounds: any[], currentSound: any) => {
    updateCachedSounds(spriteId, { sounds, currentSound });
  };

  const calculateVisualAngle = useCallback(
    (logicAngle: number, rotationStyle: RotationStyle): number => {
      switch (rotationStyle) {
        case 'all around':
          return logicAngle;

        case 'left-right':
          if (logicAngle > 90 && logicAngle < 270) {
            return 180;
          } else {
            return 0;
          }

        case "don't rotate":
          return 0;

        default:
          return logicAngle;
      }
    },
    [],
  );

  const updateSpriteWithRotation = useCallback(
    (spriteId: string, newAngle: number) => {
      const sprite = context.getSpriteById(spriteId);
      const rotationStyle = sprite?.rotationStyle || 'all around';
      const visualAngle = calculateVisualAngle(newAngle, rotationStyle as RotationStyle);

      updateCachedPosition(spriteId, { angle: newAngle });
      context.updateSpriteById(spriteId, {
        angle: newAngle,
        visualAngle: visualAngle,
        isMoving: true,
      });

      return { logicAngle: newAngle, visualAngle };
    },
    [context, calculateVisualAngle],
  );

  const normalizeScratchAngle = (angle: number): number => {
    let normalized = ((angle + 180) % 360) - 180;
    if (normalized <= -180) normalized += 360;
    return normalized;
  };

  // Enhanced condition evaluator
  const evaluateCondition = useCallback(
    async (condition: any): Promise<boolean> => {
      if (!condition) return false;
      try {
        switch (condition.type) {
          case SENSING_KEY.MOUSE_DOWN:
          case SENSING_KEY.KEY_PRESS:
          case SENSING_KEY.MOUSE_X:
          case SENSING_KEY.MOUSE_Y:
          case 'sensing_loudness':
          case 'sensing_touching':
          case 'sensing_distance_to':
          case 'motion_x_position':
          case 'motion_y_position':
          case 'motion_direction':
            return Boolean(await context.evaluateExpression(condition));

          case OPERATOR_KEY.EQUALS:
          case OPERATOR_KEY.LT:
          case OPERATOR_KEY.GT:
          case OPERATOR_KEY.GTE:
          case OPERATOR_KEY.LTE: {
            const left = await context.evaluateExpression(condition.a);
            const right = await context.evaluateExpression(condition.b);

            switch (condition.type) {
              case OPERATOR_KEY.EQUALS:
                return left == right;
              case OPERATOR_KEY.LT:
                return Number(left) < Number(right);
              case OPERATOR_KEY.GT:
                return Number(left) > Number(right);
              case OPERATOR_KEY.GTE:
                return Number(left) >= Number(right);
              case OPERATOR_KEY.LTE:
                return Number(left) <= Number(right);
              default:
                return false;
            }
          }

          case OPERATOR_KEY.AND: {
            const a = await evaluateCondition(condition.a);
            const b = await evaluateCondition(condition.b);
            return a && b;
          }

          case OPERATOR_KEY.OR: {
            const a = await evaluateCondition(condition.a);
            const b = await evaluateCondition(condition.b);
            return a || b;
          }

          case OPERATOR_KEY.NOT: {
            const a = await evaluateCondition(condition.a);
            return !a;
          }

          case 'logic_boolean':
            return Boolean(condition.value);

          case 'math_number':
            return condition.value !== 0;

          case 'text':
            return condition.value !== '';

          default: {
            const result = await context.evaluateExpression(condition);
            return Boolean(result);
          }
        }
      } catch (error) {
        console.error('Error evaluating condition:', error, condition);
        return false;
      }
    },
    [context],
  );

  const executeEventCommand = useCallback(
    async (command: any): Promise<void> => {
      const ownerId = command?.__ownerId as string | undefined;
      const scriptId = command?.__scriptId as string | undefined;

      // Check stop conditions
      if (stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      try {
        switch (command.type) {
          case EVENT_KEY.WHEN_BACKDROP_SWITCHES_TO: {
            const runEvent = async () => {
              if (stopManager.shouldStop(scriptId, ownerId)) return;

              const eventScriptId = `backdrop_${ownerId || 'global'}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
              stopManager.registerScript(eventScriptId, ownerId || 'global', 'backdrop');

              try {
                for (const sub of command.subcommands || []) {
                  if (context.selectedBackdropRef.current?.idForStage === command?.backdrop) {
                    await executeCommand({ ...sub, __ownerId: ownerId, __scriptId: eventScriptId });
                  }
                  if (stopManager.shouldStop(eventScriptId, ownerId)) break;
                }
              } finally {
                stopManager.unregisterScript(eventScriptId);
              }
            };
            await runEvent();
            break;
          }
          case EVENT_KEY.WHEN_LOUDNESS_GREATER: {
            const threshold = Number(await context.evaluateExpression(command.threshold)) || 0;
            await initEventMicrophone();

            const listenerId = `loudness_${ownerId || 'global'}_${Date.now()}`;
            addLoudnessEventListener(
              listenerId,
              threshold,
              async () => {
                const eventScriptId = `loud_${ownerId || 'global'}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
                stopManager.registerScript(eventScriptId, ownerId || 'global', 'loudness');

                try {
                  for (const subCommand of command.subcommands || []) {
                    if (stopManager.shouldStop(eventScriptId, ownerId)) break;
                    await executeCommand({ ...subCommand, __ownerId: ownerId, __scriptId: eventScriptId });
                  }
                } finally {
                  stopManager.unregisterScript(eventScriptId);
                }
              },
              ownerId,
            );

            context.setExecutionLog((prev) => [...prev, `Listening for loudness > ${threshold}%`]);
            break;
          }
          case EVENT_KEY.WHEN_RECEIVE: {
            const message = await context.evaluateExpression(command.message);

            // Check for null, undefined, or empty string (including trimmed)
            if (message === null || message === undefined || message === '' || String(message).trim() === '') {
              context.setExecutionLog((prev) => [...prev, `When receive skipped: empty or invalid message`]);
              break;
            }

            const listenerId = `message_${ownerId || 'global'}_${Date.now()}`;

            addMessageEventListener(
              listenerId,
              message,
              async () => {
                const eventScriptId = `recv_${ownerId || 'global'}_${Date.now()}_${Math.random().toString(36).slice(2)}`;
                stopManager.registerScript(eventScriptId, ownerId || 'global', 'message');

                try {
                  for (const subCommand of command.subcommands || []) {
                    if (stopManager.shouldStop(eventScriptId, ownerId)) break;
                    await executeCommand({ ...subCommand, __ownerId: ownerId, __scriptId: eventScriptId });
                  }
                } finally {
                  stopManager.unregisterScript(eventScriptId);
                }
              },
              ownerId,
            );

            context.setExecutionLog((prev) => [...prev, `Listening for message: "${message}"`]);
            break;
          }
          case EVENT_KEY.WHEN_BROADCAST: {
            const message = await context.evaluateExpression(command.message);

            // Check for null, undefined, or empty string (including trimmed)
            if (message === null || message === undefined || message === '' || String(message).trim() === '') {
              context.setExecutionLog((prev) => [...prev, `Broadcast skipped: empty or invalid message`]);
              break;
            }

            broadcastEvent(message, ownerId);
            context.setExecutionLog((prev) => [...prev, `Broadcasted message: "${message}"`]);
            break;
          }
          case EVENT_KEY.WHEN_BROADCAST_AND_WAIT: {
            const message = await context.evaluateExpression(command.message);

            // Check for null, undefined, or empty string (including trimmed)
            if (message === null || message === undefined || message === '' || String(message).trim() === '') {
              context.setExecutionLog((prev) => [...prev, `Broadcast and wait skipped: empty or invalid message`]);
              break;
            }

            await broadcastEventAndWait(message, ownerId);
            context.setExecutionLog((prev) => [
              ...prev,
              `Broadcasted and waited for message: "${message}"`,
            ]);
            break;
          }
          default:
            console.warn(`Unknown event command: ${command.type}`);
            break;
        }
      } catch (error) {
        console.error('Event command failed:', error);
        context.setExecutionLog((prev) => [...prev, `Event command failed: ${error}`]);
      }

      await new Promise((res) => setTimeout(res, 60));
      if (context.selectedSpriteRef.current) {
        context.updateSpriteSelectedState(context.selectedSpriteRef, {
          isMoving: false,
        });
      }
    },
    [context],
  );

  // Motion command executor with position caching and stop checking
  const executeMotionCommand = useCallback(
    async (command: any): Promise<void> => {
      const spriteId: string | undefined = command?.__ownerId;
      const scriptId: string | undefined = command?.__scriptId;

      if (!spriteId || stopManager.shouldStop(scriptId, spriteId)) {
        return;
      }

      switch (command.type) {
        // Motion reporter blocks should not be executed as commands
        // They are only used in expressions
        case MOTION_KEY.MOVE_STEP: {
          // Use cached position to prevent race conditions
          const currentPos = getCurrentSpritePosition(spriteId);
          const scratchAngle = currentPos.angle;
          const trigAngle = 90 - scratchAngle;
          const radians = (trigAngle * Math.PI) / 180;
          const rawSteps = await context.evaluateExpression(command.steps) || 0;
          const steps = validateNumberOrSkip(rawSteps);

          // Skip operation if steps is not a valid number
          if (steps === null) {
            context.setExecutionLog((prev) => [...prev, `Move step skipped: invalid value "${rawSteps}"`]);
            break;
          }

          // Debug: Log current angle before movement
          context.setExecutionLog((prev) => [...prev, `Before move: angle ${Math.round(scratchAngle)}°`]);

          // Calculate new position based on cached values
          const unclampedX = currentPos.x + Math.cos(radians) * steps;
          const unclampedY = currentPos.y + Math.sin(radians) * steps;
          const { x: newX, y: newY } = clampToStage(unclampedX, unclampedY);

          // Update sprite position (no automatic bounce)
          context.updateSpriteById(spriteId, { x: newX, y: newY, isMoving: true });

          // Update cache with final position
          updateCachedPosition(spriteId, { x: newX, y: newY });

          // Debug: Log final angle
          const finalPos = getCurrentSpritePosition(spriteId);
          context.setExecutionLog((prev) => [...prev, `After move: angle ${Math.round(finalPos.angle)}°`]);

          context.setExecutionLog((prev) => [...prev, `Move ${steps} steps at ${scratchAngle}°`]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.TURN_LEFT: {
          const currentPos = getCurrentSpritePosition(spriteId);
          const rawTurnAngle = await context.evaluateExpression(command.angle) || 0;
          const turnAngle = validateNumberOrSkip(rawTurnAngle);

          // Skip operation if turnAngle is not a valid number
          if (turnAngle === null) {
            context.setExecutionLog((prev) => [...prev, `Turn left skipped: invalid value "${rawTurnAngle}"`]);
            break;
          }
          let newAngle = currentPos.angle - turnAngle;

          newAngle = normalizeScratchAngle(newAngle);

          // Update cache immediately
          updateCachedPosition(spriteId, { angle: newAngle });

          const { logicAngle, visualAngle } = updateSpriteWithRotation(spriteId, newAngle);

          context.setExecutionLog((prev) => [
            ...prev,
            `Turn left ${turnAngle}° (logic: ${Math.round(logicAngle)}°, visual: ${Math.round(
              visualAngle,
            )}°)`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.TURN_RIGHT: {
          const currentPos = getCurrentSpritePosition(spriteId);
          const rawTurnAngle = await context.evaluateExpression(command.angle) || 0;
          const turnAngle = validateNumberOrSkip(rawTurnAngle);

          // Skip operation if turnAngle is not a valid number
          if (turnAngle === null) {
            context.setExecutionLog((prev) => [...prev, `Turn right skipped: invalid value "${rawTurnAngle}"`]);
            break;
          }
          let newAngle = currentPos.angle + turnAngle;

          newAngle = normalizeScratchAngle(newAngle);

          // Update cache immediately
          updateCachedPosition(spriteId, { angle: newAngle });

          const { logicAngle, visualAngle } = updateSpriteWithRotation(spriteId, newAngle);

          context.setExecutionLog((prev) => [
            ...prev,
            `Turn right ${turnAngle}° (logic: ${Math.round(logicAngle)}°, visual: ${Math.round(
              visualAngle,
            )}°)`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.GOTO_XY: {
          const rawTargetX = await context.evaluateExpression(command.x) || 0;
          const rawTargetY = await context.evaluateExpression(command.y) || 0;
          const targetX = validateNumberOrSkip(rawTargetX);
          const targetY = validateNumberOrSkip(rawTargetY);

          // Skip operation if either coordinate is not a valid number
          if (targetX === null || targetY === null) {
            context.setExecutionLog((prev) => [...prev, `Go to XY skipped: invalid values x="${rawTargetX}", y="${rawTargetY}"`]);
            break;
          }
          const { x: newX, y: newY } = clampToStage(targetX, targetY);

          // Update cache immediately (no automatic bounce)
          context.updateSpriteById(spriteId, { isMoving: true, x: newX, y: newY });

          updateCachedPosition(spriteId, { x: newX, y: newY });


          const finalPos = getCurrentSpritePosition(spriteId);

          context.setExecutionLog((prev) => [...prev, `After bounce: angle ${Math.round(finalPos.angle)}°`]);

          context.setExecutionLog((prev) => [
            ...prev,
            `Go to (${newX}, ${newY})`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.GOTO_DROPDOWN: {
          const target = command.target;
          let newX = 0;
          let newY = 0;

          if (target === 'random') {
            const stageWidth = 480;
            const stageHeight = 360;
            const rx = Math.random() * stageWidth - stageWidth / 2;
            const ry = Math.random() * stageHeight - stageHeight / 2;
            const c = clampToStage(rx, ry);
            newX = c.x;
            newY = c.y;
          } else if (target === 'mouse-pointer') {
            const mousePos = context.onMoveMousePoint();
            const c = clampToStage(mousePos.x, mousePos.y);
            newX = c.x;
            newY = c.y;
          }
          context.updateSpriteById(spriteId, { isMoving: true, x: newX, y: newY });
          // Update cache immediately (no automatic bounce)
          updateCachedPosition(spriteId, { x: newX, y: newY });


          // Log final position
          const finalPos = getCurrentSpritePosition(spriteId);

          context.setExecutionLog((prev) => [...prev, `After move: angle ${Math.round(finalPos.angle)}°`]);
          context.setExecutionLog((prev) => [
            ...prev,
            `Go to ${target} (${Math.round(newX)}, ${Math.round(newY)})`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.GLIDE_TO_XY: {
          if (stopManager.shouldStop(scriptId, spriteId)) return;

          // Use cached position instead of potentially stale sprite data
          const currentPos = getCurrentSpritePosition(spriteId);
          const start = {
            x: currentPos.x,
            y: currentPos.y,
          };
          const rawEx = await context.evaluateExpression(command.x) || 0;
          const rawEy = await context.evaluateExpression(command.y) || 0;
          const ex = validateNumberOrSkip(rawEx);
          const ey = validateNumberOrSkip(rawEy);
          const rawDuration = await context.evaluateExpression(command.duration) || 0;
          const duration = validateNumberOrSkip(rawDuration);

          // Skip operation if any value is not a valid number
          if (ex === null || ey === null || duration === null) {
            context.setExecutionLog((prev) => [...prev, `Glide to XY skipped: invalid values x="${rawEx}", y="${rawEy}", duration="${rawDuration}"`]);
            break;
          }

          const end = clampToStage(ex, ey);

          // Update cache with final position
          updateCachedPosition(spriteId, { x: end.x, y: end.y });

          context.setExecutionLog((prev) => [
            ...prev,
            `Glide from (${Math.round(start.x)}, ${Math.round(start.y)}) to (${Math.round(end.x)}, ${Math.round(end.y)}) in ${duration}s`,
          ]);

          // Enhanced glide with stop checking
          await new Promise<void>((resolve) => {
            const glideWithStopCheck = (
              startPos: { x: number; y: number },
              endPos: { x: number; y: number },
              durationSec: number,
              onFinish?: () => void,
            ) => {
              const totalDuration = durationSec * 1000;
              const startTime = performance.now();

              const glideStep = (currentTime: number) => {
                if (stopManager.shouldStop(scriptId, spriteId)) {
                  if (onFinish) onFinish();
                  return;
                }

                const elapsed = currentTime - startTime;
                const t = Math.min(elapsed / totalDuration, 1);
                const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
                const easedT = easeInOut(t);

                const newX = startPos.x + (endPos.x - startPos.x) * easedT;
                const newY = startPos.y + (endPos.y - startPos.y) * easedT;
                const clamped = clampToStage(newX, newY);

                if (!stopManager.shouldStop(scriptId, spriteId)) {
                  context.updateSpriteById(spriteId, {
                    x: clamped.x,
                    y: clamped.y,
                    isMoving: true,
                  });
                }

                if (t < 1 && !stopManager.shouldStop(scriptId, spriteId)) {
                  requestAnimationFrame(glideStep);
                } else {
                  const finalClamped = clampToStage(endPos.x, endPos.y);
                  if (!stopManager.shouldStop(scriptId, spriteId)) {
                    context.updateSpriteById(spriteId, {
                      x: finalClamped.x,
                      y: finalClamped.y,
                      isMoving: false,
                    });
                  }
                  if (onFinish) onFinish();
                }
              };

              requestAnimationFrame(glideStep);
            };

            glideWithStopCheck(start, end, duration, resolve);
          });
          break;
        }

        case MOTION_KEY.GLIDE_TO_DROPDOWN: {
          const target = command.target;
          const rawDuration = await context.evaluateExpression(command.duration) || 0;
          const duration = validateNumberOrSkip(rawDuration);

          // Skip operation if duration is not a valid number
          if (duration === null) {
            context.setExecutionLog((prev) => [...prev, `Glide to dropdown skipped: invalid duration "${rawDuration}"`]);
            break;
          }
          let endX = 0;
          let endY = 0;

          if (target === 'random') {
            const stageWidth = 480;
            const stageHeight = 360;
            const rx = Math.random() * stageWidth - stageWidth / 2;
            const ry = Math.random() * stageHeight - stageHeight / 2;
            const c = clampToStage(rx, ry);
            endX = c.x;
            endY = c.y;
          } else if (target === 'mouse-pointer') {
            const mousePos = context.onMoveMousePoint();
            const c = clampToStage(mousePos.x, mousePos.y);
            endX = c.x;
            endY = c.y;
          }

          // Use cached position instead of potentially stale sprite data
          const currentPos = getCurrentSpritePosition(spriteId);
          const start = {
            x: currentPos.x,
            y: currentPos.y,
          };
          const end = { x: endX, y: endY };

          // Update cache with final position
          updateCachedPosition(spriteId, { x: endX, y: endY });

          context.setExecutionLog((prev) => [
            ...prev,
            `Glide from (${Math.round(start.x)}, ${Math.round(start.y)}) to ${target} (${Math.round(endX)}, ${Math.round(endY)}) in ${duration}s`,
          ]);

          await new Promise<void>((resolve) => {
            const glideWithStopCheck = (
              startPos: { x: number; y: number },
              endPos: { x: number; y: number },
              durationSec: number,
              onFinish?: () => void,
            ) => {
              const totalDuration = durationSec * 1000;
              const startTime = performance.now();

              const glideStep = (currentTime: number) => {
                if (stopManager.shouldStop(scriptId, spriteId)) {
                  if (onFinish) onFinish();
                  return;
                }

                const elapsed = currentTime - startTime;
                const t = Math.min(elapsed / totalDuration, 1);
                const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);
                const easedT = easeInOut(t);

                const newX = startPos.x + (endPos.x - startPos.x) * easedT;
                const newY = startPos.y + (endPos.y - startPos.y) * easedT;
                const clamped = clampToStage(newX, newY);

                if (!stopManager.shouldStop(scriptId, spriteId)) {
                  context.updateSpriteById(spriteId, {
                    x: clamped.x,
                    y: clamped.y,
                    isMoving: true,
                  });
                }

                if (t < 1 && !stopManager.shouldStop(scriptId, spriteId)) {
                  requestAnimationFrame(glideStep);
                } else {
                  const finalClamped = clampToStage(endPos.x, endPos.y);
                  if (!stopManager.shouldStop(scriptId, spriteId)) {
                    context.updateSpriteById(spriteId, {
                      x: finalClamped.x,
                      y: finalClamped.y,
                      isMoving: false,
                    });
                  }
                  if (onFinish) onFinish();
                }
              };

              requestAnimationFrame(glideStep);
            };

            glideWithStopCheck(start, end, duration, resolve);
          });
          break;
        }

        case MOTION_KEY.POINT_IN_DIRECTION: {
          const rawAngle = await context.evaluateExpression(command.direction) || 0;
          const angle = validateNumberOrSkip(rawAngle);

          // Skip operation if angle is not a valid number
          if (angle === null) {
            context.setExecutionLog((prev) => [...prev, `Point in direction skipped: invalid angle "${rawAngle}"`]);
            break;
          }

          let newAngle = angle;

          newAngle = normalizeScratchAngle(newAngle);

          // Update cache immediately
          updateCachedPosition(spriteId, { angle: newAngle });

          const { logicAngle, visualAngle } = updateSpriteWithRotation(spriteId, newAngle);

          context.setExecutionLog((prev) => [
            ...prev,
            `Point in direction ${Math.round(logicAngle)}° (visual: ${Math.round(visualAngle)}°)`,
          ]);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.POINT_TO_WARDS: {
          const target = command.target;
          const currentPos = getCurrentSpritePosition(spriteId);
          let newAngle = currentPos.angle;

          if (target === 'mouse pointer') {
            const mousePos = context.onMoveMousePoint();
            const spriteX = currentPos.x;
            const spriteY = currentPos.y;

            const deltaX = mousePos.x - spriteX;
            const deltaY = mousePos.y - spriteY;

            const trigAngle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
            newAngle = 90 - trigAngle;

            newAngle = normalizeScratchAngle(newAngle);
          }

          // Update cache immediately
          updateCachedPosition(spriteId, { angle: newAngle });

          const { logicAngle, visualAngle } = updateSpriteWithRotation(spriteId, newAngle);

          context.setExecutionLog((prev) => [
            ...prev,
            `Point towards ${target} (logic: ${Math.round(logicAngle)}°, visual: ${Math.round(
              visualAngle,
            )}°)`,
          ]);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.CHANGE_X_BY: {
          // Treat the provided value as "steps" along current direction
          const currentPos = getCurrentSpritePosition(spriteId);
          const rawSteps = await context.evaluateExpression(command.value) || 0;
          const steps = validateNumberOrSkip(rawSteps);

          // Skip operation if steps is not a valid number
          if (steps === null) {
            context.setExecutionLog((prev) => [...prev, `Change X by skipped: invalid value "${rawSteps}"`]);
            break;
          }
          const trigAngle = 90 - currentPos.angle;
          const radians = (trigAngle * Math.PI) / 180;

          const unclampedX = currentPos.x + Math.cos(radians) * steps;
          const unclampedY = currentPos.y + Math.sin(radians) * steps;
          const { x: newX, y: newY } = clampToStage(unclampedX, unclampedY);
          context.updateSpriteById(spriteId, { x: newX, y: newY, isMoving: true });
          updateCachedPosition(spriteId, { x: newX, y: newY });

          context.setExecutionLog((prev) => [
            ...prev,
            `Move ${steps} steps (from change x by) at ${Math.round(currentPos.angle)}°`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.SET_X: {
          // Convert absolute target x into a delta, then move that many steps along direction
          const rawTargetX = await context.evaluateExpression(command.value) || 0;
          const targetX = validateNumberOrSkip(rawTargetX);

          // Skip operation if targetX is not a valid number
          if (targetX === null) {
            context.setExecutionLog((prev) => [...prev, `Set X skipped: invalid value "${rawTargetX}"`]);
            break;
          }
          const currentPos = getCurrentSpritePosition(spriteId);
          const steps = (targetX - currentPos.x);
          const trigAngle = 90 - currentPos.angle;
          const radians = (trigAngle * Math.PI) / 180;

          const unclampedX = currentPos.x + Math.cos(radians) * steps;
          const unclampedY = currentPos.y + Math.sin(radians) * steps;
          const { x: newX, y: newY } = clampToStage(unclampedX, unclampedY);
          context.updateSpriteById(spriteId, { x: newX, y: newY, isMoving: true });
          updateCachedPosition(spriteId, { x: newX, y: newY });


          context.setExecutionLog((prev) => [...prev, `Move ${Math.round(steps)} steps (from set x to ${Math.round(targetX)}) at ${Math.round(currentPos.angle)}°`]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.CHANGE_Y_BY: {
          // Treat the provided value as "steps" along current direction
          const currentPos = getCurrentSpritePosition(spriteId);
          const rawSteps = await context.evaluateExpression(command.value) || 0;
          const steps = validateNumberOrSkip(rawSteps);

          // Skip operation if steps is not a valid number
          if (steps === null) {
            context.setExecutionLog((prev) => [...prev, `Change Y by skipped: invalid value "${rawSteps}"`]);
            break;
          }
          const trigAngle = 90 - currentPos.angle;
          const radians = (trigAngle * Math.PI) / 180;

          const unclampedX = currentPos.x + Math.cos(radians) * steps;
          const unclampedY = currentPos.y + Math.sin(radians) * steps;
          const { x: newX, y: newY } = clampToStage(unclampedX, unclampedY);
          context.updateSpriteById(spriteId, { x: newX, y: newY, isMoving: true });
          updateCachedPosition(spriteId, { x: newX, y: newY });


          context.setExecutionLog((prev) => [
            ...prev,
            `Move ${steps} steps (from change y by) at ${Math.round(currentPos.angle)}°`,
          ]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.SET_Y: {
          // Convert absolute target y into a delta, then move that many steps along direction
          const rawTargetY = await context.evaluateExpression(command.value) || 0;
          const targetY = validateNumberOrSkip(rawTargetY);

          // Skip operation if targetY is not a valid number
          if (targetY === null) {
            context.setExecutionLog((prev) => [...prev, `Set Y skipped: invalid value "${rawTargetY}"`]);
            break;
          }
          const currentPos = getCurrentSpritePosition(spriteId);
          const steps = (targetY - currentPos.y);
          const trigAngle = 90 - currentPos.angle;
          const radians = (trigAngle * Math.PI) / 180;

          const unclampedX = currentPos.x + Math.cos(radians) * steps;
          const unclampedY = currentPos.y + Math.sin(radians) * steps;
          const { x: newX, y: newY } = clampToStage(unclampedX, unclampedY);
          context.updateSpriteById(spriteId, { x: newX, y: newY, isMoving: true });
          updateCachedPosition(spriteId, { x: newX, y: newY });

          context.setExecutionLog((prev) => [...prev, `Move ${Math.round(steps)} steps (from set y to ${Math.round(targetY)}) at ${Math.round(currentPos.angle)}°`]);

          await new Promise((res) => setTimeout(res, 80));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.SET_ROTATION_STYLE: {
          const style = command.style || 'all around';

          context.updateSpriteById(spriteId, { rotationStyle: style as RotationStyle, isMoving: true } as any);

          const currentPos = getCurrentSpritePosition(spriteId);
          const currentAngle = currentPos.angle;
          const visualAngle = calculateVisualAngle(currentAngle, style as RotationStyle);

          context.updateSpriteById(spriteId, { rotationStyle: style as RotationStyle, visualAngle: visualAngle, isMoving: true } as any);

          context.setExecutionLog((prev) => [
            ...prev,
            `Set rotation style to "${style}" (visual angle: ${Math.round(visualAngle)}°)`,
          ]);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, spriteId)) {
            context.updateSpriteById(spriteId, { isMoving: false });
          }
          break;
        }

        case MOTION_KEY.IF_ON_EDGE_BOUNCE: {
          const bounced = checkAndApplyBounce(spriteId);
          console.log(spriteId, bounced);
          if (!bounced) {
            context.setExecutionLog((prev) => [...prev, 'Not touching edge - no bounce needed']);
          }

          await new Promise((res) => setTimeout(res, 20));
          break;
        }

        default:
          console.warn(`Unknown motion command: ${command.type}`);
          break;
      }
    },
    [context, calculateVisualAngle, updateSpriteWithRotation],
  );

  const executeLooksCommand = useCallback(
    async (command: any): Promise<void> => {
      console.log('command', command);
      const ownerId: string | undefined = command?.__ownerId;
      const scriptId: string | undefined = command?.__scriptId;

      if (!ownerId || stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      switch (command.type) {
        case LOOKS_KEY.SAY: {
          const prevTimer = messageTimersRef.current.get(ownerId);
          if (prevTimer) {
            clearTimeout(prevTimer);
            messageTimersRef.current.delete(ownerId);
          }

          const message = await context.evaluateExpression(command.message);

          // Check for null, undefined, or empty string (including trimmed)
          if (message === null || message === undefined || message === '' || String(message).trim() === '') {
            context.setExecutionLog((prev) => [...prev, `Say skipped: empty or invalid message`]);
            break;
          }

          context.updateSpriteById(ownerId, { isMoving: true, message: message, messageType: 'say' } as any);
          context.setExecutionLog((prev) => [...prev, `Say: "${message}"`]);
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.SAY_FOR_SECONDS: {
          const prevTimer = messageTimersRef.current.get(ownerId);
          if (prevTimer) {
            clearTimeout(prevTimer);
            messageTimersRef.current.delete(ownerId);
          }

          const message = await context.evaluateExpression(command.message);
          const duration = await context.evaluateExpression(command.duration) || 0;
          if (duration === null || duration === undefined || duration === 0) break;
          if (message === null || message === undefined || message === '' || String(message).trim() === '') {
            context.setExecutionLog((prev) => [...prev, `Say for seconds skipped: empty or invalid message`]);
            break;
          }


          context.updateSpriteById(ownerId, { isMoving: true, message: message, messageType: 'say' } as any);
          context.setExecutionLog((prev) => [...prev, `Say: "${message}"`]);

          const ms = duration * 1000;
          await new Promise<void>((res) => {
            const timerId = window.setTimeout(() => {
              if (messageTimersRef.current.get(ownerId) !== timerId) return;
              messageTimersRef.current.delete(ownerId);
              if (!stopManager.shouldStop(scriptId, ownerId)) {
                context.updateSpriteById(ownerId, { isMoving: false, message: '', messageType: null } as any);
              }
              res();
            }, ms);
            messageTimersRef.current.set(ownerId, timerId);
          });
          break;
        }

        case LOOKS_KEY.THINK: {
          const prevTimer = messageTimersRef.current.get(ownerId);
          if (prevTimer) {
            clearTimeout(prevTimer);
            messageTimersRef.current.delete(ownerId);
          }

          const message = await context.evaluateExpression(command.message);

          // Check for null, undefined, or empty string (including trimmed)
          if (message === null || message === undefined || message === '' || String(message).trim() === '') {
            context.setExecutionLog((prev) => [...prev, `Think skipped: empty or invalid message`]);
            break;
          }

          context.updateSpriteById(ownerId, { isMoving: true, message: message, messageType: 'think' } as any);
          context.setExecutionLog((prev) => [...prev, `Think: "${message}"`]);
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.THINK_FOR_SECONDS: {
          const prevTimer = messageTimersRef.current.get(ownerId);
          if (prevTimer) {
            clearTimeout(prevTimer);
            messageTimersRef.current.delete(ownerId);
          }

          const message = await context.evaluateExpression(command.message);
          const duration = await context.evaluateExpression(command.duration) || 0;
          if (duration === null || duration === undefined || duration === 0) break;
          // Check for null, undefined, or empty string (including trimmed)
          if (message === null || message === undefined || message === '' || String(message).trim() === '') {
            context.setExecutionLog((prev) => [...prev, `Think for seconds skipped: empty or invalid message`]);
            break;
          }

          context.updateSpriteById(ownerId, { isMoving: true, message: message, messageType: 'think' } as any);
          context.setExecutionLog((prev) => [...prev, `Think: "${message}"`]);

          const ms = duration * 1000;
          await new Promise<void>((res) => {
            const timerId = window.setTimeout(() => {
              if (messageTimersRef.current.get(ownerId) !== timerId) return;
              messageTimersRef.current.delete(ownerId);
              if (!stopManager.shouldStop(scriptId, ownerId)) {
                context.updateSpriteById(ownerId, { isMoving: false, message: '', messageType: null } as any);
              }
              res();
            }, ms);
            messageTimersRef.current.set(ownerId, timerId);
          });
          break;
        }

        // Looks reporter blocks should not be executed as commands
        // They are only used in expressions

        case LOOKS_KEY.SHOW: {
          context.updateSpriteById(ownerId, { isMoving: true, visible: true });
          context.setExecutionLog((prev) => [...prev, 'Show sprite']);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.HIDE: {
          context.updateSpriteById(ownerId, { isMoving: true, visible: false });
          context.setExecutionLog((prev) => [...prev, 'Hide sprite']);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.SWITCH_COSTUME_TO: {
          const targetCostume = command.costume;
          const sprite = context.getSpriteById(ownerId);
          if (targetCostume && sprite?.costumes) {
            const costume = sprite.costumes.find(
              (c) => c.name === targetCostume || c.id === targetCostume,
            );

            if (costume) {
              context.updateSpriteById(ownerId, { isMoving: true, currentCostumes: costume } as any);
              updateCachedCostumeId(ownerId, costume.id);
              context.setExecutionLog((prev) => [...prev, `Switch to costume: ${costume.name}`]);
            } else {
              context.setExecutionLog((prev) => [...prev, `Costume not found: ${targetCostume}`]);
            }
          }

          await new Promise((res) => setTimeout(res, 100));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.NEXT_COSTUME: {
          const sprite = context.getSpriteById(ownerId);
          if (sprite?.costumes && sprite.costumes.length > 0) {
            const costumes = sprite.costumes;
            const spriteId = ownerId;
            const cachedCurrentId = getCurrentCostumeId(spriteId);
            const currentCostume = sprite.currentCostumes as any;

            let currentCostumeIndex = cachedCurrentId
              ? costumes.findIndex((c) => c.id === cachedCurrentId)
              : -1;
            if (currentCostumeIndex === -1) {
              currentCostumeIndex = costumes.findIndex((c) => c.id === currentCostume.id);
            }
            if (currentCostumeIndex === -1) {
              currentCostumeIndex = costumes.findIndex(
                (c) => c.name === currentCostume.name
              );
            }
            if (currentCostumeIndex === -1) {
              currentCostumeIndex = 0;
            }

            const nextIndex = (currentCostumeIndex + 1) % costumes.length;
            const nextCostume = costumes[nextIndex];

            context.updateSpriteById(ownerId, { isMoving: true, currentCostumes: nextCostume } as any);
            updateCachedCostumeId(spriteId, nextCostume.id);

            context.setExecutionLog((prev) => [
              ...prev,
              `Next costume: ${nextCostume.name} (${currentCostumeIndex} -> ${nextIndex})`
            ]);
          } else {
            context.setExecutionLog((prev) => [...prev, 'No costumes available to switch']);
          }

          await new Promise((res) => setTimeout(res, 100));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.SWITCH_BACK_DROP_TO: {
          const existingTimer = backdropTimersRef.current.get('backdrop_change');
          if (existingTimer) {
            clearTimeout(existingTimer);
            backdropTimersRef.current.delete('backdrop_change');
          }

          const targetBackdrop = command.backdrop;
          if (targetBackdrop === 'next') {
            if (context.backdropsRef.current && context.backdropsRef.current.length > 0) {
              const currentBackdropIndex = context.backdropsRef.current.findIndex(
                (b) => b.idForStage === context.selectedBackdropRef.current?.idForStage,
              );
              const nextIndex = (currentBackdropIndex + 1) % context.backdropsRef.current.length;
              const nextBackdrop = context.backdropsRef.current[nextIndex];

              context.updateBackdropSelectedState(nextBackdrop);
              try { const { triggerBackdropChangedEvent } = await import('@/utils/eventManager'); triggerBackdropChangedEvent(nextBackdrop.idForStage as any); } catch { }
              context.setExecutionLog((prev) => [
                ...prev,
                `Switch to next backdrop: ${nextBackdrop.name}`,
              ]);
            }
          } else if (targetBackdrop === 'previous') {
            if (context.backdropsRef.current && context.backdropsRef.current.length > 0) {
              const currentBackdropIndex = context.backdropsRef.current.findIndex(
                (b) => b.idForStage === context.selectedBackdropRef.current?.idForStage,
              );
              const prevIndex =
                currentBackdropIndex === 0
                  ? context.backdropsRef.current.length - 1
                  : currentBackdropIndex - 1;
              const prevBackdrop = context.backdropsRef.current[prevIndex];

              context.updateBackdropSelectedState(prevBackdrop);
              try { const { triggerBackdropChangedEvent } = await import('@/utils/eventManager'); triggerBackdropChangedEvent(prevBackdrop.idForStage as any); } catch { }
              context.setExecutionLog((prev) => [
                ...prev,
                `Switch to previous backdrop: ${prevBackdrop.name}`,
              ]);
            }
          } else if (targetBackdrop === 'random') {
            if (context.backdropsRef.current && context.backdropsRef.current.length > 0) {
              const randomIndex = Math.floor(Math.random() * context.backdropsRef.current.length);
              const randomBackdrop = context.backdropsRef.current[randomIndex];

              context.updateBackdropSelectedState(randomBackdrop);
              try { const { triggerBackdropChangedEvent } = await import('@/utils/eventManager'); triggerBackdropChangedEvent(randomBackdrop.idForStage as any); } catch { }
              context.setExecutionLog((prev) => [
                ...prev,
                `Switch to random backdrop: ${randomBackdrop.name}`,
              ]);
            }
          } else {
            if (context.backdropsRef.current) {
              const backdrop = context.backdropsRef.current.find(
                (b) => b.name === targetBackdrop || b.idForStage === targetBackdrop,
              );

              if (backdrop) {
                context.updateBackdropSelectedState(backdrop);
                try { const { triggerBackdropChangedEvent } = await import('@/utils/eventManager'); triggerBackdropChangedEvent(backdrop.idForStage as any); } catch { }
                context.setExecutionLog((prev) => [
                  ...prev,
                  `Switch to backdrop: ${backdrop.name}`,
                ]);
              } else {
                context.setExecutionLog((prev) => [
                  ...prev,
                  `Backdrop not found: ${targetBackdrop}`,
                ]);
              }
            }
          }

          const timerId = window.setTimeout(() => {
            backdropTimersRef.current.delete('backdrop_change');
            if (!stopManager.shouldStop(scriptId, ownerId)) {
              context.updateSpriteById(ownerId, { isMoving: false });
            }
          }, 100);
          backdropTimersRef.current.set('backdrop_change', timerId);
          break;
        }

        case LOOKS_KEY.NEXT_BACKDROP: {
          const existingTimer = backdropTimersRef.current.get('backdrop_change');
          if (existingTimer) {
            clearTimeout(existingTimer);
            backdropTimersRef.current.delete('backdrop_change');
          }

          if (context.backdropsRef.current && context.backdropsRef.current.length > 0) {
            const currentBackdropIndex = context.backdropsRef.current.findIndex(
              (b) => b.idForStage === context.selectedBackdropRef.current?.idForStage,
            );
            const nextIndex = (currentBackdropIndex + 1) % context.backdropsRef.current.length;
            const nextBackdrop = context.backdropsRef.current[nextIndex];

            context.updateBackdropSelectedState(nextBackdrop);
            try { const { triggerBackdropChangedEvent } = await import('@/utils/eventManager'); triggerBackdropChangedEvent(nextBackdrop.idForStage as any); } catch { }
            context.setExecutionLog((prev) => [...prev, `Next backdrop: ${nextBackdrop.name}`]);
          }

          const timerId = window.setTimeout(() => {
            backdropTimersRef.current.delete('backdrop_change');
            if (!stopManager.shouldStop(scriptId, ownerId)) {
              context.updateSpriteById(ownerId, { isMoving: false });
            }
          }, 100);
          backdropTimersRef.current.set('backdrop_change', timerId);
          break;
        }

        case LOOKS_KEY.CHANGE_SIZE_BY: {
          const currentPos = getCurrentSpritePosition(ownerId);
          const changeAmount = await context.evaluateExpression(command.value);

          // Check for null, undefined, or invalid number
          if (changeAmount === null || changeAmount === undefined || changeAmount === '' || isNaN(Number(changeAmount))) {
            context.setExecutionLog((prev) => [...prev, `Change size by skipped: invalid number value`]);
            break;
          }

          const validChangeAmount = Number(changeAmount);
          const newSize = Math.max(1, currentPos.size + validChangeAmount);

          updateCachedPosition(ownerId, { size: newSize });
          context.updateSpriteById(ownerId, { isMoving: true, size: newSize });
          context.setExecutionLog((prev) => [
            ...prev,
            `Change size by ${validChangeAmount} to ${newSize}%`,
          ]);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        case LOOKS_KEY.SET_SIZE_TO: {
          const sizeValue = await context.evaluateExpression(command.value);

          // Check for null, undefined, or invalid number
          if (sizeValue === null || sizeValue === undefined || sizeValue === '' || isNaN(Number(sizeValue))) {
            context.setExecutionLog((prev) => [...prev, `Set size to skipped: invalid number value`]);
            break;
          }

          const newSize = Math.max(1, Number(sizeValue));

          updateCachedPosition(ownerId, { size: newSize });
          context.updateSpriteById(ownerId, { isMoving: true, size: newSize });
          context.setExecutionLog((prev) => [...prev, `Set size to ${newSize}%`]);

          await new Promise((res) => setTimeout(res, 60));
          if (!stopManager.shouldStop(scriptId, ownerId)) {
            context.updateSpriteById(ownerId, { isMoving: false });
          }
          break;
        }

        default:
          console.warn(`Unknown looks command: ${command.type}`);
          break;
      }
    },
    [context],
  );

  // Sensing commands (ask/answer) with stop checking
  const executeSensingCommand = useCallback(
    async (command: any): Promise<void> => {
      const ownerId: string | undefined = command?.__ownerId;
      const scriptId: string | undefined = command?.__scriptId;

      if (!ownerId || stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      switch (command.type) {
        // Sensing reporter blocks should not be executed as commands
        // They are only used in expressions
        case SENSING_KEY.RESET_TIMER: {
          resetTimer();
          context.setExecutionLog((prev) => [...prev, 'timer reset']);
          break;
        }
        case SENSING_KEY.ASK_AND_WAIT: {
          try {
            const q = await context.evaluateExpression(command.question);

            // Check for null, undefined, or empty string (including trimmed)
            if (q === null || q === undefined || q === '' || String(q).trim() === '') {
              context.setExecutionLog((prev) => [...prev, `Ask and wait skipped: empty or invalid question`]);
              break;
            }

            const questionText = String(q);

            context.updateSpriteById(ownerId, { isAsking: true, askQuestion: questionText, message: questionText, messageType: 'think' } as any);

            const root: any = window as any;
            root.__askWaitResolvers = root.__askWaitResolvers || {};

            await new Promise<void>((res) => {
              root.__askWaitResolvers[ownerId] = (answer: string) => {
                try {
                  if (!stopManager.shouldStop(scriptId, ownerId)) {
                    context.updateSpriteById(ownerId, {
                      isAsking: false,
                      askQuestion: '',
                      answer: String(answer ?? ''),
                      message: '',
                      messageType: null
                    } as any);
                    context.setExecutionLog((prev) => [
                      ...prev,
                      `Ask: "${questionText}" -> "${String(answer ?? '')}"`,
                    ]);
                  }
                } finally {
                  delete root.__askWaitResolvers[ownerId];
                }
                res();
              };
            });
          } catch (e) {
            console.error('ask-and-wait failed', e);
          }
          break;
        }
        default:
          break;
      }
    },
    [context],
  );

  const executeSoundCommand = useCallback(
    async (command: any): Promise<void> => {
      const ownerId: string | undefined = command?.__ownerId;
      const scriptId: string | undefined = command?.__scriptId;

      if (!ownerId || stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      try {
        switch (command.type) {
          // Sound reporter blocks should not be executed as commands
          // They are only used in expressions
          case SOUND_KEY.PLAY: {
            const soundKey = command.soundId || command.sound;
            const { sounds, currentSound } = getCurrentSpriteSounds(ownerId);

            if (!sounds || sounds.length === 0) {
              context.setExecutionLog((prev) => [...prev, `No sounds available for sprite`]);
              break;
            }

            const found = Array.isArray(sounds)
              ? (sounds.find((item: any) => item.id === soundKey)
                || sounds.find((item: any) => item.name === soundKey)
                || sounds.find((item: any) => item.url === soundKey))
              : null;
            const { name, url } = found || {
              name: currentSound?.name ?? '',
              url: currentSound?.url ?? '',
            };

            if (!name || !url) {
              context.setExecutionLog((prev) => [...prev, `No sound selected/available`]);
              break;
            }

            try {
              await playSound(name, url);
            } catch { }
            context.setExecutionLog((prev) => [...prev, `Playing sound: ${name}`]);
            break;
          }

          case SOUND_KEY.PLAY_UNTIL_DONE: {
            const soundKey = command.soundId || command.sound;
            const { sounds, currentSound } = getCurrentSpriteSounds(ownerId);

            if (!sounds || sounds.length === 0) {
              context.setExecutionLog((prev) => [...prev, `No sounds available for sprite`]);
              break;
            }

            const found = Array.isArray(sounds)
              ? (sounds.find((item: any) => item.id === soundKey)
                || sounds.find((item: any) => item.name === soundKey)
                || sounds.find((item: any) => item.url === soundKey))
              : null;
            const { name, url } = found || {
              name: currentSound?.name ?? '',
              url: currentSound?.url ?? '',
            };

            if (!name || !url) {
              context.setExecutionLog((prev) => [...prev, `No sound selected/available`]);
              break;
            }

            context.setExecutionLog((prev) => [...prev, `Playing sound until done: ${name}`]);
            await playSoundUntilDone(name, url);
            break;
          }

          case SOUND_KEY.STOP_ALL_SOUNDS: {
            stopAllSounds();
            context.setExecutionLog((prev) => [...prev, 'Stopped all sounds']);
            break;
          }

          case SOUND_KEY.CHANGE_VOLUME_BY: {
            const volumeValue = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (volumeValue === null || volumeValue === undefined || volumeValue === '' || isNaN(Number(volumeValue))) {
              context.setExecutionLog((prev) => [...prev, `Change volume by skipped: invalid number value`]);
              break;
            }

            const changeAmount = Number(volumeValue);
            const newVolume = changeVolumeBy(changeAmount);

            context.updateSpriteById(ownerId, { volume: newVolume } as any);
            context.setExecutionLog((prev) => [
              ...prev,
              `Changed volume by ${changeAmount} to ${newVolume}%`,
            ]);
            break;
          }

          case SOUND_KEY.SET_VOLUME_TO: {
            const volumeEval = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (volumeEval === null || volumeEval === undefined || volumeEval === '' || isNaN(Number(volumeEval))) {
              context.setExecutionLog((prev) => [...prev, `Set volume to skipped: invalid number value`]);
              break;
            }

            const newVolume = Math.max(0, Math.min(100, Number(volumeEval)));
            setVolumeTo(newVolume);

            context.updateSpriteById(ownerId, { volume: newVolume } as any);
            context.setExecutionLog((prev) => [...prev, `Set volume to ${newVolume}%`]);
            break;
          }

          case SOUND_KEY.CHANGE_PITCH_BY: {
            const pitchValue = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (pitchValue === null || pitchValue === undefined || pitchValue === '' || isNaN(Number(pitchValue))) {
              context.setExecutionLog((prev) => [...prev, `Change pitch by skipped: invalid number value`]);
              break;
            }

            const changeAmount = Number(pitchValue);
            const newPitch = changePitchBy(changeAmount);

            context.updateSpriteById(ownerId, { pitch: newPitch } as any);
            context.setExecutionLog((prev) => [
              ...prev,
              `Changed pitch by ${changeAmount} to ${newPitch} semitones`,
            ]);
            break;
          }

          case SOUND_KEY.SET_PITCH_TO: {
            const pitchEval = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (pitchEval === null || pitchEval === undefined || pitchEval === '' || isNaN(Number(pitchEval))) {
              context.setExecutionLog((prev) => [...prev, `Set pitch to skipped: invalid number value`]);
              break;
            }

            const newPitch = Math.max(-24, Math.min(24, Number(pitchEval)));
            setPitchTo(newPitch);

            context.updateSpriteById(ownerId, { pitch: newPitch } as any);
            context.setExecutionLog((prev) => [...prev, `Set pitch to ${newPitch} semitones`]);
            break;
          }

          case SOUND_KEY.CHANGE_PAN_BY: {
            const panValue = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (panValue === null || panValue === undefined || panValue === '' || isNaN(Number(panValue))) {
              context.setExecutionLog((prev) => [...prev, `Change pan by skipped: invalid number value`]);
              break;
            }

            const changeAmount = Number(panValue);
            const newPan = changePanBy(changeAmount);

            context.updateSpriteById(ownerId, { pan: newPan } as any);

            const direction = newPan < 0 ? 'left' : newPan > 0 ? 'right' : 'center';
            context.setExecutionLog((prev) => [
              ...prev,
              `Changed pan by ${changeAmount} to ${newPan} (${direction})`,
            ]);
            break;
          }

          case SOUND_KEY.SET_PAN_TO: {
            const panEval = await context.evaluateExpression((command as any).valueInput ?? command.value);

            // Check for null, undefined, or invalid number
            if (panEval === null || panEval === undefined || panEval === '' || isNaN(Number(panEval))) {
              context.setExecutionLog((prev) => [...prev, `Set pan to skipped: invalid number value`]);
              break;
            }

            const newPan = Math.max(-100, Math.min(100, Number(panEval)));
            setPanTo(newPan);

            context.updateSpriteById(ownerId, { pan: newPan } as any);

            const direction = newPan < 0 ? 'left' : newPan > 0 ? 'right' : 'center';
            context.setExecutionLog((prev) => [...prev, `Set pan to ${newPan} (${direction})`]);
            break;
          }

          default:
            console.warn(`Unknown sound command: ${command.type}`);
            break;
        }
      } catch (error) {
        console.error('Sound command failed:', error);
        context.setExecutionLog((prev) => [...prev, `Sound command failed: ${error}`]);
      }

      await new Promise((res) => setTimeout(res, 60));
      if (!stopManager.shouldStop(scriptId, ownerId)) {
        context.updateSpriteById(ownerId, { isMoving: false });
      }
    },
    [context],
  );

  // Control command executor with enhanced stop logic
  const executeControlCommand = useCallback(
    async (command: any, _resolve: () => void, executeCommand: (cmd: any) => Promise<void>): Promise<void> => {
      const scriptId: string | undefined = command?.__scriptId;
      const ownerId: string | undefined = command?.__ownerId;

      // Check stop before executing control command
      if (stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      switch (command.type) {
        case CONTROL_KEY.WAIT: {
          const durationValue = await context.evaluateExpression(command.duration);

          // Check for null, undefined, or invalid number
          if (durationValue === null || durationValue === undefined || durationValue === '' || isNaN(Number(durationValue))) {
            context.setExecutionLog((prev) => [...prev, `Wait skipped: invalid number value`]);
            break;
          }

          const duration = Number(durationValue);
          context.setExecutionLog((prev) => [...prev, `Wait ${duration} seconds`]);

          // Wait with stop checking
          const waitTime = duration * 1000;
          const startTime = Date.now();

          while ((Date.now() - startTime) < waitTime) {
            if (stopManager.shouldStop(scriptId, ownerId)) {
              break;
            }
            await new Promise((res) => setTimeout(res, 50)); // Check every 50ms
          }

          if (!stopManager.shouldStop(scriptId, ownerId) && context.selectedSpriteRef.current) {
            context.updateSpriteSelectedState(context.selectedSpriteRef, {
              isMoving: false,
            });
          }
          break;
        }

        case CONTROL_KEY.REPEAT: {
          let repeatCount = 1;
          if (command.count) {
            const countValue = await context.evaluateExpression(command.count);

            // Check for null, undefined, or invalid number
            if (countValue === null || countValue === undefined || countValue === '' || isNaN(Number(countValue))) {
              context.setExecutionLog((prev) => [...prev, `Repeat skipped: invalid number value`]);
              break;
            }

            repeatCount = Number(countValue);
          }
          context.setExecutionLog((prev) => [...prev, `Repeat ${repeatCount} times`]);

          for (let i = 0; i < repeatCount; i++) {
            if (stopManager.shouldStop(scriptId, ownerId)) break;

            for (const sub of command.subcommands || []) {
              await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
              if (stopManager.shouldStop(scriptId, ownerId)) break;
            }

            // Small delay between iterations with stop check
            await new Promise((res) => setTimeout(res, 50));
          }
          break;
        }

        case CONTROL_KEY.FOREVER: {
          context.setExecutionLog((prev) => [...prev, 'Forever loop started']);

          while (!stopManager.shouldStop(scriptId, ownerId)) {
            for (const sub of command.subcommands || []) {
              console.log('FOREVER', sub);
              await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
              if (stopManager.shouldStop(scriptId, ownerId)) break;
            }
            await new Promise((res) => setTimeout(res, 50));
          }
          break;
        }

        case CONTROL_KEY.IF: {
          try {
            const conditionResult = await evaluateCondition(command.condition);
            if (conditionResult && !stopManager.shouldStop(scriptId, ownerId)) {
              context.setExecutionLog((prev) => [
                ...prev,
                'If condition is true - executing body',
              ]);

              for (const sub of command.subcommands || []) {
                await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
                if (stopManager.shouldStop(scriptId, ownerId)) break;
              }
            } else {
              context.setExecutionLog((prev) => [
                ...prev,
                'If condition is false - skipping body',
              ]);
            }
          } catch (error) {
            console.error('Error evaluating if condition:', error);
            context.setExecutionLog((prev) => [...prev, 'Error in if condition']);
          }
          break;
        }

        case CONTROL_KEY.IF_ELSE: {
          try {
            const conditionResult = await evaluateCondition(command.condition);

            if (!stopManager.shouldStop(scriptId, ownerId)) {
              if (conditionResult) {
                context.setExecutionLog((prev) => [
                  ...prev,
                  'If condition is true - executing if body',
                ]);

                for (const sub of command.subcommands || []) {
                  await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
                  if (stopManager.shouldStop(scriptId, ownerId)) break;
                }
              } else {
                context.setExecutionLog((prev) => [
                  ...prev,
                  'If condition is false - executing else body',
                ]);

                for (const sub of command.elseSubcommands || []) {
                  await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
                  if (stopManager.shouldStop(scriptId, ownerId)) break;
                }
              }
            }
          } catch (error) {
            console.error('Error evaluating if-else condition:', error);
            context.setExecutionLog((prev) => [...prev, 'Error in if-else condition']);
          }
          break;
        }

        case CONTROL_KEY.REPEAT_UNTIL: {
          context.setExecutionLog((prev) => [...prev, 'Repeat until condition is true...']);

          while (!stopManager.shouldStop(scriptId, ownerId)) {
            try {
              const conditionResult = await evaluateCondition(command.condition);
              if (conditionResult) {
                context.setExecutionLog((prev) => [...prev, 'Repeat until condition met']);
                break;
              }

              for (const sub of command.subcommands || []) {
                await executeCommand({ ...sub, __scriptId: scriptId, __ownerId: ownerId });
                if (stopManager.shouldStop(scriptId, ownerId)) break;
              }

              await new Promise((res) => setTimeout(res, 50));
            } catch (error) {
              console.error('Error in repeat until loop:', error);
              context.setExecutionLog((prev) => [...prev, 'Error in repeat until loop']);
              break;
            }
          }
          break;
        }

        case CONTROL_KEY.WAIT_UNTIL: {
          context.setExecutionLog((prev) => [...prev, 'Waiting until condition is true...']);

          while (!stopManager.shouldStop(scriptId, ownerId)) {
            try {
              const conditionResult = await evaluateCondition(command.condition);

              if (conditionResult) {
                context.setExecutionLog((prev) => [...prev, 'Wait until condition met']);
                break;
              }

              await new Promise((res) => setTimeout(res, 16)); // Check ~60fps
            } catch (error) {
              console.error('Error evaluating wait until condition:', error);
              context.setExecutionLog((prev) => [...prev, 'Error in wait until condition']);
              break;
            }
          }
          break;
        }

        case CONTROL_KEY.STOP: {
          const stopOption = command.stopOption || 'ALL';

          context.setExecutionLog((prev) => [...prev, `Stop: ${stopOption.toLowerCase()}`]);

          switch (stopOption) {
            case 'ALL': {
              stopManager.stopAll();

              // Clear external systems
              const { clearAllEventListeners } = await import('@/utils/eventManager');
              const { stopAllSounds } = await import('@/utils/audioManager');
              clearAllEventListeners();
              stopAllSounds();

              context.setExecutionLog((prev) => [...prev, 'Stopped all scripts in all sprites']);
              break;
            }

            case 'THIS_SCRIPT': {
              // STOP THIS SCRIPT: Stop only the current script
              if (scriptId) {
                stopManager.stopThisScript(scriptId);
                context.setExecutionLog((prev) => [...prev, `Stopped script: ${scriptId}`]);
              }
              break;
            }

            case 'OTHER_SCRIPTS': {
              // STOP OTHER SCRIPTS IN THIS SPRITE: Stop other scripts in same sprite, keep current
              if (ownerId) {
                stopManager.stopOtherScriptsInSprite(ownerId, scriptId);

                // Clear event listeners for this sprite to prevent new scripts from starting
                const { removeEventListenersForSprite } = await import('@/utils/eventManager');
                removeEventListenersForSprite(ownerId);

                const otherScriptCount = stopManager.getScriptsBySprite(ownerId).length - 1;
                context.setExecutionLog((prev) => [...prev, `Stopped ${otherScriptCount} other scripts in sprite ${ownerId}`]);
              }
              break;
            }

            case 'ALL_IN_SPRITE': {
              if (ownerId) {
                stopManager.stopAllScriptsInSprite(ownerId);

                // Clear event listeners for this sprite
                const { removeEventListenersForSprite } = await import('@/utils/eventManager');
                removeEventListenersForSprite(ownerId);

                const spriteScriptCount = stopManager.getScriptsBySprite(ownerId).length;
                context.setExecutionLog((prev) => [...prev, `Stopped all ${spriteScriptCount} scripts in sprite ${ownerId}`]);
              }
              break;
            }
          }

          // Exit immediately after stop command
          return;
        }

        default:
          console.warn(`Unknown control command: ${command.type}`);
          break;
      }
    },
    [context, evaluateCondition],
  );

  // Variables commands
  const executeVariablesCommand = useCallback(
    async (command: any): Promise<void> => {
      const ownerId: string | undefined = command?.__ownerId;
      const scriptId: string | undefined = command?.__scriptId;

      if (!ownerId || stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      try {
        switch (command.type) {
          case VARIABLES_KEY.SET_VARIABLE: {
            const variableName = command.VAR || command.variable || 'my variable';
            const value = await context.evaluateExpression(command.VALUE || command.value) || 0;

            // Determine variable scope based on actual variable existence
            const { isGlobal, spriteId } = getVariableScope(variableName, ownerId);
            setVariable(variableName, value, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Set ${isGlobal ? 'global' : 'sprite'} variable "${variableName}" to ${value}`]);
            break;
          }

          case VARIABLES_KEY.CHANGE_VARIABLE: {
            const variableName = command.VAR || command.variable || 'my variable';
            const changeValue = await context.evaluateExpression(command.VALUE || command.value) || 0;

            const { isGlobal, spriteId } = getVariableScope(variableName, ownerId);
            changeVariable(variableName, changeValue, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Change ${isGlobal ? 'global' : 'sprite'} variable "${variableName}" by ${changeValue}`]);
            break;
          }


          case VARIABLES_KEY.VARIABLE_VALUE: {
            const variableName = command.VAR || command.variable || 'my variable';
            const { isGlobal, spriteId } = getVariableScope(variableName, ownerId);
            const value = getVariable(variableName, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Get ${isGlobal ? 'global' : 'sprite'} variable "${variableName}" value: ${value}`]);
            break;
          }

          case VARIABLES_KEY.LIST_ADD: {
            const listName = command.LIST || command.list || 'my list';
            const item = await context.evaluateExpression(command.ITEM || command.item) || 'thing';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            addToList(listName, item, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Add "${item}" to ${isGlobal ? 'global' : 'sprite'} list "${listName}"`]);
            break;
          }

          case VARIABLES_KEY.LIST_DELETE: {
            const listName = command.LIST || command.list || 'my list';
            const index = command.INDEX || command.index || 'first';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            deleteFromList(listName, index, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Delete ${index} item from ${isGlobal ? 'global' : 'sprite'} list "${listName}"`]);
            break;
          }

          case VARIABLES_KEY.LIST_INSERT: {
            const listName = command.LIST || command.list || 'my list';
            const index = await context.evaluateExpression(command.INDEX || command.index) || 0;
            const item = await context.evaluateExpression(command.ITEM || command.item) || 'thing';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            insertToList(listName, index, item, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Insert "${item}" at position ${index} in ${isGlobal ? 'global' : 'sprite'} list "${listName}"`]);
            break;
          }

          case VARIABLES_KEY.LIST_REPLACE: {
            const listName = command.LIST || command.list || 'my list';
            const index = command.INDEX || command.index || 'first';
            const item = await context.evaluateExpression(command.ITEM || command.item) || 'thing';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            replaceInList(listName, index, item, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Replace ${index} item with "${item}" in ${isGlobal ? 'global' : 'sprite'} list "${listName}"`]);
            break;
          }

          case VARIABLES_KEY.LIST_ITEM: {
            const listName = command.LIST || command.list || 'my list';
            const index = command.INDEX || command.index || 'first';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            const item = getItemFromList(listName, index, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Get ${index} item from ${isGlobal ? 'global' : 'sprite'} list "${listName}": ${item}`]);
            break;
          }

          case VARIABLES_KEY.LIST_LENGTH: {
            const listName = command.LIST || command.list || 'my list';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            const length = getListLength(listName, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `Length of ${isGlobal ? 'global' : 'sprite'} list "${listName}": ${length}`]);
            break;
          }

          case VARIABLES_KEY.LIST_CONTAINS: {
            const listName = command.LIST || command.list || 'my list';
            const item = await context.evaluateExpression(command.ITEM || command.item) || 'thing';
            const { isGlobal, spriteId } = getVariableScope(listName, ownerId);
            const contains = listContains(listName, item, isGlobal, spriteId);
            context.setExecutionLog((prev) => [...prev, `${isGlobal ? 'Global' : 'Sprite'} list "${listName}" contains "${item}": ${contains}`]);
            break;
          }


          default:
            console.warn(`Unknown variables command: ${command.type}`);
            break;
        }
      } catch (error) {
        console.error('Variables command failed:', error);
        context.setExecutionLog((prev) => [...prev, `Variables command failed: ${error}`]);
      }

      await new Promise((res) => setTimeout(res, 60));
      if (context.selectedSpriteRef.current) {
        context.updateSpriteSelectedState(context.selectedSpriteRef, {
          ...context.selectedSpriteRef.current,
        });
      }
    },
    [context],
  );

  // Main command executor with StopManager integration
  const executeCommand = useCallback(
    async (command: any): Promise<void> => {
      const ownerId = command?.__ownerId as string | undefined;
      const scriptId = command?.__scriptId as string | undefined;

      // Unified stop check using StopManager
      if (stopManager.shouldStop(scriptId, ownerId)) {
        return;
      }

      try {
        if (!ownerId) return;

        if (command.type !== SOUND_KEY.GET_VOLUME) {
          context.updateSpriteById(ownerId, { isMoving: true });
        }

        if (Object.values(MOTION_KEY).includes(command.type)) {
          await executeMotionCommand(command);
        } else if (Object.values(LOOKS_KEY).includes(command.type)) {
          await executeLooksCommand(command);
        } else if (Object.values(SOUND_KEY).includes(command.type)) {
          await executeSoundCommand(command);
        } else if (Object.values(SENSING_KEY).includes(command.type)) {
          await executeSensingCommand(command);
        } else if (Object.values(CONTROL_KEY).includes(command.type)) {
          await executeControlCommand(command, () => { }, executeCommand);
        } else if (Object.values(EVENT_KEY).includes(command.type)) {
          await executeEventCommand(command);
        } else if (Object.values(VARIABLES_KEY).includes(command.type)) {
          await executeVariablesCommand(command);
        }
      } finally {
        // Only update if script is still running
        if (!stopManager.shouldStop(scriptId, ownerId) && ownerId) {
          context.updateSpriteById(ownerId, { isMoving: false });
        }
      }
    },
    [context, executeMotionCommand, executeLooksCommand, executeSoundCommand, executeControlCommand, executeEventCommand, executeSensingCommand, executeVariablesCommand],
  );

  // Clear cache function for cleanup
  const clearSpriteCache = useCallback((spriteId: string) => {
    spritePositionCache.current.delete(spriteId);
    spriteCostumeCache.current.delete(spriteId);
    spriteSoundCache.current.delete(spriteId);
  }, []);

  // Clear all cache function
  const clearAllSpriteCache = useCallback(() => {
    spritePositionCache.current.clear();
    spriteCostumeCache.current.clear();
    spriteSoundCache.current.clear();
    stopManager.cleanup(); // Also cleanup StopManager
  }, []);

  return {
    executeCommand,
    clearSpriteCache,
    clearAllSpriteCache,
    updateSoundCache,
    invalidateSoundCache,
    getCurrentSpriteSounds
  };
};