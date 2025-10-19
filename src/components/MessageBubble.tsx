import React from 'react';

interface MessageBubbleProps {
  message: string;
  messageType: string | null;
  x: number;
  y: number;
  spriteW?: number;
  spriteH?: number;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, messageType, x, y, spriteW, spriteH }) => {
  if (!message || !messageType) return null;

  const isThink = messageType === 'think';

  const offsetRight = spriteW ? spriteW / 2 + 16 : (isThink ? 70 : 70);
  const offsetUp = spriteH ? spriteH / 2 + 16 : (isThink ? 85 : 80);

  return (
    <div
      className="absolute z-20 pointer-events-none"
      style={{
        // Position bubble at top-right of the sprite using estimated sprite size when provided
        left: x + offsetRight,
        top: y - offsetUp,
      }}
    >
      {/* Main Bubble */}
      <div className="relative">
        <div
          className={`
            relative px-3 py-2 bg-white text-black border-2 border-gray-300 min-w-[60px] max-w-[240px]
            ${isThink ? 'rounded-[10px_10px_10px_20px]' : 'rounded-[20px_20px_20px_0px]'}
            text-center
          `}
          style={{ maxWidth: 240 }}
        >
          <div className="text-sm font-medium leading-relaxed">
            {message}
          </div>
        </div>

        {/* Think bubbles */}
        {isThink && (
          <div className="absolute bottom-3 left-0">
            {/* Large bubble */}
            <div className="absolute top-0 left-0 w-4 h-4 bg-white border-2 border-gray-300 rounded-full" />
            {/* Small bubble */}
            <div className="absolute top-3 -left-2 w-2 h-2 bg-white border-2 border-gray-300 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
}; 