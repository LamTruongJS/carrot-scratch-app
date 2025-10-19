import React, { useRef, useState, useEffect, useMemo } from "react";
import { Stage } from "react-konva";
import type { Stage as KonvaStage } from "konva/lib/Stage";

// Extend Window interface for position cache
declare global {
  interface Window {
    __scratchPositionCache?: Map<string, { x: number; y: number; angle: number; size: number }>;
  }
}
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Maximize2, X } from "lucide-react";
import { useI18n } from "@/contexts/i18nContext";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import SpriteLibraryDialog from "./SpriteLibraryDialog";
import SpriteCard from "./common/SpriteCard";
import {
  useAppDispatch,
  useBackdropOfStage,
  useSelectedSprite,
  useSpritesOfStage,
} from "@/hooks/redux";
import MultiImageSprite from "./characters/MultiImageSprite";
import { setSelectedSprite, updateSpriteSelected, addUploadedSprite, addSpriteToStage } from "@/store/slices/spriteSlice";
import { addUploadedBackdrop, addBackdropToStage, setSelectedBackdrop } from "@/store/slices/backdropSlice";
import BackdropLibraryDialog from "./BackdropLibraryDialog";
import BackdropCard from "./common/BackdropCard";
import AddItemDropdown from "./AddItemDropdown";
import ImageUploadDialog from "./ImageUploadDialog";
import { nanoid } from "nanoid";
import type { SpriteOfStage } from "@/types";
import { clampToStage } from "@/utils";
import { stopManager } from '@/utils/stopManager';

interface StageAreaProps {
  onSpriteClick?: (spriteId: string) => void;
  onPositionChange?: (x: number, y: number) => void;
  onAngleChange?: (angle: number) => void;
  onVisibilityChange?: (visible: boolean) => void;
  onFullscreen?: () => void;
  onNameChange?: (name: string) => void;
  onSpriteSelectionChange?: (sprite: SpriteOfStage) => void;
  onSpriteRemove?: (spriteId: string) => void;
  onSizeChange?: (size: number) => void;
  isFullscreen?: boolean;
  stageContainerRef: React.MutableRefObject<HTMLDivElement | null>;
  CodeControls?: React.ReactNode;
  isElectron?: boolean;
}

export const StageArea: React.FC<StageAreaProps> = ({
  onSpriteClick,
  onPositionChange,
  onAngleChange,
  onVisibilityChange,
  onFullscreen,
  onNameChange,
  onSizeChange,
  onSpriteSelectionChange,
  onSpriteRemove,
  isFullscreen,
  stageContainerRef,
  CodeControls,
}) => {
  const { t } = useI18n();
  const sprites = useSpritesOfStage();
  const backdrops = useBackdropOfStage();
  const selectedSprite = useSelectedSprite();
  // const selectedBackdrop = useSelectedBackdrop();
  const [isOpenSpriteDialog, setIsOpenSpriteDialog] = useState(false);
  const [isOpenBackdropDialog, setIsOpenBackdropDialog] = useState(false);
  const [isOpenSpriteUploadDialog, setIsOpenSpriteUploadDialog] = useState(false);
  const [isOpenBackdropUploadDialog, setIsOpenBackdropUploadDialog] = useState(false);
  const [tempX, setTempX] = useState(selectedSprite?.x || 0);
  const [tempY, setTempY] = useState(selectedSprite?.y || 0);
  const [tempAngle, setTempAngle] = useState(selectedSprite?.angle || 90);
  const [spriteName, setSpriteName] = useState("Sprite1");
  const [spriteSize, setSpriteSize] = useState(100);
  const askInputRef = useRef<HTMLInputElement | null>(null);
  // const [showMonitors, setShowMonitors] = useState({
  //   x: false,
  //   y: false,
  //   direction: false,
  //   costume: false,
  //   backdrop: false,
  //   size: false,
  //   volume: false,
  //   mousex: false,
  //   mousey: false,
  //   loudness: false,
  //   timer: false,
  //   year: false,
  //   month: false,
  //   date: false,
  //   day: false,
  //   hour: false,
  //   minute: false,
  //   second: false,
  // });

  const dispatch = useAppDispatch();

  const handleSpriteUpload = async (file: File, name: string) => {
    // Convert file to base64
    const base64Url = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });

    // Create a new sprite object
    const newSprite = {
      id: nanoid(),
      name: name,
      category: ['uploaded'],
      costumes: [{
        id: nanoid(),
        name: 'Costume1',
        url: base64Url,
        format: file.type,
      }],
      currentCostumes: {
        id: nanoid(),
        name: 'Costume1',
        url: base64Url,
        format: file.type,
      },
      sounds: [],
      currentSound: {
        id: nanoid(),
        name: '',
        url: '',
        duration: 0,
        format: '',
      },
      width: 0,
      height: 0,
    };

    // Add to sprite library
    dispatch(addUploadedSprite(newSprite));

    // Create sprite for stage
    const idForStage = nanoid();
    const tempSprite = {
      ...newSprite,
      idForStage,
      x: 0,
      y: 0,
      angle: 90,
      show: true,
      isMoving: false,
      visible: true,
      size: 100,
      effects: {
        color: 0,
        fisheye: 0,
        whirl: 0,
        pixelate: 0,
        mosaic: 0,
        brightness: 0,
        ghost: 0,
      },
      layer: 1,
      message: '',
      messageType: null,
      rotationStyle: 'all around' as const,
      backdrop: 'null',
      rotation: 0,
      screenX: 0,
      screenY: 0,
    };

    // Add to stage and select
    dispatch(addSpriteToStage(tempSprite));
    dispatch(setSelectedSprite(tempSprite));
  };

  const handleBackdropUpload = async (file: File, name: string) => {
    // Convert file to base64
    const base64Url = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });

    // Create a new backdrop object
    const newBackdrop = {
      id: nanoid(),
      name: name,
      image: base64Url,
      category: ['uploaded'],
    };

    // Add to backdrop library
    dispatch(addUploadedBackdrop(newBackdrop));

    // Create backdrop for stage
    const tempBackdrop = { ...newBackdrop, idForStage: nanoid() };

    // Add to stage and select
    dispatch(addBackdropToStage(tempBackdrop));
    dispatch(setSelectedBackdrop(tempBackdrop));
  };

  // const getMonitorValue = (key: string) => {
  //   const s = selectedSprite as any;
  //   switch (key) {
  //     case "x":
  //       return s?.x ?? 0;
  //     case "y":
  //       return s?.y ?? 0;
  //     case "direction":
  //       return s?.angle ?? 90;
  //     case "costume":
  //       return s?.currentCostumes?.name || "";
  //     case "backdrop":
  //       return selectedBackdrop?.name || ""; // fix hook usage
  //     case "size":
  //       return s?.size ?? 100;
  //     case "volume":
  //       return getVolume(); // use direct getter
  //     case "mousex":
  //       return (window as any).__scratchMouse?.x ?? 0;
  //     case "mousey":
  //       return (window as any).__scratchMouse?.y ?? 0;
  //     case "loudness":
  //       return getLoudness(); // use direct getter
  //     case "timer": {
  //       const start =
  //         (window as any).__scratchTimerStart ||
  //         ((window as any).__scratchTimerStart = Date.now());
  //       return Math.max(0, (Date.now() - start) / 1000).toFixed(2);
  //     }
  //     default: {
  //       const now = new Date();
  //       if (key === "year") return now.getFullYear();
  //       if (key === "month") return now.getMonth() + 1;
  //       if (key === "date") return now.getDate();
  //       if (key === "day") return now.getDay() || 7;
  //       if (key === "hour") return now.getHours();
  //       if (key === "minute") return now.getMinutes();
  //       if (key === "second") return now.getSeconds();
  //       return "";
  //     }
  //   }
  // };

  const normalizeScratchAngle = (angle: number): number => {
    let normalized = angle % 360;
    if (normalized > 180) {
      normalized -= 360;
    } else if (normalized <= -180) {
      normalized += 360;
    }
    return normalized;
  };

  useEffect(() => {
    if (selectedSprite) {
      setTempX(selectedSprite.x);
      setTempY(selectedSprite.y);
      setTempAngle(selectedSprite.angle || 90);
      setSpriteSize(selectedSprite.size);
      setSpriteName(selectedSprite.name || "Sprite1");
    }
  }, [selectedSprite]);

  useEffect(() => {
    if (sprites.length > 0 && !selectedSprite) {
      dispatch(setSelectedSprite(sprites[0]));
    }
  }, [sprites.length, selectedSprite]);

  const [stageWidth, setStageWidth] = useState(480);
  const [stageHeight, setStageHeight] = useState(360);
  const stageRef = useRef<KonvaStage>(null);

  const centerX = stageWidth / 2;
  const centerY = stageHeight / 2;

  // Update stage dimensions when container size changes
  useEffect(() => {
    const updateDimensions = () => {
      if (stageContainerRef.current && !isFullscreen) {
        const containerWidth = stageContainerRef.current.clientWidth;
        const containerHeight = stageContainerRef.current.clientHeight;

        const newWidth = Math.max(containerWidth - 20, 320); // Minimum 320px
        const newHeight = Math.max(containerHeight - 20, 240); // Minimum 240px

        setStageWidth(newWidth);
        setStageHeight(newHeight);
      }

      // In fullscreen, use fixed dimensions for consistent sprite positioning
      if (isFullscreen) {
        setStageWidth(480);
        setStageHeight(360);
      }
    };

    // Initial dimension update
    updateDimensions();

    // Create ResizeObserver to watch for container size changes (only in normal mode)
    const resizeObserver = new ResizeObserver(() => {
      updateDimensions();
    });

    if (stageContainerRef.current && !isFullscreen) {
      resizeObserver.observe(stageContainerRef.current);
    }

    // Cleanup observer on unmount
    return () => {
      resizeObserver.disconnect();
    };
  }, [isFullscreen]);

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;
    const handler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = -(e.clientY - rect.top - rect.height / 2);
      (window as any).__scratchMouse = { x: Math.round(x), y: Math.round(y) };
    };
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, [stageContainerRef]);

  // Handle sprite selection from sprite list
  const handleSpriteSelection = (sprite: SpriteOfStage) => {
    stopManager.reset();
    // Update Redux store
    dispatch(setSelectedSprite(sprite));

    // Notify parent component about sprite selection change
    if (onSpriteSelectionChange) {
      onSpriteSelectionChange(sprite);
    }
  };

  const handleSpriteClick = (spriteId: string) => {
    stopManager.reset();
    const clickedSprite = sprites.find(
      (sprite) => sprite.idForStage === spriteId
    );
    if (clickedSprite) {
      handleSpriteSelection(clickedSprite);
    }
    if (onSpriteClick) onSpriteClick(spriteId);
  };

  const handleSpriteDragEnd = (spriteId: string, x: number, y: number) => {
    stopManager.reset();

    // Find the dragged sprite
    const draggedSprite = sprites.find(
      (sprite) => sprite.idForStage === spriteId
    );

    if (draggedSprite) {
      const clamped = clampToStage(x, y);
      // Update Redux store with new position
      dispatch(updateSpriteSelected({
        id: spriteId,
        update: { x: clamped.x, y: clamped.y }
      }));

      // Update global position cache so motion starts from new drag position
      try {
        const angle = draggedSprite.angle || 90;
        const size = draggedSprite.size || 100;
        const cache = window.__scratchPositionCache;
        if (cache) {
          cache.set(spriteId, { x: clamped.x, y: clamped.y, angle, size });
        }
      } catch { }

      // Update local state for selected sprite
      if (selectedSprite && draggedSprite.idForStage === selectedSprite.idForStage) {
        setTempX(clamped.x);
        setTempY(clamped.y);

        if (onPositionChange) {
          onPositionChange(clamped.x, clamped.y);
        }
      }

      // No cache clearing needed; we've just written the latest position
    }
  };

  const handleSpritePositionChange = (
    spriteId: string,
    x: number,
    y: number
  ) => {
    stopManager.reset();
    const clamped = clampToStage(x, y);
    // Real-time position updates while dragging
    // Update Redux store with new position during drag
    dispatch(updateSpriteSelected({
      id: spriteId,
      update: { x: clamped.x, y: clamped.y }
    }));

    // Update global position cache live during drag
    try {
      const dragSprite = sprites.find((s) => s.idForStage === spriteId);
      const angle = dragSprite?.angle || 90;
      const size = dragSprite?.size || 100;
      const cache = window.__scratchPositionCache;
      if (cache) {
        cache.set(spriteId, { x: clamped.x, y: clamped.y, angle, size });
      }
    } catch { }

    // Update local state for selected sprite
    if (selectedSprite && selectedSprite.idForStage === spriteId) {
      setTempX(clamped.x);
      setTempY(clamped.y);
    }
  };

  // Scratch-compatible angle handling
  const handleAngleChange = (newAngle: number) => {
    // Allow any input, normalize on submit
    setTempAngle(newAngle);
  };

  const handleAngleSubmit = () => {
    stopManager.reset();
    if (selectedSprite) {
      const normalizedAngle = normalizeScratchAngle(tempAngle);

      // Update Redux store
      dispatch(updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: { angle: normalizedAngle }
      }));

      // Update global position cache with new angle (keep latest x/y)
      try {
        const cache = (window as any).__scratchPositionCache;
        if (cache) {
          const x = selectedSprite.x ?? 0;
          const y = selectedSprite.y ?? 0;
          const size = selectedSprite.size ?? 100;
          cache.set(selectedSprite.idForStage, { x, y, angle: normalizedAngle, size });
        }
      } catch { }

      setTempAngle(normalizedAngle); // Update display with normalized value

      if (onAngleChange) {
        onAngleChange(normalizedAngle);
      }
    }
  };

  const handleSizeChange = (newSize: number) => {
    stopManager.reset();
    if (selectedSprite) {
      // Update Redux store
      dispatch(updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: { size: newSize }
      }));

      setSpriteSize(newSize);

      if (onSizeChange) {
        onSizeChange(newSize);
      }
    }
  };

  // Transform sprites data for MultiImageSprite component
  const transformedSprites = useMemo(() => {
    return sprites.map((sprite) => {
      // Calculate screen position for each sprite
      const spriteScreenX = centerX + (sprite.x || 0);
      const spriteScreenY = centerY - (sprite.y || 0);

      // Calculate base size (convert từ percentage sang decimal)
      const baseSize = (sprite.size || 100) / 100;

      // No size scaling needed - CSS transform will handle the scaling
      const finalSize = baseSize;

      return {
        ...sprite,
        screenX: spriteScreenX,
        screenY: spriteScreenY,
        show: sprite.show !== false,
        draggable: true,
        opacity: sprite.opacity || 1,
        size: finalSize,
        rotation: sprite.rotation || 0,
        defaultWidth: sprite.defaultWidth || sprite.width || 64,
        defaultHeight: sprite.defaultHeight || sprite.height || 64,
      };
    });
  }, [sprites, centerX, centerY, selectedSprite]);

  const renderContentArea = () => (
    <div className="flex w-full h-64 sm:h-72 md:h-80 lg:h-96 flex-shrink-0">
      {/* Stage Area */}
      <div
        ref={stageContainerRef}
        className="flex-1 flex items-center justify-center bg-white border rounded-lg relative overflow-hidden min-w-0"
      >
        <div className="relative">
          <Stage width={stageWidth} height={stageHeight} ref={stageRef}>
            <MultiImageSprite
              sprites={transformedSprites}
              stageWidth={stageWidth}
              stageHeight={stageHeight}
              selectedSpriteId={selectedSprite?.idForStage || ""}
              showGrid={false}
              gridSize={20}
              onSpriteClick={handleSpriteClick}
              onSpriteDragEnd={handleSpriteDragEnd}
              onSpritePositionChange={handleSpritePositionChange}
            />
          </Stage>

          {/* Variable monitors overlay */}
          {/* <div className="absolute left-2 top-6 z-30 space-y-1 space-x-1 pointer-events-none">
            {Object.entries(showMonitors)
              .filter(([, v]) => v)
              .map(([k]) => (
                <div
                  key={k}
                  className="inline-flex items-center gap-2 bg-[#FF8C1A] text-white rounded px-2 py-1 text-[12px] font-medium shadow"
                  style={{ pointerEvents: "none" }}
                >
                  <span className="bg-white text-black rounded px-1 py-0.5">
                    {k}
                  </span>
                  <span>{String(getMonitorValue(k))}</span>
                </div>
              ))}
          </div> */}

          {/* Message Bubbles for ALL sprites */}
          {transformedSprites
            .filter((s) => s.visible !== false && s.message)
            .map((s) => {
              const spriteHeight = s.defaultHeight
                ? s.defaultHeight * (s.size || 1)
                : 64;
              const spriteWidth = s.defaultWidth
                ? s.defaultWidth * (s.size || 1)
                : 64;
              const bubbleY = s.screenY - spriteHeight / 2; // Position bubble above sprite
              const bubbleX = s.screenX - spriteWidth / 2; // Position bubble above sprite
              return (
                <MessageBubble
                  key={`bubble-${s.idForStage}`}
                  message={s.message}
                  messageType={s.messageType}
                  x={bubbleX}
                  y={bubbleY}
                  spriteW={
                    s.defaultWidth ? s.defaultWidth * (s.size || 1) : undefined
                  }
                  spriteH={spriteHeight}
                />
              );
            })}

          {/* Ask and wait input overlay (bottom-wide, styled like Scratch) */}
          {selectedSprite && (selectedSprite as any).isAsking && (
            <div
              className="absolute left-0 right-0 bottom-3 flex items-center justify-center px-4 z-30"
              style={{ pointerEvents: "auto" }}
            >
              <div className="relative w-full max-w-[92%] bg-white border border-gray-300 rounded-[24px] shadow-sm px-4 py-3">
                <input
                  ref={askInputRef}
                  type="text"
                  className="w-full pr-12 outline-none text-sm bg-transparent"
                  placeholder={
                    (selectedSprite as any).askQuestion || "Type your answer..."
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const root: any = window as any;
                      const resolver =
                        root.__askWaitResolvers?.[selectedSprite.idForStage];
                      if (resolver) {
                        resolver((e.target as HTMLInputElement).value);
                      }
                    }
                  }}
                />
                <Button
                  size="sm"
                  className="absolute top-1/2 -translate-y-1/2 right-3 rounded-full h-8 w-8 p-0 bg-[#7c4dff] hover:bg-[#6b3cff] text-white shadow"
                  onClick={() => {
                    const root: any = window as any;
                    const resolver =
                      root.__askWaitResolvers?.[selectedSprite.idForStage];
                    if (resolver) {
                      const val = askInputRef.current?.value || "";
                      resolver(val);
                    }
                  }}
                  title={t.ui.submit}
                >
                  ✓
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Fullscreen Button */}
        {!isFullscreen && (
          <Button
            size="sm"
            variant="outline"
            className="absolute bottom-2 right-2 md:bottom-4 md:right-4 bg-blue-500 hover:bg-blue-600 text-white border-blue-500 rounded-full w-8 h-8 md:w-10 md:h-10 p-0 shadow-lg"
            onClick={onFullscreen}
          >
            <Maximize2 className="w-3 h-3 md:w-4 md:h-4" />
          </Button>
        )}
      </div>
    </div>
  );

  const renderFullscreenArea = () => {
    // Calculate scale based on screen size
    const maxWidth = window.innerWidth * 0.9;
    const maxHeight = window.innerHeight * 0.85;
    const scaleX = maxWidth / stageWidth;
    const scaleY = maxHeight / stageHeight;
    const scale = Math.min(scaleX, scaleY);

    return (
      <div className="relative h-full w-full flex items-center justify-center bg-gray-900 p-4">
        {/* Fullscreen Stage Area */}
        <div
          ref={stageContainerRef}
          className="flex items-center justify-center bg-white rounded-lg shadow-2xl border-2 border-gray-300 overflow-hidden"
          style={{
            width: stageWidth,
            height: stageHeight,
            transform: `scale(${scale})`,
            transformOrigin: "center center",
          }}
        >
          <div className="relative">
            <Stage width={stageWidth} height={stageHeight} ref={stageRef}>
              <MultiImageSprite
                sprites={transformedSprites}
                stageWidth={stageWidth}
                stageHeight={stageHeight}
                selectedSpriteId={selectedSprite?.idForStage || ""}
                showGrid={false}
                gridSize={20}
                onSpriteClick={handleSpriteClick}
                onSpriteDragEnd={handleSpriteDragEnd}
                onSpritePositionChange={handleSpritePositionChange}
              />
            </Stage>

            {/* <div className="absolute left-2 top-6 z-30 space-y-1 space-x-1 pointer-events-none">
              {Object.entries(showMonitors)
                .filter(([, v]) => v)
                .map(([k]) => (
                  <div
                    key={k}
                    className="inline-flex items-center gap-2 bg-[#FF8C1A] text-white rounded px-2 py-1 text-[12px] font-medium shadow"
                    style={{ pointerEvents: "none" }}
                  >
                    <span className="bg-white text-black rounded px-1 py-0.5">
                      {k}
                    </span>
                    <span>{String(getMonitorValue(k))}</span>
                  </div>
                ))}
            </div> */}

            {/* Message Bubbles for ALL sprites */}
            {transformedSprites
              .filter((s) => s.visible !== false && s.message)
              .map((s) => {
                const spriteHeight = s.defaultHeight
                  ? s.defaultHeight * (s.size || 1)
                  : 64;
                const spriteWidth = s.defaultWidth
                  ? s.defaultWidth * (s.size || 1)
                  : 64;
                const bubbleY = s.screenY - spriteHeight / 2; // Position bubble above sprite
                const bubbleX = s.screenX - spriteWidth / 2; // Position bubble above sprite
                return (
                  <MessageBubble
                    key={`bubble-${s.idForStage}`}
                    message={s.message}
                    messageType={s.messageType}
                    x={bubbleX}
                    y={bubbleY}
                    spriteW={
                      s.defaultWidth
                        ? s.defaultWidth * (s.size || 1)
                        : undefined
                    }
                    spriteH={spriteHeight}
                  />
                );
              })}

            {/* Ask and wait input overlay (bottom-wide, styled like Scratch) */}
            {selectedSprite && (selectedSprite as any).isAsking && (
              <div
                className="absolute left-0 right-0 bottom-3 flex items-center justify-center px-4 z-30"
                style={{ pointerEvents: "auto" }}
              >
                <div className="relative w-full max-w-[92%] bg-white border border-gray-300 rounded-[24px] shadow-sm px-4 py-3">
                  <input
                    ref={askInputRef}
                    type="text"
                    className="w-full pr-12 outline-none text-sm bg-transparent"
                    placeholder={
                      (selectedSprite as any).askQuestion ||
                      "Type your answer..."
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const root: any = window as any;
                        const resolver =
                          root.__askWaitResolvers?.[selectedSprite.idForStage];
                        if (resolver) {
                          resolver((e.target as HTMLInputElement).value);
                        }
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    className="absolute top-1/2 -translate-y-1/2 right-3 rounded-full h-8 w-8 p-0 bg-[#7c4dff] hover:bg-[#6b3cff] text-white shadow"
                    onClick={() => {
                      const root: any = window as any;
                      const resolver =
                        root.__askWaitResolvers?.[selectedSprite.idForStage];
                      if (resolver) {
                        const val = askInputRef.current?.value || "";
                        resolver(val);
                      }
                    }}
                    title={t.ui.submit}
                  >
                    ✓
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Exit Fullscreen Button */}
        <Button
          size="sm"
          variant="outline"
          className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white border-red-500 rounded-full w-10 h-10 p-0 shadow-lg"
          onClick={() => onFullscreen?.()}
          title={t.common.close}
        >
          <X className="w-4 h-4" />
        </Button>

        {/* Stage Info Overlay */}
        <div className="absolute top-4 left-4 bg-black/60 text-white text-sm px-3 py-2 rounded-lg backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <div>
              {t.sprite.stage}: {stageWidth}×{stageHeight}
            </div>
            <div className="w-px h-4 bg-white/30"></div>
            <div>{selectedSprite?.name || t.ui.noSprite}</div>
            {selectedSprite && (
              <>
                <div className="w-px h-4 bg-white/30"></div>
                <div>
                  x:{Math.round(selectedSprite.x)} y:
                  {Math.round(selectedSprite.y)}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Stage Controls */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-black/60 rounded-lg backdrop-blur-sm">
          {CodeControls}
        </div>

        {/* Quick Controls Overlay */}
        {selectedSprite && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-lg backdrop-blur-sm">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span>{t.sprite.show}:</span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-6 h-6 p-0 text-white hover:bg-white/20"
                  onClick={() => {
                    stopManager.reset();
                    const newVisibility = !selectedSprite.visible;
                    dispatch(updateSpriteSelected({
                      id: selectedSprite.idForStage,
                      update: { visible: newVisibility, show: newVisibility }
                    }));
                    onVisibilityChange?.(newVisibility);
                  }}
                >
                  {selectedSprite.visible ? (
                    <Eye className="w-3 h-3" />
                  ) : (
                    <EyeOff className="w-3 h-3" />
                  )}
                </Button>
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <div>
                {t.sprite.size}: {selectedSprite.size}%
              </div>
              <div className="w-px h-4 bg-white/30"></div>
              <div>
                {t.sprite.direction}: {Math.round(selectedSprite.angle || 90)}°
              </div>
              {selectedSprite.isMoving && (
                <>
                  <div className="w-px h-4 bg-white/30"></div>
                  <div className="text-green-400 flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    {t.sprite.running}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isFullscreen) {
    return <div className="fixed inset-0 z-50">{renderFullscreenArea()}</div>;
  }

  if (!selectedSprite) {
    return (
      <div className="h-full flex flex-col items-center justify-center">
        <p className="text-gray-500 mb-4">{t.ui.noSpriteSelected}</p>
        <Button onClick={() => setIsOpenSpriteDialog(true)}>{t.ui.addSprite}</Button>
        <SpriteLibraryDialog
          isOpen={isOpenSpriteDialog}
          onOpenChange={setIsOpenSpriteDialog}
        />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-2 md:gap-3">
      {/* Top Controls */}
      <div className="flex flex-col gap-2 md:gap-3 rounded-lg border bg-white flex-shrink-0">
        {/* Mobile: Stack vertically, Desktop: Side by side */}
        <div className="flex flex-col sm:flex-row gap-3 p-2 md:p-3 rounded-lg transition-colors">
          {/* Name Section */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <div
              title={
                selectedSprite?.visible ? t.sprite.visible : t.sprite.hidden
              }
              className={`text-xs md:text-sm font-medium flex items-center gap-1 flex-shrink-0 ${selectedSprite?.visible ? "text-green-500" : "text-gray-600"
                }`}
            >
              {t.sprite.name}:
            </div>
            <Input
              value={spriteName}
              onChange={(e) => setSpriteName(e.target.value)}
              onBlur={(e) => {
                if (selectedSprite) {
                  dispatch(
                    updateSpriteSelected({
                      id: selectedSprite.idForStage,
                      update: { name: e.target.value },
                    })
                  );
                  onNameChange?.(e.target.value);
                }
              }}
              className="flex-1 min-w-0 text-xs h-8"
            />
          </div>

          {/* Position Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-600">x:</span>
              <Input
                type="number"
                value={Math.round(tempX)}
                onChange={(e) => setTempX(Number(e.target.value))}
                onBlur={() => {
                  if (selectedSprite) {
                    stopManager.reset();
                    const c = clampToStage(tempX, selectedSprite?.y || 0);
                    dispatch(
                      updateSpriteSelected({
                        id: selectedSprite.idForStage,
                        update: { x: c.x },
                      })
                    );
                    setTempX(c.x);
                    onPositionChange?.(c.x, c.y);
                    try {
                      const cache = window.__scratchPositionCache;
                      if (cache) {
                        const angle = selectedSprite.angle || 90;
                        const size = selectedSprite.size || 100;
                        cache.set(selectedSprite.idForStage, {
                          x: c.x,
                          y: c.y,
                          angle,
                          size,
                        });
                      }
                    } catch { }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && selectedSprite) {
                    stopManager.reset();
                    const c = clampToStage(tempX, selectedSprite?.y || 0);
                    dispatch(
                      updateSpriteSelected({
                        id: selectedSprite.idForStage,
                        update: { x: c.x },
                      })
                    );
                    setTempX(c.x);
                    onPositionChange?.(c.x, c.y);
                    try {
                      const cache = window.__scratchPositionCache;
                      if (cache) {
                        const angle = selectedSprite.angle || 90;
                        const size = selectedSprite.size || 100;
                        cache.set(selectedSprite.idForStage, {
                          x: c.x,
                          y: c.y,
                          angle,
                          size,
                        });
                      }
                    } catch { }
                  }
                }}
                className="w-12 sm:w-16 text-xs h-8"
              />
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-600">y:</span>
              <Input
                type="number"
                value={Math.round(tempY)}
                onChange={(e) => setTempY(Number(e.target.value))}
                onBlur={() => {
                  if (selectedSprite) {
                    stopManager.reset();
                    const c = clampToStage(selectedSprite?.x || 0, tempY);
                    dispatch(
                      updateSpriteSelected({
                        id: selectedSprite.idForStage,
                        update: { y: c.y },
                      })
                    );
                    setTempY(c.y);
                    onPositionChange?.(c.x, c.y);
                    try {
                      const cache = window.__scratchPositionCache;
                      if (cache) {
                        const angle = selectedSprite.angle || 90;
                        const size = selectedSprite.size || 100;
                        cache.set(selectedSprite.idForStage, {
                          x: c.x,
                          y: c.y,
                          angle,
                          size,
                        });
                      }
                    } catch { }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && selectedSprite) {
                    stopManager.reset();
                    const c = clampToStage(selectedSprite?.x || 0, tempY);
                    dispatch(
                      updateSpriteSelected({
                        id: selectedSprite.idForStage,
                        update: { y: c.y },
                      })
                    );
                    setTempY(c.y);
                    onPositionChange?.(c.x, c.y);
                    try {
                      const cache = window.__scratchPositionCache;
                      if (cache) {
                        const angle = selectedSprite.angle || 90;
                        const size = selectedSprite.size || 100;
                        cache.set(selectedSprite.idForStage, {
                          x: c.x,
                          y: c.y,
                          angle,
                          size,
                        });
                      }
                    } catch { }
                  }
                }}
                className="w-12 sm:w-16 text-xs h-8"
              />
            </div>
          </div>
        </div>

        {/* Second Row Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-2 md:p-3 pt-0 md:pt-0 rounded-lg transition-colors">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">{t.sprite.show}:</span>
              <Button
                size="sm"
                variant="outline"
                className="flex items-center w-8 h-8 p-0"
                onClick={() => {
                  if (selectedSprite) {
                    stopManager.reset();
                    const newVisibility = !selectedSprite.visible;
                    dispatch(
                      updateSpriteSelected({
                        id: selectedSprite.idForStage,
                        update: { visible: newVisibility, show: newVisibility },
                      })
                    );
                    onVisibilityChange?.(newVisibility);
                  }
                }}
              >
                {selectedSprite?.visible ? (
                  <Eye className="w-3 h-3 md:w-4 md:h-4" />
                ) : (
                  <EyeOff className="w-3 h-3 md:w-4 md:h-4" />
                )}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">{t.sprite.size}:</span>
              <Input
                type="number"
                value={spriteSize}
                onChange={(e) => setSpriteSize(Number(e.target.value))}
                onBlur={(e) => {
                  const newSize = Number(e.target.value);
                  handleSizeChange(newSize);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const newSize = Number(
                      (e.target as HTMLInputElement).value
                    );
                    handleSizeChange(newSize);
                  }
                }}
                min="10"
                max="200"
                className="w-12 sm:w-16 text-xs h-8"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-600">
                {t.sprite.direction}:
              </span>
              <Input
                type="number"
                value={Math.round(tempAngle)}
                onChange={(e) => handleAngleChange(Number(e.target.value))}
                onBlur={handleAngleSubmit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAngleSubmit();
                  }
                }}
                step="1"
                className="w-12 sm:w-16 text-xs h-8"
                title={`Scratch direction: 0°=up, 90°=right, ±180°=down, -90°=left`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {renderContentArea()}

      <div className="flex-1 flex flex-col gap-2 md:gap-3 min-h-0">
        {/* Sprite List */}
        <div className="w-full flex flex-col gap-2 p-2 md:p-3 bg-white rounded-lg">
          <div className="flex items-center justify-between">
            <div className="text-xs md:text-sm font-medium">
              {t.sprite.sprites} ({sprites.length})
            </div>
            <AddItemDropdown
              type="sprite"
              onLibraryClick={() => setIsOpenSpriteDialog(true)}
              onUploadClick={() => setIsOpenSpriteUploadDialog(true)}
            />
          </div>

          {/* Scrollable Sprite Container */}
          <ScrollArea className="min-h-24 max-h-48 h-full w-full overflow-y-auto">
            <div className="flex gap-1 md:gap-2 pt-1 md:pt-2 flex-wrap min-w-0">
              {sprites.map((sprite) => (
                <div key={sprite.idForStage} className="relative flex-shrink-0">
                  <SpriteCard
                    sprite={sprite}
                    isSelected={
                      selectedSprite?.idForStage === sprite.idForStage
                    }
                    onClick={() => handleSpriteSelection(sprite)}
                    onRemove={onSpriteRemove}
                  />
                </div>
              ))}
              {sprites.length === 0 && (
                <div className="text-xs md:text-sm text-gray-500 py-4">
                  {t.sprite.noSpritesYet}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Stage List */}
        <div className="w-full flex flex-col gap-1 bg-white rounded-lg p-2 md:p-3 min-w-0">
          <div className="flex items-center justify-between">
            <div className="text-xs md:text-sm font-medium">
              {t.sprite.stage}
            </div>
            {/* Add Button */}
            <AddItemDropdown
              type="backdrop"
              onLibraryClick={() => setIsOpenBackdropDialog(true)}
              onUploadClick={() => setIsOpenBackdropUploadDialog(true)}
            />
          </div>

          {/* Scrollable Stage Container */}
          {!!backdrops.length && (
            <div className="w-full overflow-hidden relative p-2">
              <Carousel className="w-full" opts={{ slidesToScroll: 1, align: 'start', containScroll: 'trimSnaps' }}>
                <CarouselContent className="-ml-1 md:-ml-2">
                  {backdrops.map((backdrop) => (
                    <div
                      key={backdrop.idForStage}
                      className="pl-1 md:pl-2 basis-1/2 sm:basis-1/3 md:basis-1/4 min-w-0 flex-shrink-0 max-w-[100px] md:max-w-[120px]"
                    >
                      <BackdropCard backdrop={backdrop} />
                    </div>
                  ))}
                </CarouselContent>
                {backdrops.length > 4 && (
                  <>
                    <CarouselPrevious className="absolute -left-1 md:-left-2 top-1/2 -translate-y-1/2 h-6 w-6 md:h-8 md:w-8 disabled:invisible" />
                    <CarouselNext className="absolute -right-1 md:-right-2 top-1/2 -translate-y-1/2 h-6 w-6 md:h-8 md:w-8 disabled:invisible" />
                  </>
                )}
              </Carousel>
            </div>
          )}
        </div>
      </div>

      {/* Variable toggles */}
      {/*   <div className="px-2 py-2 border-t">
        <div className="text-[11px] mb-1 text-gray-500">{t.sprite.variables}</div>
        <div className="grid grid-cols-3 gap-1 text-[11px]">
          {monitorLabels.map(([k, label]) => (
            <label
              key={k}
              className="inline-flex items-center gap-1 cursor-pointer select-none"
            >
              <input
                type="checkbox"
                checked={(showMonitors as any)[k]}
                onChange={(e) =>
                  setShowMonitors((prev) => ({
                    ...prev,
                    [k]: e.target.checked,
                  }))
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      */}

      <SpriteLibraryDialog
        isOpen={isOpenSpriteDialog}
        onOpenChange={setIsOpenSpriteDialog}
      />
      <BackdropLibraryDialog
        isOpen={isOpenBackdropDialog}
        onOpenChange={setIsOpenBackdropDialog}
      />

      <ImageUploadDialog
        isOpen={isOpenSpriteUploadDialog}
        onOpenChange={setIsOpenSpriteUploadDialog}
        onImageUpload={handleSpriteUpload}
        type="sprite"
      />

      <ImageUploadDialog
        isOpen={isOpenBackdropUploadDialog}
        onOpenChange={setIsOpenBackdropUploadDialog}
        onImageUpload={handleBackdropUpload}
        type="backdrop"
      />
    </div>
  );
};
