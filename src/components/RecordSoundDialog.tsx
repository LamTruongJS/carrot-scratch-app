import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mic, Square, Play, Pause, Save, X } from 'lucide-react';
import { useAppDispatch, useSelectedSprite } from '@/hooks/redux';
import { updateSpriteSelected } from '@/store/slices/spriteSlice';
import { nanoid } from 'nanoid';
import { useI18n } from '@/contexts/i18nContext';

interface RecordSoundDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

const RecordSoundDialog: React.FC<RecordSoundDialogProps> = ({ isOpen, onOpenChange }) => {
    const { t } = useI18n();
    const [isRecording, setIsRecording] = useState(false);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [soundName, setSoundName] = useState('');
    const [recordingTime, setRecordingTime] = useState(0);
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const dispatch = useAppDispatch();
    const selectedSprite = useSelectedSprite();

    // Request microphone permission
    useEffect(() => {
        if (isOpen) {
            requestMicrophonePermission();
            setSoundName(`recording-${Date.now()}`);
        }
    }, [isOpen]);

    // Cleanup on unmount or dialog close
    useEffect(() => {
        if (!isOpen) {
            cleanup();
        }
    }, [isOpen]);

    const requestMicrophonePermission = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setHasPermission(true);
            streamRef.current = stream;
        } catch (error) {
            console.error('Microphone permission denied:', error);
            setHasPermission(false);
        }
    };

    const startRecording = async () => {
        if (!streamRef.current) {
            await requestMicrophonePermission();
        }

        if (!streamRef.current) {
            alert('Cannot access microphone. Please check permissions.');
            return;
        }

        try {
            const mediaRecorder = new MediaRecorder(streamRef.current);
            mediaRecorderRef.current = mediaRecorder;

            const chunks: Blob[] = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunks.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/wav' });
                setAudioBlob(blob);

                // Create URL for playback
                const url = URL.createObjectURL(blob);
                setAudioUrl(url);
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);

            // Start timer
            intervalRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error('Error starting recording:', error);
            alert('Failed to start recording');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        }
    };

    const playRecording = () => {
        if (audioUrl) {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }

            audioRef.current = new Audio(audioUrl);
            audioRef.current.play();
            setIsPlaying(true);

            audioRef.current.onended = () => {
                setIsPlaying(false);
            };
        }
    };

    const pauseRecording = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            setIsPlaying(false);
        }
    };

    const saveRecording = () => {
        if (audioBlob && selectedSprite && soundName.trim()) {
            // Convert blob to data URL
            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = reader.result as string;

                const newSound = {
                    id: nanoid(),
                    name: soundName.trim(),
                    url: dataUrl,
                    duration: recordingTime,
                    format: 'wav'
                };

                // Add to sprite's sounds array
                const currentSounds = selectedSprite.sounds || [];
                const updatedSounds = [...currentSounds, newSound];

                dispatch(updateSpriteSelected({
                    id: selectedSprite.idForStage,
                    update: {
                        sounds: updatedSounds,
                        currentSound: newSound
                    }
                }));

                onOpenChange(false);
            };

            reader.readAsDataURL(audioBlob);
        } else {
            alert('Please provide a name for your recording');
        }
    };

    const cleanup = () => {
        // Stop recording if active
        if (isRecording) {
            stopRecording();
        }

        // Stop playback
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        // Clear timer
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        // Stop media stream
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        // Clean up URLs
        if (audioUrl) {
            URL.revokeObjectURL(audioUrl);
            setAudioUrl(null);
        }

        // Reset state
        setAudioBlob(null);
        setIsRecording(false);
        setIsPlaying(false);
        setRecordingTime(0);
        setSoundName('');
    };

    const formatTime = (seconds: number): string => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleClose = () => {
        cleanup();
        onOpenChange(false);
    };

    if (hasPermission === false) {
        return (
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-md">
                    <DialogTitle>{t.ui.microphonePermission}</DialogTitle>
                    <div className="text-center p-4">
                        <Mic className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <p className="text-gray-600 mb-4">
                            {t.ui.microphonePermissionDeniedMessage}
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button onClick={requestMicrophonePermission}>
                                {t.ui.tryAgain}
                            </Button>
                            <DialogClose asChild>
                                <Button variant="outline">{t.ui.cancel}</Button>
                            </DialogClose>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md" showCloseButton={false}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b">
                    <DialogTitle className="text-lg font-semibold">{t.ui.recordSound}</DialogTitle>
                    <DialogClose asChild>
                        <Button variant="ghost" size="sm" onClick={handleClose}>
                            <X className="w-4 h-4" />
                        </Button>
                    </DialogClose>
                </div>

                <div className="p-4 space-y-4">
                    {/* Recording Interface */}
                    <div className="text-center">
                        <div className="w-24 h-24 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                            <Mic className={`w-10 h-10 ${isRecording ? 'text-red-600 animate-pulse' : 'text-red-400'}`} />
                        </div>

                        {/* Timer */}
                        <div className="text-2xl font-mono font-bold mb-4">
                            {formatTime(recordingTime)}
                        </div>

                        {/* Recording Controls */}
                        <div className="flex justify-center gap-2 mb-4">
                            {!isRecording && !audioBlob && (
                                <Button onClick={startRecording} className="bg-red-500 hover:bg-red-600">
                                    <Mic className="w-4 h-4 mr-2" />
                                    {t.ui.startRecording}
                                </Button>
                            )}

                            {isRecording && (
                                <Button onClick={stopRecording} variant="outline">
                                    <Square className="w-4 h-4 mr-2" />
                                    {t.ui.stopRecording}
                                </Button>
                            )}

                            {audioBlob && !isRecording && (
                                <div className="flex gap-2">
                                    <Button
                                        onClick={isPlaying ? pauseRecording : playRecording}
                                        variant="outline"
                                    >
                                        {isPlaying ? (
                                            <>
                                                <Pause className="w-4 h-4 mr-2" />
                                                {t.ui.pause}
                                            </>
                                        ) : (
                                            <>
                                                <Play className="w-4 h-4 mr-2" />
                                                {t.ui.play}
                                            </>
                                        )}
                                    </Button>

                                    <Button onClick={startRecording} variant="outline">
                                        <Mic className="w-4 h-4 mr-2" />
                                        {t.ui.reRecord}
                                    </Button>
                                </div>
                            )}
                        </div>

                        {/* Sound Name Input */}
                        {audioBlob && (
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">{t.ui.soundName}</label>
                                    <Input
                                        value={soundName}
                                        onChange={(e) => setSoundName(e.target.value)}
                                        placeholder={t.ui.enterSoundName}
                                        className="w-full"
                                    />
                                </div>

                                {/* Save Button */}
                                <Button
                                    onClick={saveRecording}
                                    className="w-full bg-green-500 hover:bg-green-600"
                                    disabled={!soundName.trim()}
                                >
                                    <Save className="w-4 h-4 mr-2" />
                                    {t.ui.save}
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Instructions */}
                    <div className="text-xs text-gray-500 text-center">
                        {!isRecording && !audioBlob && t.ui.clickStartRecording}
                        {isRecording && t.ui.recording}
                        {audioBlob && !isRecording && t.ui.playToPreview}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default RecordSoundDialog;