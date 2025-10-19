import React, { useEffect, useRef, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Search, Play, Pause, Volume2 } from 'lucide-react';
import { useAppDispatch, useSelectedSprite } from "@/hooks/redux";
import { updateSpriteSelected } from "@/store/slices/spriteSlice";
import { playSound } from '@/utils/audioManager';
// Import sound data and tags
import soundsPrimary from '@/lib/sounds.json';
import soundsBackup from '@/lib/sounds-default.json';
import { checkDataFolderExistsRenderer } from '@/utils/assetUrl';
import soundTags from '@/lib/sound-tags';
import type { SoundsTransform } from "@/types";
import { nanoid } from "nanoid";
import { resolveAssetUrl } from '@/utils/assetUrl';
import { useI18n } from '@/contexts/i18nContext';



interface Category {
    id: string;
    label: string;
    intlLabel?: {
        defaultMessage: string;
        description: string;
        id: string;
    } | null;
}

interface SoundLibraryDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const SoundLibraryDialog: React.FC<SoundLibraryDialogProps> = ({ isOpen, onOpenChange }) => {
    const { t, language } = useI18n();
    const [categories, setCategories] = useState<Category[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeCategory, setActiveCategory] = useState<string>('all');
    const [playingSound, setPlayingSound] = useState<string | null>(null);
    const [playedSounds, setPlayedSounds] = useState<Set<string>>(new Set()); // Track which sounds have been played
    const [sounds, setSounds] = useState<SoundsTransform[]>([]);
    const playTimeoutRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

    const dispatch = useAppDispatch();
    const selectedSprite = useSelectedSprite();

    // Load sounds and categories on mount
    useEffect(() => {
        const init = async () => {
            try {
                const first = (soundsPrimary as any[])[0];
                const probe = first?.md5ext || 'probe.wav';
                const exists = await checkDataFolderExistsRenderer({ type: 'sounds', filename: probe });
                setSounds((exists ? soundsPrimary : soundsBackup) as SoundsTransform[]);
            } catch {
                setSounds((soundsBackup as unknown) as SoundsTransform[]);
            }
        };
        init();

        // Setup categories from sound tags
        const newTags = [
            { id: 'all', label: t.ui.all, intlLabel: null },
            ...soundTags.map((tag) => ({
                id: tag.tag.toLowerCase(),
                label: language === 'vi' ? tag.intlLabel.defaultMessageVi : tag.intlLabel.defaultMessage,
                intlLabel: tag.intlLabel,
            })),
        ];
        setCategories(newTags);
    }, [t]);

    // Cleanup timeouts on unmount
    useEffect(() => {
        return () => {
            Object.values(playTimeoutRef.current).forEach((timeout) => {
                clearTimeout(timeout);
            });
        };
    }, []);

    const filteredSounds: SoundsTransform[] = sounds.filter((sound) => {
        const matchesSearch = sound.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = activeCategory === 'all' || sound.tags.includes(activeCategory);
        return matchesSearch && matchesCategory;
    });

    const handleCategoryClick = (categoryId: string): void => {
        setActiveCategory(categoryId);
    };

    const handleSoundClick = async (sound: SoundsTransform): Promise<void> => {
        if (selectedSprite && sound) {
            const soundUrl = await resolveAssetUrl('sounds', sound.md5ext);

            if (selectedSprite?.sounds.find(item => item.url === soundUrl)) return

            // Create sound object with URL
            const newSound = {
                id: nanoid(),
                name: sound.name,
                url: soundUrl,
                duration: sound.sampleCount ? Math.round((sound.sampleCount / sound.rate) * 10) / 10 : undefined,
                format: sound.dataFormat || 'wav'
            };

            // Add to sprite's sounds array
            const currentSounds = selectedSprite.sounds || [];
            const updatedSounds = [...currentSounds, newSound];

            dispatch(updateSpriteSelected({
                id: selectedSprite.idForStage,
                update: {
                    sounds: updatedSounds,
                    currentSound: newSound // Also set as current sound
                }
            }));

            if (onOpenChange) {
                onOpenChange(false);
            }
        }
    };

    const handlePlaySound = async (sound: SoundsTransform) => {
        const soundId = sound.assetId;

        // If already playing this sound, stop it
        if (playingSound === soundId) {
            setPlayingSound(null);
            if (playTimeoutRef.current[soundId]) {
                clearTimeout(playTimeoutRef.current[soundId]);
                delete playTimeoutRef.current[soundId];
            }
            return;
        }

        try {
            const soundUrl = await resolveAssetUrl('sounds', sound.md5ext);
            setPlayingSound(soundId);

            // Play the sound
            await playSound(sound.name, soundUrl);

            // Calculate duration and auto-stop
            const duration = sound.sampleCount ? (sound.sampleCount / sound.rate) * 1000 : 2000;
            playTimeoutRef.current[soundId] = setTimeout(() => {
                setPlayingSound(null);
                delete playTimeoutRef.current[soundId];
            }, duration);

        } catch (error) {
            console.error('Failed to play sound:', error);
            setPlayingSound(null);
        }
    };

    const handleMouseEnter = async (sound: SoundsTransform) => {
        const soundId = sound.assetId;

        // Don't play if this sound has already been played during this hover session
        if (playedSounds.has(soundId)) {
            return;
        }

        // Don't start new sound if one is already playing
        if (playingSound && playingSound !== soundId) {
            return;
        }

        try {
            const soundUrl = await resolveAssetUrl('sounds', sound.md5ext);
            setPlayingSound(soundId);

            // Mark this sound as played
            setPlayedSounds(prev => new Set(prev).add(soundId));

            // Play the sound
            await playSound(sound.name, soundUrl);

            // Calculate duration and auto-stop
            const duration = sound.sampleCount ? (sound.sampleCount / sound.rate) * 1000 : 2000;
            playTimeoutRef.current[soundId] = setTimeout(() => {
                setPlayingSound(null);
                delete playTimeoutRef.current[soundId];
            }, duration);

        } catch (error) {
            console.error('Failed to play sound on hover:', error);
            setPlayingSound(null);
        }
    };

    const handleMouseLeave = (sound: SoundsTransform) => {
        const soundId = sound.assetId;

        // Reset the played state for this sound when mouse leaves
        setPlayedSounds(prev => {
            const newSet = new Set(prev);
            newSet.delete(soundId);
            return newSet;
        });

        // Stop the sound if it's currently playing
        if (playingSound === soundId) {
            setPlayingSound(null);

            // Clear timeout
            if (playTimeoutRef.current[soundId]) {
                clearTimeout(playTimeoutRef.current[soundId]);
                delete playTimeoutRef.current[soundId];
            }
        }
    };

    const handleIconMouseEnter = async (e: React.MouseEvent, sound: SoundsTransform) => {
        e.stopPropagation();
        await handleMouseEnter(sound);
    };

    const handleIconMouseLeave = (e: React.MouseEvent, sound: SoundsTransform) => {
        e.stopPropagation();
        handleMouseLeave(sound);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setSearchQuery(e.target.value);
    };

    const formatDuration = (sound: SoundsTransform): string => {
        if (!sound.sampleCount || !sound.rate) return 'Unknown';
        const seconds = sound.sampleCount / sound.rate;
        return `${seconds.toFixed(1)}s`;
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent
                className="!max-w-[90vw] !max-h-[90vh] w-full h-full p-0 flex flex-col gap-0 !z-70"
                showCloseButton={false}
            >
                {/* Custom Header with blue background */}
                <div className="flex items-center justify-between p-4 bg-[#4C97FF] text-white rounded-t-lg">
                    <div className="flex items-center gap-3">
                        <DialogClose asChild>
                            <button
                                type="button"
                                className="flex items-center gap-2 text-white hover:text-blue-200 cursor-pointer transition-colors outline-0"
                            >
                                <ArrowLeft size={20} />
                                <span className="font-medium">{t.ui.back}</span>
                            </button>
                        </DialogClose>
                    </div>
                    <DialogTitle className="text-lg font-semibold text-white">{t.ui.sounds}</DialogTitle>
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>

                {/* Search and Categories */}
                <div className="px-6 py-3 bg-[#E3F2FD] border-b border-b-gray-700 flex justify-start items-center">
                    {/* Search Bar */}
                    <div className="relative max-w-xs pr-3 mr-3 border-r-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                        <input
                            type="text"
                            placeholder={t.ui.searchSounds}
                            value={searchQuery}
                            onChange={handleSearchChange}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-[#E9ECEF] rounded-full focus:outline-none focus:ring-2 focus:ring-[#4C97FF] focus:border-[#4C97FF] text-sm"
                        />
                    </div>

                    {/* Category Buttons */}
                    <div className="flex flex-wrap gap-2">
                        {categories.map((category) => (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() => handleCategoryClick(category.id)}
                                className={`px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 ${activeCategory === category.id
                                    ? 'bg-[#FF6B35] text-white shadow-md'
                                    : 'bg-[#90CAF9] text-white hover:bg-[#7cc1fa]'
                                    }`}
                            >
                                {category.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sounds Grid */}
                <div className="flex-1 p-6 overflow-y-auto bg-[#E3F2FD]">
                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 xl:grid-cols-8 gap-4">
                        {filteredSounds.map((sound, index) => {
                            const isPlaying = playingSound === sound.assetId;
                            // Create unique key using nanoid to avoid duplicates
                            const uniqueKey = `${sound.assetId}-${sound.name}-${sound.md5ext}-${index}-${nanoid()}`;

                            return (
                                <div
                                    key={uniqueKey}
                                    className="flex flex-col items-center cursor-pointer transition-all duration-200 group"
                                    role="button"
                                    tabIndex={0}
                                >
                                    {/* Card container */}
                                    <div
                                        onClick={() => handleSoundClick(sound)}
                                        className="w-full bg-white border border-[#E9ECEF] rounded-lg p-3 hover:shadow-lg hover:border-[#4C97FF] transition-all duration-200 group-hover:scale-105 relative"
                                    >
                                        {/* SoundsTransform icon container */}
                                        <div className="w-full aspect-square bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg mb-2 flex items-center justify-center overflow-hidden relative">
                                            {/* Default sound icon - always visible */}
                                            <Volume2 className="w-8 h-8 text-blue-600" />

                                            {/* Play/Pause button in top-right corner */}
                                            <div
                                                onMouseEnter={(e) => handleIconMouseEnter(e, sound)}
                                                onMouseLeave={(e) => handleIconMouseLeave(e, sound)}
                                                className="absolute top-1 right-1 w-8 h-8 bg-white bg-opacity-90 rounded-full flex items-center justify-center hover:bg-opacity-100 transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handlePlaySound(sound);
                                                }}
                                            >
                                                {isPlaying ? (
                                                    <Pause className="w-4 h-4 text-blue-700" />
                                                ) : (
                                                    <Play className="w-4 h-4 text-blue-700" />
                                                )}
                                            </div>

                                            {/* Playing indicator */}
                                            {isPlaying && (
                                                <div className="absolute top-1 left-1 w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                                            )}
                                        </div>

                                        {/* SoundsTransform name */}
                                        <div className="text-center">
                                            <span className="text-xs text-gray-700 font-medium leading-tight block truncate">
                                                {sound.name}
                                            </span>
                                            <span className="text-xs text-gray-500 mt-1 block">
                                                {formatDuration(sound)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Empty state */}
                    {filteredSounds.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                            <Volume2 className="w-12 h-12 mb-2 text-gray-300" />
                            <p className="text-lg font-medium">No sounds found</p>
                            <p className="text-sm">Try adjusting your search or category filter</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default React.memo(SoundLibraryDialog);