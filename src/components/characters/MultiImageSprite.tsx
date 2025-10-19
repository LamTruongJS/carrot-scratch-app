import { useSelectedBackdrop } from '@/hooks/redux';
import type { SpriteOfStage } from '@/types';
import React, { useState, useEffect, useRef } from 'react';
import { Layer, Rect, Group, Image as KonvaImage } from 'react-konva';
import useImage from 'use-image';

interface MultiImageSpriteProps {
  sprites: SpriteOfStage[];
  stageWidth: number;
  stageHeight: number;
  onSpriteClick?: (spriteId: string) => void;
  onSpriteDragEnd?: (spriteId: string, x: number, y: number) => void;
  onSpritePositionChange?: (spriteId: string, x: number, y: number) => void;
  selectedSpriteId?: string;
  showGrid?: boolean;
  gridSize?: number;
}

// Component con cho từng sprite
interface SingleSpriteProps extends SpriteOfStage {
  stageWidth: number;
  stageHeight: number;
  isSelected: boolean;
  onSpriteClick: (spriteId: string) => void;
  onSpriteDragEnd?: (spriteId: string, x: number, y: number) => void;
  onSpritePositionChange?: (spriteId: string, x: number, y: number) => void;
}

const SingleSprite: React.FC<SingleSpriteProps> = ({
  idForStage,
  visible,
  screenX,
  screenY,
  stageWidth,
  stageHeight,
  angle = 90, // Default Scratch angle
  size = 1,
  currentCostumes,
  defaultWidth = 64,
  defaultHeight = 64,
  draggable = true,
  onSpriteClick,
  onSpriteDragEnd,
  onSpritePositionChange,
  rotationStyle = 'all around',
}) => {
  const [spriteImage, status] = useImage(currentCostumes.url, 'anonymous');
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [imageSize, setImageSize] = useState({ width: defaultWidth, height: defaultHeight });
  const groupRef = useRef<any>(null);

  // Calculate natural image dimensions for better scaling - make sprites larger
  useEffect(() => {
    if (spriteImage && status === 'loaded') {
      const naturalWidth = spriteImage.naturalWidth || spriteImage.width;
      const naturalHeight = spriteImage.naturalHeight || spriteImage.height;

      // Make sprites larger - use 1.5x multiplier for better size
      const targetSize = Math.max(defaultWidth, defaultHeight) * 1.5;
      const scaleX = targetSize / naturalWidth;
      const scaleY = targetSize / naturalHeight;
      const scale = Math.min(scaleX, scaleY);

      setImageSize({
        width: naturalWidth * scale,
        height: naturalHeight * scale
      });
    }
  }, [spriteImage, status, defaultWidth, defaultHeight]);

  // Convert Scratch angle to Konva rotation
  // Scratch: 0°=up, 90°=right, -90°=left, ±180°=down
  // Konva: 0°=right, 90°=down, -90°=up, 180°=left
  // So we need to subtract 90° to convert from Scratch to Konva
  const calculateKonvaRotation = (scratchAngle: number): number => {
    return scratchAngle - 90;
  };

  // Get costume config with defaults
  const costumeConfig = {
    scaleX: currentCostumes.scaleX || 1,
    scaleY: currentCostumes.scaleY || 1,
    rotation: currentCostumes.rotation || 0,
    flipX: currentCostumes.flipX || false,
    flipY: currentCostumes.flipY || false,
    opacity: currentCostumes.opacity !== undefined ? currentCostumes.opacity : 100,
    brightness: currentCostumes.brightness || 0,
    tint: currentCostumes.tint || '#ffffff',
    zIndex: currentCostumes.zIndex || 0,
    blendMode: currentCostumes.blendMode || 'normal'
  };

  // Calculate display rotation based on rotation style and costume rotation
  const getDisplayRotation = (): number => {
    // Combine sprite angle with costume rotation
    const totalRotation = angle + costumeConfig.rotation;

    switch (rotationStyle) {
      case 'all around':
        return calculateKonvaRotation(totalRotation);

      case 'left-right':
        // Only flip horizontally, no rotation, but add costume rotation
        return costumeConfig.rotation;

      case "don't rotate":
        return costumeConfig.rotation;

      default:
        return calculateKonvaRotation(totalRotation);
    }
  };

  // Calculate scale for left-right rotation style with costume scaling
  const getScaleX = (): number => {
    let baseScaleX = size * costumeConfig.scaleX;

    // Apply flip
    if (costumeConfig.flipX) {
      baseScaleX *= -1;
    }

    // Apply left-right rotation style
    if (rotationStyle === 'left-right' && angle > 0 && angle < 270) {
      baseScaleX *= -1; // Flip horizontally when facing left
    }

    return baseScaleX;
  };

  const getScaleY = (): number => {
    let baseScaleY = size * costumeConfig.scaleY;

    // Apply flip
    if (costumeConfig.flipY) {
      baseScaleY *= -1;
    }

    return baseScaleY;
  };

  const displayRotation = getDisplayRotation();
  const scaleX = getScaleX();
  const scaleY = getScaleY();

  // Handle sprite dragging
  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (e: any) => {
    setIsDragging(false);
    const node = e.target;
    const newX = node.x();
    const newY = node.y();

    if (onSpriteDragEnd) {
      const worldX = newX - stageWidth / 2;
      const worldY = -(newY - stageHeight / 2);
      console.log("🎯 MultiImageSprite - Drag End:", {
        spriteId: idForStage,
        screenPos: { x: newX, y: newY },
        worldPos: { x: worldX, y: worldY },
        stageSize: { width: stageWidth, height: stageHeight }
      });
      onSpriteDragEnd(idForStage, worldX, worldY);
    }
  };

  const handleDragMove = (e: any) => {
    if (onSpritePositionChange) {
      const node = e.target;
      const newX = node.x();
      const newY = node.y();

      const worldX = newX - stageWidth / 2;
      const worldY = -(newY - stageHeight / 2);
      console.log("🔄 MultiImageSprite - Drag Move:", {
        spriteId: idForStage,
        screenPos: { x: newX, y: newY },
        worldPos: { x: worldX, y: worldY }
      });
      onSpritePositionChange(idForStage, worldX, worldY);
    }
  };

  const handleSpriteClick = () => {
    if (!isDragging) {
      onSpriteClick(idForStage);
    }
  };

  // Update sprite position when props change
  useEffect(() => {
    if (groupRef.current && !isDragging) {
      groupRef.current.x(screenX);
      groupRef.current.y(screenY);
      groupRef.current.getLayer()?.batchDraw();
    }
  }, [screenX, screenY, isDragging]);

  if (!visible) {
    return null;
  }

  return (
    <Group
      ref={groupRef}
      x={screenX}
      y={screenY}
      rotation={displayRotation}
      scaleX={scaleX}
      scaleY={scaleY}
      offsetX={imageSize.width / 2}
      offsetY={imageSize.height / 2}
      draggable={draggable}
      opacity={isDragging ? (costumeConfig.opacity / 100) * 0.8 : (costumeConfig.opacity / 100)}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragMove={handleDragMove}
      onClick={handleSpriteClick}
      onTap={handleSpriteClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Main Sprite Image with costume effects */}
      <KonvaImage
        image={spriteImage}
        width={imageSize.width}
        height={imageSize.height}
        listening={true}
        // Enable image smoothing for better quality
        imageSmoothingEnabled={true}
        // Use higher quality scaling
        pixelRatio={window.devicePixelRatio || 1}
        // Apply costume effects
        filters={costumeConfig.brightness !== 0 || costumeConfig.tint !== '#ffffff' ? [
          // Brightness filter
          ...(costumeConfig.brightness !== 0 ? [function (imageData: ImageData) {
            const data = imageData.data;
            const brightness = costumeConfig.brightness * 2.55; // Convert -100/100 to -255/255
            for (let i = 0; i < data.length; i += 4) {
              data[i] = Math.max(0, Math.min(255, data[i] + brightness));     // Red
              data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + brightness)); // Green  
              data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + brightness)); // Blue
            }
            return imageData;
          }] : []),
          // Tint filter
          ...(costumeConfig.tint !== '#ffffff' ? [function (imageData: ImageData) {
            const data = imageData.data;
            const hex = costumeConfig.tint.replace('#', '');
            const tintR = parseInt(hex.substr(0, 2), 16);
            const tintG = parseInt(hex.substr(2, 2), 16);
            const tintB = parseInt(hex.substr(4, 2), 16);

            for (let i = 0; i < data.length; i += 4) {
              if (data[i + 3] > 0) { // Only apply to non-transparent pixels
                data[i] = Math.min(255, (data[i] + tintR) / 2);     // Red
                data[i + 1] = Math.min(255, (data[i + 1] + tintG) / 2); // Green
                data[i + 2] = Math.min(255, (data[i + 2] + tintB) / 2); // Blue
              }
            }
            return imageData;
          }] : [])
        ] : undefined}
        // Apply global composite operation for blend modes
        globalCompositeOperation={costumeConfig.blendMode !== 'normal' ? costumeConfig.blendMode as GlobalCompositeOperation : 'source-over'}
      />

      {/* Dragging Effect */}
      {isDragging && (
        <Rect
          width={imageSize.width}
          height={imageSize.height}
          stroke="#00ff00"
          strokeWidth={2}
          fill="transparent"
          cornerRadius={2}
          dashEnabled={true}
          dash={[4, 4]}
        />
      )}

      {/* Hover Effect */}
      {isHovered && !isDragging && (
        <Rect
          width={imageSize.width + 2}
          height={imageSize.height + 2}
          x={-1}
          y={-1}
          stroke="#999999"
          strokeWidth={1}
          fill="transparent"
          cornerRadius={2}
          opacity={0.6}
        />
      )}
    </Group>
  );
};

// Main component
const MultiImageSprite: React.FC<MultiImageSpriteProps> = ({
  sprites,
  stageWidth,
  stageHeight,
  selectedSpriteId,
  showGrid = false,
  gridSize = 20,
  onSpriteClick,
  onSpriteDragEnd,
  onSpritePositionChange,
}) => {
  const backdropSelected = useSelectedBackdrop();
  const [bgImage, bgImageStatus] = useImage(backdropSelected?.image || '', 'anonymous');

  const sortedSprites = [...sprites].sort((a, b) => {
    const aZIndex = a.currentCostumes.zIndex !== undefined ? a.currentCostumes.zIndex : (a.zIndex || 0);
    const bZIndex = b.currentCostumes.zIndex !== undefined ? b.currentCostumes.zIndex : (b.zIndex || 0);
    return aZIndex - bZIndex;
  });

  const handleSpriteClick = (spriteId: string) => {
    if (onSpriteClick) {
      onSpriteClick(spriteId);
    }
  };

  const handleSpriteDragEnd = (spriteId: string, x: number, y: number) => {
    if (onSpriteDragEnd) {
      onSpriteDragEnd(spriteId, x, y);
    }
  };

  const handleSpritePositionChange = (spriteId: string, x: number, y: number) => {
    if (onSpritePositionChange) {
      onSpritePositionChange(spriteId, x, y);
    }
  };

  return (
    <Layer>
      {/* Background with better scaling */}
      {backdropSelected?.image && bgImage && bgImageStatus === 'loaded' ? (
        <KonvaImage
          image={bgImage}
          x={0}
          y={0}
          width={stageWidth}
          height={stageHeight}
          imageSmoothingEnabled={true}
          pixelRatio={window.devicePixelRatio || 1}
        />
      ) : (
        <Rect
          x={0}
          y={0}
          width={stageWidth}
          height={stageHeight}
          fill={backdropSelected?.image && bgImageStatus === 'loading' ? "#f0f0f0" : "#ffffff"}
        />
      )}

      {/* Grid Lines with better styling */}
      {showGrid && (
        <Group>
          {/* Vertical lines */}
          {Array.from({ length: Math.floor(stageWidth / gridSize) + 1 }).map((_, i) => (
            <Rect
              key={`v-${i}`}
              x={i * gridSize}
              y={0}
              width={1}
              height={stageHeight}
              fill="rgba(0, 0, 0, 0.1)"
            />
          ))}
          {/* Horizontal lines */}
          {Array.from({ length: Math.floor(stageHeight / gridSize) + 1 }).map((_, i) => (
            <Rect
              key={`h-${i}`}
              x={0}
              y={i * gridSize}
              width={stageWidth}
              height={1}
              fill="rgba(0, 0, 0, 0.1)"
            />
          ))}
        </Group>
      )}

      {/* Render all sprites */}
      {sortedSprites.map((sprite) => (
        <SingleSprite
          key={sprite.idForStage}
          {...sprite}
          stageWidth={stageWidth}
          stageHeight={stageHeight}
          isSelected={selectedSpriteId === sprite.idForStage}
          onSpriteClick={handleSpriteClick}
          onSpriteDragEnd={handleSpriteDragEnd}
          onSpritePositionChange={handleSpritePositionChange}
        />
      ))}
    </Layer>
  );
};

export default MultiImageSprite;
export type { MultiImageSpriteProps };