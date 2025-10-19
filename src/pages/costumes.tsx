import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Edit,
  Palette,
  Eye,
  Settings,
} from "lucide-react";
import { useAppDispatch, useSelectedSprite } from "@/hooks/redux";
import { updateSpriteSelected } from "@/store/slices/spriteSlice";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import CostumeLibraryDialog from "@/components/CostumeLibraryDialog";
import { useI18n } from "@/contexts/i18nContext";
import { stopManager } from '@/utils/stopManager';

const CostumesPage = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const selectedSprite = useSelectedSprite();
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [costumeToDelete, setCostumeToDelete] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [containerSize, setContainerSize] = useState<{
    width: number;
    height: number;
  }>({ width: 800, height: 600 });
  const [baseScale, setBaseScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Edit name dialog state
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [editingName, setEditingName] = useState("");
  const [nameError, setNameError] = useState("");

  // Costume config states
  const [costumeConfigs, setCostumeConfigs] = useState<{ [key: string]: any }>(
    {}
  );

  // Helper function to get current costume config
  const getCurrentConfig = () => {
    if (!selectedSprite?.currentCostumes?.id) return {};

    // Priority: costume data > local state > defaults
    const costumeConfig = selectedSprite.currentCostumes;
    const localConfig = costumeConfigs[selectedSprite.currentCostumes.id] || {};

    return {
      scaleX: costumeConfig.scaleX || localConfig.scaleX || 1,
      scaleY: costumeConfig.scaleY || localConfig.scaleY || 1,
      rotation: costumeConfig.rotation || localConfig.rotation || 0,
      flipX:
        costumeConfig.flipX !== undefined
          ? costumeConfig.flipX
          : localConfig.flipX || false,
      flipY:
        costumeConfig.flipY !== undefined
          ? costumeConfig.flipY
          : localConfig.flipY || false,
      opacity:
        costumeConfig.opacity !== undefined
          ? costumeConfig.opacity
          : localConfig.opacity || 100,
      brightness:
        costumeConfig.brightness !== undefined
          ? costumeConfig.brightness
          : localConfig.brightness || 0,
      tint: costumeConfig.tint || localConfig.tint || "#ffffff",
      zIndex:
        costumeConfig.zIndex !== undefined
          ? costumeConfig.zIndex
          : localConfig.zIndex || 0,
      blendMode: costumeConfig.blendMode || localConfig.blendMode || "normal",
    };
  };

  // Helper function to update current costume config
  const updateCurrentConfig = (updates: any) => {
    stopManager.reset();
    if (!selectedSprite?.currentCostumes?.id) return;

    const newConfig = {
      ...getCurrentConfig(),
      ...updates,
    };

    // Update local state
    setCostumeConfigs((prev) => ({
      ...prev,
      [selectedSprite.currentCostumes.id]: newConfig,
    }));

    // Update costume in Redux store with new config
    const updatedCostumes = selectedSprite.costumes.map((costume) =>
      costume.id === selectedSprite.currentCostumes.id
        ? { ...costume, ...newConfig }
        : costume
    );

    const updatedCurrentCostume = {
      ...selectedSprite.currentCostumes,
      ...newConfig,
    };

    // Dispatch to Redux store
    dispatch(
      updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: {
          costumes: updatedCostumes,
          currentCostumes: updatedCurrentCostume,
        },
      })
    );

    // Update global position cache to sync with code tab and stageArea
    try {
      const cache = (window as any).__scratchPositionCache;
      if (cache && selectedSprite.idForStage) {
        const x = selectedSprite.x ?? 0;
        const y = selectedSprite.y ?? 0;
        const angle = selectedSprite.angle ?? 90;
        const size = selectedSprite.size ?? 100;
        cache.set(selectedSprite.idForStage, { x, y, angle, size });
      }
    } catch (error) {
      console.warn('Failed to update position cache:', error);
    }
  };

  // Calculate natural display size for different image types
  const calculateNaturalScale = (imgWidth: number, imgHeight: number) => {
    if (imgWidth <= 32 && imgHeight <= 32) {
      return 8;
    } else if (imgWidth <= 64 && imgHeight <= 64) {
      return 4;
    } else if (imgWidth <= 128 && imgHeight <= 128) {
      return 2;
    } else if (imgWidth <= 256 && imgHeight <= 256) {
      return 1.5;
    } else if (imgWidth <= 512 && imgHeight <= 512) {
      return 1;
    } else {
      return 0.6;
    }
  };

  // Get image rendering mode based on effective scale and image type
  const getImageRenderingMode = (
    effectiveScale: number,
    width?: number,
    height?: number
  ) => {
    if (
      width &&
      height &&
      (width <= 64 || height <= 64) &&
      effectiveScale > 1.5
    ) {
      return "pixelated";
    }
    return "auto";
  };

  // Handle image load to get dimensions and set natural scale
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.target as HTMLImageElement;
    const newDimensions = {
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
    setImageDimensions(newDimensions);

    const naturalScale = calculateNaturalScale(
      newDimensions.width,
      newDimensions.height
    );
    setBaseScale(naturalScale);
    setZoomLevel(100);
  };

  // Update container size when component mounts or resizes
  const updateContainerSize = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const newSize = {
        width: rect.width,
        height: rect.height,
      };

      setContainerSize((prevSize) => {
        if (
          prevSize.width !== newSize.width ||
          prevSize.height !== newSize.height
        ) {
          return newSize;
        }
        return prevSize;
      });
    }
  }, []);

  // Set up resize observer
  useEffect(() => {
    if (containerRef.current) {
      updateContainerSize();

      resizeObserverRef.current = new ResizeObserver(() => {
        updateContainerSize();
      });

      resizeObserverRef.current.observe(containerRef.current);

      return () => {
        if (resizeObserverRef.current) {
          resizeObserverRef.current.disconnect();
        }
      };
    }
  }, [updateContainerSize]);

  // Handle costume deletion
  const handleDeleteCostume = (index: number) => {
    setCostumeToDelete(index);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    stopManager.reset();
    if (selectedSprite && costumeToDelete !== null) {
      if (selectedSprite.costumes.length <= 1) {
        setDeleteConfirmOpen(false);
        setCostumeToDelete(null);
        return;
      }

      const newCostumes = selectedSprite.costumes.filter(
        (_, index) => index !== costumeToDelete
      );
      const isCurrentCostume =
        selectedSprite.currentCostumes.id ===
        selectedSprite.costumes[costumeToDelete].id;
      const updateData: any = { costumes: newCostumes };

      if (isCurrentCostume) {
        updateData.currentCostumes = newCostumes[0];
      }

      dispatch(
        updateSpriteSelected({
          id: selectedSprite.idForStage,
          update: updateData,
        })
      );

      // Update global position cache to sync with code tab and stageArea
      try {
        const cache = (window as any).__scratchPositionCache;
        if (cache && selectedSprite.idForStage) {
          const x = selectedSprite.x ?? 0;
          const y = selectedSprite.y ?? 0;
          const angle = selectedSprite.angle ?? 90;
          const size = selectedSprite.size ?? 100;
          cache.set(selectedSprite.idForStage, { x, y, angle, size });
        }
      } catch (error) {
        console.warn('Failed to update position cache:', error);
      }
    }

    setDeleteConfirmOpen(false);
    setCostumeToDelete(null);
  };

  // Handle costume selection
  const handleCostumeSelect = (costumeIndex: number) => {
    stopManager.reset();
    if (selectedSprite) {
      const newCostume = selectedSprite.costumes[costumeIndex];

      dispatch(
        updateSpriteSelected({
          id: selectedSprite.idForStage,
          update: {
            currentCostumes: newCostume,
          },
        })
      );

      // Update global position cache to sync with code tab and stageArea
      try {
        const cache = (window as any).__scratchPositionCache;
        if (cache && selectedSprite.idForStage) {
          const x = selectedSprite.x ?? 0;
          const y = selectedSprite.y ?? 0;
          const angle = selectedSprite.angle ?? 90;
          const size = selectedSprite.size ?? 100;
          cache.set(selectedSprite.idForStage, { x, y, angle, size });
        }
      } catch (error) {
        console.warn('Failed to update position cache:', error);
      }

      // Reset local config state to sync with new costume
      if (newCostume.id && costumeConfigs[newCostume.id]) {
        delete costumeConfigs[newCostume.id];
      }

      setZoomLevel(100);
      setBaseScale(1);
      setImageDimensions(null);
    }
  };

  // Handle zoom controls
  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 25, 400));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 25, 25));
  };

  const handleResetZoom = () => {
    setZoomLevel(100);
  };

  const handleFitToScreen = () => {
    if (imageDimensions && baseScale) {
      const availableWidth = containerSize.width - 128;
      const availableHeight = containerSize.height - 128;
      const displayWidth = imageDimensions.width * baseScale;
      const displayHeight = imageDimensions.height * baseScale;
      const scaleX = availableWidth / displayWidth;
      const scaleY = availableHeight / displayHeight;
      const fitScale = Math.min(scaleX, scaleY);
      const newZoomLevel = Math.max(Math.round(fitScale * 100), 25);
      setZoomLevel(newZoomLevel);
    }
  };

  const handleAddCostume = () => {
    setIsLibraryOpen(true);
  };

  // Edit name functionality
  const handleEditNameClick = () => {
    if (selectedSprite?.currentCostumes) {
      setEditingName(selectedSprite.currentCostumes.name || "costume1");
      setNameError("");
      setEditNameOpen(true);
    }
  };

  const handleSaveNameChange = () => {
    stopManager.reset();
    if (!selectedSprite) return;

    const trimmedName = editingName.trim();

    if (!trimmedName) {
      setNameError(t.costumes.nameCannotBeEmpty);
      return;
    }

    // Check if name already exists in other costumes
    const nameExists = selectedSprite.costumes.some(
      (costume) =>
        costume.id !== selectedSprite.currentCostumes.id &&
        costume.name.trim() === trimmedName
    );

    if (nameExists) {
      setNameError(t.costumes.costumeNameExists);
      return;
    }

    // Update the current costume name
    const updatedCostumes = selectedSprite.costumes.map((costume) =>
      costume.id === selectedSprite.currentCostumes.id
        ? { ...costume, name: trimmedName }
        : costume
    );

    const updatedCurrentCostume = {
      ...selectedSprite.currentCostumes,
      name: trimmedName,
    };

    dispatch(
      updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: {
          costumes: updatedCostumes,
          currentCostumes: updatedCurrentCostume,
        },
      })
    );

    // Update global position cache to sync with code tab and stageArea
    try {
      const cache = (window as any).__scratchPositionCache;
      if (cache && selectedSprite.idForStage) {
        const x = selectedSprite.x ?? 0;
        const y = selectedSprite.y ?? 0;
        const angle = selectedSprite.angle ?? 90;
        const size = selectedSprite.size ?? 100;
        cache.set(selectedSprite.idForStage, { x, y, angle, size });
      }
    } catch (error) {
      console.warn('Failed to update position cache:', error);
    }

    setEditNameOpen(false);
    setNameError("");
  };

  const handleCloseEditName = () => {
    setEditNameOpen(false);
    setNameError("");
    setEditingName("");
  };

  if (!selectedSprite) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 p-4">
        <p className="text-gray-500 text-lg">{t.costumes.noSpriteSelected}</p>
        <p className="text-gray-400 text-sm mt-2">
          {t.costumes.selectSprite}
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex bg-white w-full overflow-hidden">
      {/* Left Sidebar - Costume List with proper scrolling */}
      <div className="w-40 h-full bg-gray-50 border-r flex flex-col overflow-hidden">
        <ScrollArea className="h-full w-full">
          <div className="p-3 space-y-3 flex flex-col items-center">
            {selectedSprite.costumes.map((costume, index) => (
              <div key={index} className="relative w-24 flex-shrink-0">
                <div
                  onClick={() => handleCostumeSelect(index)}
                  className={`
                    w-full rounded-lg overflow-hidden cursor-pointer transition-all duration-200 transform
                    ${selectedSprite.currentCostumes.id === costume.id
                      ? "bg-[#4C97FF] border-2 border-[#4C97FF] shadow-lg"
                      : "bg-white border border-gray-300 hover:border-gray-400 hover:shadow-md"
                    }
                  `}
                >
                  {/* Delete button - positioned outside the card */}
                  {selectedSprite.costumes.length > 1 &&
                    selectedSprite.currentCostumes.id === costume.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCostume(index);
                        }}
                        className="absolute -top-2 -right-2 bg-[#4C97FF] text-white border border-white rounded-full p-1 shadow hover:bg-blue-400 cursor-pointer z-10"
                        title="Delete costume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                  {/* Image container */}
                  <div
                    className={`
                    flex justify-center items-center h-14 p-2
                    ${selectedSprite.currentCostumes.id === costume.id
                        ? "bg-white"
                        : "bg-white"
                      }
                  `}
                  >
                    <img
                      src={costume.url}
                      alt={costume.name}
                      className="h-full object-contain"
                    />
                  </div>

                  {/* Name container */}
                  <div
                    className={`
                    text-center text-sm font-semibold px-2 py-1
                    ${selectedSprite.currentCostumes.id === costume.id
                        ? "text-white bg-[#4C97FF]"
                        : "text-gray-700 bg-gray-50"
                      }
                  `}
                  >
                    {costume.name}
                  </div>
                </div>
              </div>
            ))}

            {/* Add New Costume Card - Now inside the scroll area */}
            <div
              onClick={handleAddCostume}
              className="w-24 flex-shrink-0 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 bg-white border border-gray-300 hover:border-gray-400 hover:shadow-md"
            >
              {/* Image container */}
              <div className="flex justify-center items-center h-14 p-2 bg-white">
                <div className="text-center text-gray-400">
                  <Plus className="w-6 h-6 mx-auto" />
                </div>
              </div>

              {/* Name container */}
              <div className="text-center text-sm font-semibold px-2 py-1 text-gray-700 bg-gray-50">
                {t.costumes.add}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Right Main Area - Current Costume Display */}
      <div className="flex-1 flex flex-col h-full overflow-auto bg-gray-50">
        {/* Enhanced Header with Tabs */}
        <div className="border-b bg-white flex-shrink-0">
          {/* Top Header */}
          <div className="p-2 md:p-4 border-b border-gray-100">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800 flex-shrink-0">
                  {t.costumes.costumeEditor}
                </h2>
                <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 min-w-0">
                  <span className="truncate">
                    {t.costumes.current}:{" "}
                    <strong>
                      {selectedSprite.currentCostumes.name || "costume1"}
                    </strong>
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleEditNameClick}
                    className="p-1 h-auto hover:bg-gray-100 rounded flex-shrink-0"
                    title="Edit costume name"
                  >
                    <Edit className="w-3 h-3 text-gray-500 hover:text-gray-700" />
                  </Button>
                </div>
              </div>

              {/* Image Info & Zoom Controls */}
              {selectedSprite.currentCostumes.id && (
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1 w-fit">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 25}
                      className="h-7 w-7 p-0"
                    >
                      <ZoomOut className="w-3 h-3" />
                    </Button>
                    <span className="text-xs font-medium min-w-8 text-center px-1">
                      {zoomLevel}%
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 400}
                      className="h-7 w-7 p-0"
                    >
                      <ZoomIn className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleResetZoom}
                      title="Reset to 100%"
                      className="h-7 w-7 p-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </Button>
                    <div className="w-px h-4 bg-gray-300 mx-1"></div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleFitToScreen}
                      disabled={!imageDimensions}
                      title="Fit to screen"
                      className="h-7 px-2 text-xs"
                    >
                      {t.costumes.fit}
                    </Button>
                    <div className="w-px h-4 bg-gray-300 mx-1"></div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        updateCurrentConfig({
                          scaleX: 1,
                          scaleY: 1,
                          rotation: 0,
                          flipX: false,
                          flipY: false,
                        })
                      }
                      disabled={!imageDimensions}
                      title="Reset transform"
                      className="h-7 px-2 text-xs"
                    >
                      {t.costumes.reset}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabs Navigation */}
          {selectedSprite.currentCostumes.id && (
            <Tabs defaultValue="transform" className="w-full">
              <TabsList className="w-full justify-start h-auto p-1 bg-gray-50 border-0 rounded-none overflow-x-auto">
                <TabsTrigger
                  value="transform"
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-white text-xs md:text-sm px-2 md:px-4 flex-shrink-0"
                >
                  <Settings className="w-3 h-3" />
                  <span className="hidden sm:inline">{t.costumes.transform}</span>
                  <span className="sm:hidden">Trans</span>
                </TabsTrigger>
                <TabsTrigger
                  value="effects"
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-white text-xs md:text-sm px-2 md:px-4 flex-shrink-0"
                >
                  <Palette className="w-3 h-3" />
                  <span className="hidden sm:inline">{t.costumes.effects}</span>
                  <span className="sm:hidden">FX</span>
                </TabsTrigger>
                <TabsTrigger
                  value="display"
                  className="flex items-center gap-1 md:gap-2 data-[state=active]:bg-white text-xs md:text-sm px-2 md:px-4 flex-shrink-0"
                >
                  <Eye className="w-3 h-3" />
                  <span className="hidden sm:inline">{t.costumes.display}</span>
                  <span className="sm:hidden">Disp</span>
                </TabsTrigger>
              </TabsList>

              {/* Transform Tab */}
              <TabsContent
                value="transform"
                className="mt-0 border-0 p-2 md:p-4 space-y-3 md:space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                  {/* Scale Controls */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.scale}
                    </Label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-gray-500 w-4">X</Label>
                        <Slider
                          value={[getCurrentConfig().scaleX * 100]}
                          onValueChange={(value) =>
                            updateCurrentConfig({ scaleX: value[0] / 100 })
                          }
                          max={300}
                          min={10}
                          step={5}
                          className="flex-1"
                        />
                        <span className="text-xs text-gray-500 w-8 text-right">
                          {Math.round(getCurrentConfig().scaleX * 100)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-gray-500 w-4">Y</Label>
                        <Slider
                          value={[getCurrentConfig().scaleY * 100]}
                          onValueChange={(value) =>
                            updateCurrentConfig({ scaleY: value[0] / 100 })
                          }
                          max={300}
                          min={10}
                          step={5}
                          className="flex-1"
                        />
                        <span className="text-xs text-gray-500 w-8 text-right">
                          {Math.round(getCurrentConfig().scaleY * 100)}%
                        </span>
                      </div>
                    </div>
                  </Card>

                  {/* Rotation Control */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.rotation}
                    </Label>
                    <div className="flex items-center gap-2 mb-2">
                      <Slider
                        value={[getCurrentConfig().rotation]}
                        onValueChange={(value) =>
                          updateCurrentConfig({ rotation: value[0] })
                        }
                        max={360}
                        min={-360}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-500 w-8 text-right">
                        {getCurrentConfig().rotation}°
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateCurrentConfig({ rotation: 0 })}
                      className="w-full h-6 md:h-7 text-xs"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      {t.costumes.reset}
                    </Button>
                  </Card>

                  {/* Flip Controls */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.flip}
                    </Label>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-gray-500">
                          {t.costumes.horizontal}
                        </Label>
                        <Switch
                          checked={getCurrentConfig().flipX}
                          onCheckedChange={(checked) =>
                            updateCurrentConfig({ flipX: checked })
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-gray-500">
                          {t.costumes.vertical}
                        </Label>
                        <Switch
                          checked={getCurrentConfig().flipY}
                          onCheckedChange={(checked) =>
                            updateCurrentConfig({ flipY: checked })
                          }
                        />
                      </div>
                    </div>
                  </Card>
                </div>
              </TabsContent>

              {/* Effects Tab */}
              <TabsContent
                value="effects"
                className="mt-0 border-0 p-2 md:p-4 space-y-3 md:space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {/* Opacity */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.opacity}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[getCurrentConfig().opacity]}
                        onValueChange={(value) =>
                          updateCurrentConfig({ opacity: value[0] })
                        }
                        max={100}
                        min={0}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-500 w-8 text-right">
                        {getCurrentConfig().opacity}%
                      </span>
                    </div>
                  </Card>

                  {/* Brightness */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.brightness}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[getCurrentConfig().brightness]}
                        onValueChange={(value) =>
                          updateCurrentConfig({ brightness: value[0] })
                        }
                        max={100}
                        min={-100}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-500 w-8 text-right">
                        {getCurrentConfig().brightness}
                      </span>
                    </div>
                  </Card>

                  {/* Tint */}
                  <Card className="p-2 md:p-3 sm:col-span-2 lg:col-span-1">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.tint}
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={getCurrentConfig().tint}
                        onChange={(e) =>
                          updateCurrentConfig({ tint: e.target.value })
                        }
                        className="w-7 h-7 md:w-8 md:h-8 rounded border cursor-pointer flex-shrink-0"
                      />
                      <Input
                        value={getCurrentConfig().tint}
                        onChange={(e) =>
                          updateCurrentConfig({ tint: e.target.value })
                        }
                        className="flex-1 h-7 md:h-8 text-xs"
                        placeholder="#ffffff"
                      />
                    </div>
                  </Card>
                </div>
              </TabsContent>

              {/* Display Tab */}
              <TabsContent
                value="display"
                className="mt-0 border-0 p-2 md:p-4 space-y-3 md:space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  {/* Z-Index */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.layer}
                    </Label>
                    <div className="flex items-center gap-2">
                      <Slider
                        value={[getCurrentConfig().zIndex]}
                        onValueChange={(value) =>
                          updateCurrentConfig({ zIndex: value[0] })
                        }
                        max={100}
                        min={-100}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-500 w-8 text-right">
                        {getCurrentConfig().zIndex}
                      </span>
                    </div>
                  </Card>

                  {/* Blend Mode */}
                  <Card className="p-2 md:p-3">
                    <Label className="text-xs font-semibold text-gray-700 mb-2 block">
                      {t.costumes.blendMode}
                    </Label>
                    <Select
                      value={getCurrentConfig().blendMode}
                      onValueChange={(value) =>
                        updateCurrentConfig({ blendMode: value })
                      }
                    >
                      <SelectTrigger className="h-7 md:h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">{t.costumes.normal}</SelectItem>
                        <SelectItem value="multiply">{t.costumes.multiply}</SelectItem>
                        <SelectItem value="screen">{t.costumes.screen}</SelectItem>
                        <SelectItem value="overlay">{t.costumes.overlay}</SelectItem>
                        <SelectItem value="soft-light">{t.costumes.softLight}</SelectItem>
                        <SelectItem value="hard-light">{t.costumes.hardLight}</SelectItem>
                        <SelectItem value="color-dodge">{t.costumes.colorDodge}</SelectItem>
                        <SelectItem value="color-burn">{t.costumes.colorBurn}</SelectItem>
                      </SelectContent>
                    </Select>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>

        {/* Main Display Area - Full height */}
        <div className="relative flex-1 min-h-[400px] overflow-hidden rounded-lg shadow-sm border-2 border-gray-200 p-4 m-2">
          <div className="absolute top-6 right-6 z-10">
            {imageDimensions && (
              <div className="text-xs text-gray-500 sm:text-right bg-white/80 backdrop-blur-sm rounded px-2 py-1 shadow-sm">
                <div>
                  {/* Display current size after transformations */}
                  {Math.round(imageDimensions.width * baseScale * (zoomLevel / 100) * getCurrentConfig().scaleX)}×
                  {Math.round(imageDimensions.height * baseScale * (zoomLevel / 100) * getCurrentConfig().scaleY)}px
                </div>
                <div className="text-[10px] opacity-75">
                  {t.costumes.original}: {imageDimensions.width}×{imageDimensions.height}px
                </div>
                <div className="text-[10px] opacity-75">
                  {imageDimensions.width <= 64
                    ? t.costumes.pixelArt
                    : imageDimensions.width <= 256
                      ? t.costumes.small
                      : imageDimensions.width <= 512
                        ? t.costumes.medium
                        : t.costumes.large}
                </div>
              </div>
            )}
          </div>
          <div
            ref={containerRef}
            className="h-full overflow-auto bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border-2 border-dashed border-blue-200 flex items-center justify-center"
          >
            {selectedSprite.currentCostumes.id ? (
              <div className="flex items-center justify-center p-8">
                <img
                  src={selectedSprite.currentCostumes.url}
                  alt={selectedSprite.name || "Current Costume"}
                  className="object-contain transition-all duration-300"
                  onLoad={handleImageLoad}
                  style={{
                    transform: `
                      scale(${baseScale *
                      (zoomLevel / 100) *
                      getCurrentConfig().scaleX
                      }, ${baseScale * (zoomLevel / 100) * getCurrentConfig().scaleY
                      })
                      rotate(${getCurrentConfig().rotation}deg)
                      scaleX(${getCurrentConfig().flipX ? -1 : 1})
                      scaleY(${getCurrentConfig().flipY ? -1 : 1})
                    `,
                    opacity: getCurrentConfig().opacity / 100,
                    maxWidth: "none",
                    maxHeight: "none",
                    width: "auto",
                    height: "auto",
                    imageRendering: getImageRenderingMode(
                      baseScale * (zoomLevel / 100),
                      imageDimensions?.width,
                      imageDimensions?.height
                    ),
                    filter:
                      [
                        `brightness(${100 + getCurrentConfig().brightness}%)`,
                        getCurrentConfig().tint !== "#ffffff"
                          ? `sepia(1) saturate(2) hue-rotate(${parseInt(getCurrentConfig().tint.slice(1), 16) %
                          360
                          }deg)`
                          : "",
                        ...(imageDimensions &&
                          imageDimensions.width > 64 &&
                          imageDimensions.height > 64
                          ? ["contrast(1.02)", "saturate(1.05)"]
                          : []),
                      ]
                        .filter(Boolean)
                        .join(" ") || "none",
                    mixBlendMode: getCurrentConfig().blendMode as any,
                    zIndex: getCurrentConfig().zIndex,
                  }}
                />
              </div>
            ) : (
              <div className="text-center text-gray-400">
                <div>
                  <div className="text-9xl mb-6">👕</div>
                  <p className="text-2xl font-medium">{t.costumes.noCostumeSelected}</p>
                  <p className="text-lg text-gray-500 mt-2">
                    {t.costumes.selectCostumeFromLeft}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Costume Library Dialog */}
      <CostumeLibraryDialog
        isOpen={isLibraryOpen}
        onOpenChange={setIsLibraryOpen}
      />

      {/* Edit Name Dialog */}
      <Dialog open={editNameOpen} onOpenChange={handleCloseEditName}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <div className="p-4">
            <DialogTitle className="text-lg font-semibold mb-4">
              {t.costumes.editCostumeName}
            </DialogTitle>

            <div className="space-y-4">
              <div>
                <Input
                  value={editingName}
                  onChange={(e) => {
                    setEditingName(e.target.value);
                    if (nameError) setNameError(""); // Clear error when typing
                  }}
                  placeholder={t.costumes.enterCostumeName}
                  className="w-full"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSaveNameChange();
                    } else if (e.key === "Escape") {
                      handleCloseEditName();
                    }
                  }}
                  autoFocus
                />
                {nameError && (
                  <p className="text-red-500 text-sm mt-2">{nameError}</p>
                )}
              </div>

              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={handleCloseEditName}>
                  {t.costumes.close}
                </Button>
                <Button onClick={handleSaveNameChange}>{t.costumes.save}</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <div className="text-center p-4">
            <div className="w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>

            <DialogTitle className="text-lg font-semibold mb-2">
              {t.costumes.deleteCostume}
            </DialogTitle>

            <p className="text-gray-600 mb-6">
              {t.costumes.deleteCostumeConfirm}
            </p>

            <div className="flex gap-3 justify-center">
              <DialogClose asChild>
                <Button variant="outline">{t.costumes.cancel}</Button>
              </DialogClose>
              <Button variant="destructive" onClick={confirmDelete}>
                {t.costumes.delete}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CostumesPage;
