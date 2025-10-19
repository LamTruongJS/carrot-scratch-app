// messageManager.ts - Broadcast and message system

interface MessageListener {
  id: string;
  message: string;
  callback: () => void;
  spriteId?: string;
}

class MessageManager {
  private listeners: MessageListener[] = [];
  private messageHistory: Array<{ message: string; timestamp: number; spriteId?: string }> = [];

  // Register a listener for a specific message
  addListener(id: string, message: string, callback: () => void, spriteId?: string): () => void {
    const listener: MessageListener = {
      id,
      message: message.toLowerCase().trim(),
      callback,
      spriteId,
    };

    this.listeners.push(listener);
    console.log(`📨 Registered listener for message: "${message}" (ID: ${id})`);

    // Return unsubscribe function
    return () => {
      this.removeListener(id);
    };
  }

  // Remove a specific listener
  removeListener(id: string): void {
    const index = this.listeners.findIndex((listener) => listener.id === id);
    if (index > -1) {
      const removed = this.listeners.splice(index, 1)[0];
      console.log(`📨 Removed listener: "${removed.message}" (ID: ${id})`);
    }
  }

  // Remove all listeners for a specific sprite
  removeListenersForSprite(spriteId: string): void {
    const before = this.listeners.length;
    this.listeners = this.listeners.filter((listener) => listener.spriteId !== spriteId);
    const removed = before - this.listeners.length;
    if (removed > 0) {
      console.log(`📨 Removed ${removed} listeners for sprite: ${spriteId}`);
    }
  }

  // Broadcast a message (fire and forget)
  broadcast(message: string, fromSpriteId?: string): void {
    const normalizedMessage = message.toLowerCase().trim();

    // Add to history
    this.messageHistory.push({
      message: normalizedMessage,
      timestamp: Date.now(),
      spriteId: fromSpriteId,
    });

    // Keep only last 50 messages
    if (this.messageHistory.length > 50) {
      this.messageHistory = this.messageHistory.slice(-50);
    }

    console.log(`📢 Broadcasting message: "${message}" from sprite: ${fromSpriteId || 'system'}`);

    // Find and execute matching listeners
    const matchingListeners = this.listeners.filter(
      (listener) => listener.message === normalizedMessage,
    );

    if (matchingListeners.length === 0) {
      console.log(`📢 No listeners found for message: "${message}"`);
      return;
    }

    // Execute callbacks
    matchingListeners.forEach((listener) => {
      try {
        console.log(`📨 Executing listener for "${message}" (ID: ${listener.id})`);
        listener.callback();
      } catch (error) {
        console.error(`📨 Error executing listener ${listener.id}:`, error);
      }
    });
  }

  // Broadcast and wait for all listeners to complete
  async broadcastAndWait(message: string, fromSpriteId?: string): Promise<void> {
    const normalizedMessage = message.toLowerCase().trim();

    // Add to history
    this.messageHistory.push({
      message: normalizedMessage,
      timestamp: Date.now(),
      spriteId: fromSpriteId,
    });

    console.log(
      `📢 Broadcasting and waiting for message: "${message}" from sprite: ${
        fromSpriteId || 'system'
      }`,
    );

    // Find matching listeners
    const matchingListeners = this.listeners.filter(
      (listener) => listener.message === normalizedMessage,
    );

    if (matchingListeners.length === 0) {
      console.log(`📢 No listeners found for message: "${message}"`);
      return;
    }

    // Execute all callbacks and wait for them to complete
    const promises = matchingListeners.map(async (listener) => {
      try {
        console.log(`📨 Executing and waiting for listener "${message}" (ID: ${listener.id})`);
        await listener.callback();
      } catch (error) {
        console.error(`📨 Error executing listener ${listener.id}:`, error);
      }
    });

    await Promise.all(promises);
    console.log(`📢 All listeners completed for message: "${message}"`);
  }

  // Get current listeners (for debugging)
  getListeners(): MessageListener[] {
    return [...this.listeners];
  }

  // Get message history
  getMessageHistory(): Array<{ message: string; timestamp: number; spriteId?: string }> {
    return [...this.messageHistory];
  }

  // Clear all listeners
  clearAllListeners(): void {
    const count = this.listeners.length;
    this.listeners = [];
    if (count > 0) {
      console.log(`📨 Cleared ${count} listeners`);
    }
  }

  // Clear message history
  clearHistory(): void {
    this.messageHistory = [];
    console.log('📨 Message history cleared');
  }

  // Get listener count for a specific message
  getListenerCount(message: string): number {
    const normalizedMessage = message.toLowerCase().trim();
    return this.listeners.filter((listener) => listener.message === normalizedMessage).length;
  }

  // Check if a message has any listeners
  hasListeners(message: string): boolean {
    return this.getListenerCount(message) > 0;
  }
}

// Create singleton instance
const messageManager = new MessageManager();

// Export functions
export const addMessageListener = (
  id: string,
  message: string,
  callback: () => void,
  spriteId?: string,
) => messageManager.addListener(id, message, callback, spriteId);

export const removeMessageListener = (id: string) => messageManager.removeListener(id);
export const removeListenersForSprite = (spriteId: string) =>
  messageManager.removeListenersForSprite(spriteId);
export const broadcast = (message: string, fromSpriteId?: string) =>
  messageManager.broadcast(message, fromSpriteId);
export const broadcastAndWait = (message: string, fromSpriteId?: string) =>
  messageManager.broadcastAndWait(message, fromSpriteId);
export const getMessageListeners = () => messageManager.getListeners();
export const getMessageHistory = () => messageManager.getMessageHistory();
export const clearAllMessageListeners = () => messageManager.clearAllListeners();
export const clearMessageHistory = () => messageManager.clearHistory();
export const getListenerCount = (message: string) => messageManager.getListenerCount(message);
export const hasMessageListeners = (message: string) => messageManager.hasListeners(message);

// Export the manager instance for advanced usage
export { messageManager };
