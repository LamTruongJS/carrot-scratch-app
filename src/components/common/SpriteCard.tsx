import React, { useState, useRef } from 'react';
import { Trash2, UndoDot } from 'lucide-react';
import type { SpriteOfStage } from '@/types';
import { useAppDispatch, useSelectedSprite, useSpritesOfStage } from '@/hooks/redux';
import { removeSpriteFromStage, setSelectedSprite } from '@/store/slices/spriteSlice';
import { Dialog, DialogTrigger, DialogContent, DialogClose } from '@/components/ui/dialog';
import { useI18n } from '@/contexts/i18nContext';

interface SpriteCardProps {
  sprite: SpriteOfStage;
  isSelected?: boolean;
  onClick?: () => void;
  onRemove?: (spriteId: string) => void;
}

const SpriteCard: React.FC<SpriteCardProps> = ({
  sprite,
  isSelected: propIsSelected,
  onClick,
  onRemove,

}) => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const sprites = useSpritesOfStage();
  const spriteSelected = useSelectedSprite();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogPos, setDialogPos] = useState({ top: 0, left: 0 });
  const spriteCardRef = useRef<HTMLDivElement>(null);
  // Use prop isSelected if provided, otherwise fall back to Redux state
  const isSelected = propIsSelected !== undefined
    ? propIsSelected
    : spriteSelected && spriteSelected.idForStage === sprite.idForStage;

  const openDialog = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card selection when opening dialog
    if (spriteCardRef.current) {
      const rect = spriteCardRef.current.getBoundingClientRect();
      setDialogPos({
        top: rect.top,
        left: rect.left,
      });
    }
    setIsDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (sprites.length >= 2) {
      const currentSpriteIndex = sprites.findIndex(s => s.idForStage === sprite.idForStage);
      const isCurrentlySelected = spriteSelected?.idForStage === sprite.idForStage;

      if (isCurrentlySelected) {
        let nextSelectedSprite: SpriteOfStage | null = null;

        if (currentSpriteIndex > 0) {
          nextSelectedSprite = sprites[currentSpriteIndex - 1];
        }
        else if (currentSpriteIndex < sprites.length - 1) {
          nextSelectedSprite = sprites[currentSpriteIndex + 1];
        }

        if (nextSelectedSprite) {
          dispatch(setSelectedSprite(nextSelectedSprite));

          if (onClick) {
            setTimeout(() => {
              onClick();
            }, 0);
          }
        }
      }

      setTimeout(() => {
        if (onRemove) {
          onRemove(sprite.idForStage);
        } else {
          dispatch(removeSpriteFromStage(sprite.idForStage));
        }
      }, 10);

      setIsDialogOpen(false);
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else {
      dispatch(setSelectedSprite(sprite));
    }
  };

  return (
    <div className="relative w-18" ref={spriteCardRef}>
      <div
        onClick={handleCardClick}
        className={`
          w-18 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 ease-in-out transform
          ${isSelected
            ? 'bg-[#4C97FF] border-2 border-[#4C97FF] shadow-lg'
            : 'bg-white border border-gray-300 hover:border-gray-400 hover:shadow-md'
          }
        `}
        title={sprite.name}
      >
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {isSelected && sprites.length > 1 && (
            <DialogTrigger asChild>
              <button
                onClick={openDialog}
                className="absolute -top-2 -right-2 bg-[#4C97FF] text-white border border-white rounded-full p-1 shadow hover:bg-blue-400 cursor-pointer z-10"
                aria-label={t.common.delete}
                disabled={sprites.length < 2}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </DialogTrigger>
          )}

          <DialogContent
            showCloseButton={false}
            className="!absolute !p-0 !border-none !bg-transparent !shadow-none z-50"
            style={{
              top: `${dialogPos.top}px`,
              left: `${dialogPos.left}px`,
            }}
          >
            <div className="relative bg-violet-600 rounded-xl text-white p-4 w-[240px] shadow-lg">
              <div
                className="absolute right-[-10px] w-0 h-0 border-l-[10px] border-l-violet-600 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent"
                style={{ top: `50%`, transform: 'translateY(-50%)' }}
              />

              <div className="text-base font-semibold text-center px-2">
                Are you sure you want to delete this sprite?
              </div>

              <div className="flex justify-center gap-4 mt-4 px-2 pb-1">
                <button
                  onClick={handleDeleteConfirm}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-violet-600 font-semibold rounded-full hover:bg-gray-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                  yes
                </button>
                <DialogClose asChild>
                  <button className="flex items-center gap-2 px-4 py-2 bg-white text-violet-600 font-semibold rounded-full hover:bg-gray-100 transition">
                    <UndoDot className="w-4 h-4" /> no
                  </button>
                </DialogClose>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Image container */}
        <div className={`
          flex justify-center items-center h-14 p-2
          ${isSelected ? 'bg-white' : 'bg-white'}
        `}>
          <img src={sprite.currentCostumes.url} alt={sprite.name} className="h-full object-contain" />
        </div>

        {/* Name container */}
        <div className={`
          text-center text-sm font-semibold px-2 truncate
          ${isSelected ? 'text-white bg-[#4C97FF]' : 'text-gray-700 bg-gray-50'}
        `}
        >
          {sprite.name}
        </div>
      </div>
    </div>
  );
};

export default SpriteCard;