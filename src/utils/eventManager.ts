import { initMicrophone, onLoudnessChange } from './audioManager';
import { normalizeKey } from '@/constants/common';
import {
  addMessageListener,
  removeListenersForSprite,
  broadcast,
  broadcastAndWait,
} from './messageManager';

interface EventListener {
  id: string;
  type: 'loudness' | 'message' | 'key' | 'click' | 'backdrop' | 'flag';
  callback: () => void;
  spriteId?: string;
  // Event-specific data
  threshold?: number; // for loudness
  message?: string; // for message events
  key?: string; // for key events
  backdrop?: string; // for backdrop events
}

class EventManager {
  private listeners: EventListener[] = [];
  private microphoneInitialized: boolean = false;
  private loudnessUnsubscribe?: () => void;

  // Initialize microphone for loudness detection
  async initializeMicrophone(): Promise<boolean> {
    if (this.microphoneInitialized) return true;

    try {
      const success = await initMicrophone();
      if (success) {
        this.microphoneInitialized = true;
        this.setupLoudnessMonitoring();
        console.log('🎤 EventManager: Microphone initialized');
        return true;
      }
    } catch (error) {
      console.error('🎤 EventManager: Failed to initialize microphone:', error);
    }
    return false;
  }

  // Setup loudness monitoring
  private setupLoudnessMonitoring(): void {
    if (this.loudnessUnsubscribe) {
      this.loudnessUnsubscribe();
    }

    this.loudnessUnsubscribe = onLoudnessChange((currentLoudness) => {
      // Check all loudness listeners
      const loudnessListeners = this.listeners.filter((listener) => listener.type === 'loudness');

      loudnessListeners.forEach((listener) => {
        if (listener.threshold !== undefined && currentLoudness > listener.threshold) {
          try {
            console.log(
              `🔊 Loudness threshold exceeded: ${currentLoudness} > ${listener.threshold}`,
            );
            listener.callback();
          } catch (error) {
            console.error('🔊 Error executing loudness callback:', error);
          }
        }
      });
    });
  }

  // Add loudness event listener
  addLoudnessListener(
    id: string,
    threshold: number,
    callback: () => void,
    spriteId?: string,
  ): () => void {
    const listener: EventListener = {
      id,
      type: 'loudness',
      threshold,
      callback,
      spriteId,
    };

    this.listeners.push(listener);
    console.log(`🔊 Added loudness listener: threshold=${threshold} (ID: ${id})`);

    // Initialize microphone if not already done
    if (!this.microphoneInitialized) {
      this.initializeMicrophone();
    }

    // Return unsubscribe function
    return () => this.removeListener(id);
  }

  // Add message event listener
  addMessageListener(
    id: string,
    message: string,
    callback: () => void,
    spriteId?: string,
  ): () => void {
    const listener: EventListener = {
      id,
      type: 'message',
      message,
      callback,
      spriteId,
    };

    this.listeners.push(listener);

    // Register with message manager
    const unsubscribe = addMessageListener(id, message, callback, spriteId);

    console.log(`📨 Added message listener: "${message}" (ID: ${id})`);

    // Return unsubscribe function
    return () => {
      unsubscribe();
      this.removeListener(id);
    };
  }

  // Add other event listeners (key, click, backdrop, flag)
  addGenericListener(
    id: string,
    type: 'key' | 'click' | 'backdrop' | 'flag',
    callback: () => void,
    spriteId?: string,
    data?: { key?: string; backdrop?: string },
  ): () => void {
    const listener: EventListener = {
      id,
      type,
      callback,
      spriteId,
      key: type === 'key' && data?.key ? normalizeKey(data.key) : data?.key,
      backdrop: data?.backdrop,
    };

    this.listeners.push(listener);
    console.log(`🎯 Added ${type} listener (ID: ${id})`);

    return () => this.removeListener(id);
  }

  // Remove a specific listener
  removeListener(id: string): void {
    const index = this.listeners.findIndex((listener) => listener.id === id);
    if (index > -1) {
      const removed = this.listeners.splice(index, 1)[0];
      console.log(`🗑️ Removed ${removed.type} listener (ID: ${id})`);
    }
  }

  // Remove all listeners for a specific sprite
  removeListenersForSprite(spriteId: string): void {
    const before = this.listeners.length;
    this.listeners = this.listeners.filter((listener) => listener.spriteId !== spriteId);
    const removed = before - this.listeners.length;

    // Also remove from message manager
    removeListenersForSprite(spriteId);

    if (removed > 0) {
      console.log(`🗑️ Removed ${removed} event listeners for sprite: ${spriteId}`);
    }
  }

  // Remove listeners for a specific sprite and event type
  removeListenersForSpriteByType(spriteId: string, type: EventListener['type']): void {
    const before = this.listeners.length;
    this.listeners = this.listeners.filter((listener) => !(listener.spriteId === spriteId && listener.type === type));
    const removed = before - this.listeners.length;

    // If type is message, also remove from message manager
    if (type === 'message') {
      removeListenersForSprite(spriteId);
    }

    if (removed > 0) {
      console.log(`🗑️ Removed ${removed} ${type} listeners for sprite: ${spriteId}`);
    }
  }

  // Broadcast message
  broadcastMessage(message: string, fromSpriteId?: string): void {
    broadcast(message, fromSpriteId);
  }

  // Broadcast message and wait
  async broadcastMessageAndWait(message: string, fromSpriteId?: string): Promise<void> {
    await broadcastAndWait(message, fromSpriteId);
  }

  // ===== Triggers =====
  triggerFlag(): void {
    const targets = this.listeners.filter((l) => l.type === 'flag');
    targets.forEach((l) => {
      try { l.callback(); } catch (e) { console.error(e); }
    });
  }

  triggerKeyDown(key: string): void {
    const k = normalizeKey(key);
    const targets = this.listeners.filter(
      (l) => l.type === 'key' && (l.key === 'any' || normalizeKey(l.key || '') === k),
    );
    targets.forEach((l) => {
      try { l.callback(); } catch (e) { console.error(e); }
    });
  }

  triggerSpriteClick(spriteId: string): void {
    const targets = this.listeners.filter((l) => l.type === 'click' && l.spriteId === spriteId);
    targets.forEach((l) => {
      try { l.callback(); } catch (e) { console.error(e); }
    });
  }

  triggerBackdropChanged(backdropId: string): void {
    const targets = this.listeners.filter(
      (l) => l.type === 'backdrop' && (l.backdrop === backdropId || l.backdrop === 'any'),
    );
    console.log('triggerBackdropChanged', targets)
    targets.forEach((l) => {
      try { l.callback(); } catch (e) { console.error(e); }
    });
  }

  // Get all listeners (for debugging)
  getListeners(): EventListener[] {
    return [...this.listeners];
  }

  // Get listeners by type
  getListenersByType(type: EventListener['type']): EventListener[] {
    return this.listeners.filter((listener) => listener.type === type);
  }

  // Clear all listeners
  clearAllListeners(): void {
    const count = this.listeners.length;
    this.listeners = [];

    // Unsubscribe from loudness monitoring
    if (this.loudnessUnsubscribe) {
      this.loudnessUnsubscribe();
      this.loudnessUnsubscribe = undefined;
    }

    if (count > 0) {
      console.log(`🗑️ Cleared ${count} event listeners`);
    }
  }

  // Dispose and cleanup
  dispose(): void {
    this.clearAllListeners();
    this.microphoneInitialized = false;
    console.log('🗑️ EventManager disposed');
  }
}

// Create singleton instance
const eventManager = new EventManager();

// Export functions
export const initEventMicrophone = () => eventManager.initializeMicrophone();
export const addLoudnessEventListener = (
  id: string,
  threshold: number,
  callback: () => void,
  spriteId?: string,
) => eventManager.addLoudnessListener(id, threshold, callback, spriteId);

export const addMessageEventListener = (
  id: string,
  message: string,
  callback: () => void,
  spriteId?: string,
) => eventManager.addMessageListener(id, message, callback, spriteId);

export const addGenericEventListener = (
  id: string,
  type: 'key' | 'click' | 'backdrop' | 'flag',
  callback: () => void,
  spriteId?: string,
  data?: { key?: string; backdrop?: string },
) => eventManager.addGenericListener(id, type, callback, spriteId, data);

export const removeEventListener = (id: string) => eventManager.removeListener(id);
export const removeEventListenersForSprite = (spriteId: string) =>
  eventManager.removeListenersForSprite(spriteId);
export const removeEventListenersForSpriteByType = (
  spriteId: string,
  type: 'loudness' | 'message' | 'key' | 'click' | 'backdrop' | 'flag',
) => eventManager.removeListenersForSpriteByType(spriteId, type);
export const broadcastEvent = (message: string, fromSpriteId?: string) =>
  eventManager.broadcastMessage(message, fromSpriteId);
export const broadcastEventAndWait = (message: string, fromSpriteId?: string) =>
  eventManager.broadcastMessageAndWait(message, fromSpriteId);
export const getEventListeners = () => eventManager.getListeners();
export const getEventListenersByType = (type: EventListener['type']) =>
  eventManager.getListenersByType(type);
export const clearAllEventListeners = () => eventManager.clearAllListeners();
export const disposeEventManager = () => eventManager.dispose();

// Triggers
export const triggerFlagEvent = () => eventManager.triggerFlag();
export const triggerKeyEvent = (key: string) => eventManager.triggerKeyDown(key);
export const triggerSpriteClickEvent = (spriteId: string) => eventManager.triggerSpriteClick(spriteId);
export const triggerBackdropChangedEvent = (backdropId: string) =>
  eventManager.triggerBackdropChanged(backdropId);

// Export the manager instance for advanced usage
export { eventManager };
