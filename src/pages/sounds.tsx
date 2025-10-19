import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Trash2, Play, Pause, Volume2, Mic, Music } from 'lucide-react';
import { useAppDispatch, useSelectedSprite } from '@/hooks/redux';
import { updateSpriteSelected } from '@/store/slices/spriteSlice';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import SoundLibraryDialog from '@/components/SoundLibraryDialog';
import RecordSoundDialog from '@/components/RecordSoundDialog';
import { playSound } from '@/utils/audioManager';
import type { Sound } from '@/types';
import { useI18n } from '@/contexts/i18nContext';



const SoundsPage = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const selectedSprite = useSelectedSprite();
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isRecordingOpen, setIsRecordingOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [soundToDelete, setSoundToDelete] = useState<number | null>(null);
  const [playingSound, setPlayingSound] = useState<string | null>(null);
  const [addSoundPopoverOpen, setAddSoundPopoverOpen] = useState(false);

  // Handle sound deletion
  const handleDeleteSound = (index: number) => {
    setSoundToDelete(index);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = () => {
    if (selectedSprite && soundToDelete !== null) {
      const currentSounds = selectedSprite.sounds || [];

      // Don't delete if it's the only sound
      if (currentSounds.length <= 1) {
        setDeleteConfirmOpen(false);
        setSoundToDelete(null);
        return;
      }

      // Remove the sound from the array
      const newSounds = currentSounds.filter((_, index) => index !== soundToDelete);

      // If we deleted the current sound, switch to the first remaining one
      const isCurrentSound = selectedSprite.currentSound === currentSounds[soundToDelete];
      const updateData: any = { sounds: newSounds };

      if (isCurrentSound) {
        updateData.currentSound = newSounds[0];
      }

      dispatch(updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: updateData
      }));
    }

    setDeleteConfirmOpen(false);
    setSoundToDelete(null);
  };

  // Handle sound selection
  const handleSoundSelect = (sound: Sound) => {
    if (selectedSprite) {
      dispatch(updateSpriteSelected({
        id: selectedSprite.idForStage,
        update: {
          currentSound: sound
        }
      }));
    }
  };

  // Handle sound play/pause
  const handlePlaySound = async (sound: Sound, index: number) => {
    const soundKey = `${selectedSprite?.idForStage}-${index}`;

    if (playingSound === soundKey) {
      // Stop sound (we'll implement stop functionality)
      setPlayingSound(null);
    } else {
      try {
        setPlayingSound(soundKey);
        await playSound(sound.name, sound.url);
        // Reset playing state after sound ends
        setTimeout(() => {
          setPlayingSound(null);
        }, (sound.duration || 2) * 1000);
      } catch (error) {
        console.error('Failed to play sound:', error);
        setPlayingSound(null);
      }
    }
  };

  const handleAddSound = () => {
    setAddSoundPopoverOpen(false);
    setIsLibraryOpen(true);
  };

  const handleRecordSound = () => {
    setAddSoundPopoverOpen(false);
    setIsRecordingOpen(true);
  };

  if (!selectedSprite) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gray-50 p-4">
        <p className="text-gray-500 text-lg">{t.sounds.noSpriteSelected}</p>
        <p className="text-gray-400 text-sm mt-2">{t.sounds.selectSprite}</p>
      </div>
    );
  }

  // Get sounds from sprite
  const sounds = selectedSprite.sounds || [];

  return (
    <div className="h-full flex bg-white w-full">
      {/* Left Sidebar - Sound List */}
      <div className="w-40 bg-gray-50 border-r flex flex-col overflow-hidden">
        <ScrollArea className="h-full w-full">
          <div className="space-y-3 p-2 flex flex-col items-center">
            {sounds.map((sound, index) => {
              const isSelected = selectedSprite.currentSound?.url === sound.url;
              const soundKey = `${selectedSprite.idForStage}-${index}`;
              const isPlaying = playingSound === soundKey;

              return (
                <div key={index} className="relative w-24 flex-shrink-0">
                  <div
                    onClick={() => handleSoundSelect(sound)}
                    className={`
                      w-full rounded-lg overflow-hidden cursor-pointer transition-all duration-200 transform
                      ${isSelected
                        ? 'bg-[#4C97FF] border-2 border-[#4C97FF] shadow-lg'
                        : 'bg-white border border-gray-300 hover:border-gray-400 hover:shadow-md'
                      }
                    `}
                  >
                    {/* Delete button - positioned outside the card */}
                    {sounds.length > 1 && isSelected && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSound(index);
                        }}
                        className="absolute -top-2 -right-2 bg-[#4C97FF] text-white border border-white rounded-full p-1 shadow hover:bg-blue-400 cursor-pointer z-10"
                        title="Delete sound"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    {/* Sound icon container */}
                    <div className={`
                      flex justify-center items-center h-14 p-2 relative group
                      ${isSelected ? 'bg-white' : 'bg-white'}
                    `}>
                      {/* Default sound icon */}
                      <Volume2
                        className={`w-6 h-6 transition-opacity ${isPlaying ? 'opacity-0' : 'opacity-100'}`}
                        style={{ color: isSelected ? '#4C97FF' : '#6b7280' }}
                      />

                      {/* Play/Pause button on hover */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlaySound(sound, index);
                        }}
                        className={`
                          absolute inset-0 flex items-center justify-center
                          transition-opacity duration-200 hover:bg-gray-100 rounded
                          ${isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
                        `}
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 text-[#4C97FF]" />
                        ) : (
                          <Play className="w-5 h-5 text-[#4C97FF]" />
                        )}
                      </button>
                    </div>

                    {/* Name container */}
                    <div className={`
                      text-center text-xs font-semibold px-2 py-1 truncate
                      ${isSelected ? 'text-white bg-[#4C97FF]' : 'text-gray-700 bg-gray-50'}
                    `}>
                      {sound.name || `sound${index + 1}`}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Add New Sound Card with Popover */}
            <Popover open={addSoundPopoverOpen} onOpenChange={setAddSoundPopoverOpen}>
              <PopoverTrigger asChild>
                <div className="w-24 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 bg-white border border-gray-300 hover:border-gray-400 hover:shadow-md">
                  <div className="flex justify-center items-center h-14 p-2 bg-white">
                    <div className="text-center text-gray-400">
                      <Plus className="w-6 h-6 mx-auto" />
                    </div>
                  </div>
                  <div className="text-center text-xs font-semibold px-2 py-1 text-gray-700 bg-gray-50">
                    {t.sounds.addSound}
                  </div>
                </div>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-2" side="right" align="start">
                <div className="space-y-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={handleAddSound}
                  >
                    <Music className="w-4 h-4 mr-3 text-blue-500" />
                    {t.sounds.fromLibrary}
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    onClick={handleRecordSound}
                  >
                    <Mic className="w-4 h-4 mr-3 text-red-500" />
                    {t.sounds.recordSound}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </ScrollArea>
      </div>

      {/* Right Main Area - Current Sound Display */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b bg-white h-28">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">{t.sounds.soundEditor}</h2>
          <p className="text-gray-600">
            {t.sounds.currentSound}: <span className="font-medium">{selectedSprite.currentSound?.name || t.sounds.noSoundSelected}</span>
          </p>
        </div>

        {/* Main Display Area */}
        <div className="flex-1 flex items-center justify-center bg-gray-50 p-2">
          <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 w-full h-full flex flex-col">

            {/* Current Sound Display - Full container */}
            <div className="flex-1 flex flex-col items-center justify-center p-4">

              {/* Large display container */}
              <div className="flex-1 w-full bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg border-2 border-dashed border-pink-200 flex flex-col items-center justify-center min-h-[400px] relative">
                {/* Play button in top-right corner of the layout */}
                {selectedSprite.currentSound && (
                  <button
                    onClick={() => selectedSprite.currentSound && handlePlaySound(selectedSprite.currentSound, 0)}
                    className="absolute top-4 right-4 flex items-center justify-center bg-white bg-opacity-90 rounded-full w-12 h-12 hover:bg-opacity-100 transition-all duration-200 shadow-lg hover:shadow-xl z-10"
                  >
                    {playingSound === `${selectedSprite.idForStage}-0` ? (
                      <Pause className="w-5 h-5 text-pink-600" />
                    ) : (
                      <Play className="w-5 h-5 text-pink-600 ml-0.5" />
                    )}
                  </button>
                )}

                {selectedSprite.currentSound ? (
                  <div className="text-center">
                    {/* Sound Visualization */}
                    <div className="mb-8">
                      <Volume2 className="w-32 h-32 text-pink-400 mx-auto mb-4" />
                    </div>

                    {/* Sound Info */}
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-gray-800">{selectedSprite.currentSound.name}</h3>
                      <div className="flex justify-center space-x-6 text-sm text-gray-600">
                        <span>{t.sounds.format}: {selectedSprite.currentSound.format || 'WAV'}</span>
                        <span>{t.sounds.duration}: {selectedSprite.currentSound.duration || t.sounds.unknown}</span>
                      </div>
                    </div>

                    {/* Waveform visualization placeholder */}
                    <div className="mt-8 w-full max-w-md mx-auto">
                      <div className="h-16 bg-pink-200 rounded-lg flex items-end justify-center space-x-1 p-2">
                        {Array.from({ length: 20 }, (_, i) => (
                          <div
                            key={i}
                            className="bg-pink-400 rounded-sm transition-all duration-300"
                            style={{
                              height: `${Math.random() * 40 + 20}%`,
                              width: '3px',
                              animation: playingSound === `${selectedSprite.idForStage}-0`
                                ? `pulse ${0.5 + Math.random() * 0.5}s ease-in-out infinite`
                                : 'none'
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-400">
                    <div>
                      <Volume2 className="w-24 h-24 mx-auto mb-6 text-gray-300" />
                      <p className="text-2xl font-medium">{t.sounds.noSoundSelected}</p>
                      <p className="text-lg text-gray-500 mt-2">{t.sounds.selectSoundFromLeft}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sound Library Dialog */}
      <SoundLibraryDialog
        isOpen={isLibraryOpen}
        onOpenChange={setIsLibraryOpen}
      />

      {/* Record Sound Dialog */}
      <RecordSoundDialog
        isOpen={isRecordingOpen}
        onOpenChange={setIsRecordingOpen}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-md" showCloseButton={false}>
          <div className="text-center p-4">
            <div className="w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <Trash2 className="w-6 h-6 text-red-600" />
            </div>

            <DialogTitle className="text-lg font-semibold mb-2">
              {t.sounds.deleteSound}
            </DialogTitle>

            <p className="text-gray-600 mb-6">
              {t.sounds.deleteSoundConfirm}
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

export default SoundsPage;