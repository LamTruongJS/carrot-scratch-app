import { AUDIO_DEFAULTS } from '@/constants/audioConstants';
interface AudioState {
  globalVolume: number; // 0-100
  pitch: number; // -24 to +24 semitones
  pan: number; // -100 to +100
  sounds: Map<string, HTMLAudioElement>;
  audioSources: Map<string, MediaElementAudioSourceNode>; // For Web Audio API
  gainNode?: GainNode;
  panNode?: StereoPannerNode;
  audioContext?: AudioContext;
  // Microphone support
  microphone?: MediaStreamAudioSourceNode;
  analyser?: AnalyserNode;
  microphoneStream?: MediaStream;
  loudness: number; // Current loudness level 0-100
  // Timer support
  timerStartTime: number; // When timer was started
  timerRunning: boolean; // Whether timer is currently running
}

class AudioManager {
  private state: AudioState = {
    globalVolume: AUDIO_DEFAULTS.INITIAL_VOLUME,
    pitch: AUDIO_DEFAULTS.INITIAL_PITCH,
    pan: AUDIO_DEFAULTS.INITIAL_PAN,
    sounds: new Map(),
    audioSources: new Map(),
    loudness: 0,
    timerStartTime: 0,
    timerRunning: false,
  };

  private loudnessCallbacks: Array<(loudness: number) => void> = [];
  private interactionBound: boolean = false;

  private async initAudioContext() {
    if (!this.state.audioContext) {
      this.state.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Create audio nodes
      this.state.gainNode = this.state.audioContext.createGain();
      this.state.panNode = this.state.audioContext.createStereoPanner();

      // Connect nodes: source -> pan -> gain -> destination
      this.state.panNode.connect(this.state.gainNode);
      this.state.gainNode.connect(this.state.audioContext.destination);

      // Apply current settings
      this.updateGlobalVolume();
      this.updatePan();

      // Ensure audio context can resume on first user gesture (autoplay policy)
      this.bindUserGestureResume();
    }
  }

  private bindUserGestureResume() {
    if (this.interactionBound) return;
    this.interactionBound = true;
    const resume = async () => {
      try {
        if (this.state.audioContext && this.state.audioContext.state === 'suspended') {
          await this.state.audioContext.resume();
        }
      } catch { }
    };
    const handler = () => {
      resume();
      window.removeEventListener('pointerdown', handler);
      window.removeEventListener('keydown', handler);
    };
    window.addEventListener('pointerdown', handler, { once: true });
    window.addEventListener('keydown', handler, { once: true });
  }

  // Microphone and loudness detection
  async initMicrophone(): Promise<boolean> {
    try {
      await this.initAudioContext();

      if (!this.state.microphone) {
        this.state.microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        this.state.microphone = this.state.audioContext!.createMediaStreamSource(
          this.state.microphoneStream,
        );
        this.state.analyser = this.state.audioContext!.createAnalyser();

        // Use a larger FFT size to get more stable time-domain samples
        this.state.analyser.fftSize = 2048;
        this.state.analyser.smoothingTimeConstant = 0.0;
        this.state.microphone.connect(this.state.analyser);

        this.startLoudnessMonitoring();
        console.log('🎤 Microphone initialized successfully');
      }

      return true;
    } catch (error) {
      console.warn('🎤 Failed to initialize microphone:', error);
      return false;
    }
  }

  private startLoudnessMonitoring() {
    if (!this.state.analyser) return;

    // Ensure loudnessCallbacks is initialized
    if (!this.loudnessCallbacks) {
      this.loudnessCallbacks = [];
    }

    // Time-domain buffer for RMS calculation
    const bufferLen = this.state.analyser.fftSize;
    const timeDomain = new Float32Array(bufferLen);
    let smoothed = this.state.loudness || 0;

    const updateLoudness = () => {
      if (!this.state.analyser) return;

      // Read time-domain waveform [-1..1]
      this.state.analyser.getFloatTimeDomainData(timeDomain);

      // Compute RMS of the signal
      let sumSquares = 0;
      for (let i = 0; i < timeDomain.length; i++) {
        const sample = timeDomain[i];
        sumSquares += sample * sample;
      }
      const rms = Math.sqrt(sumSquares / timeDomain.length);


      const instantaneous = Math.min(100, Math.max(0, rms * 200));

      // Smooth the reading to avoid jitter (exponential smoothing)
      const alpha = 0.2;
      smoothed = smoothed * (1 - alpha) + instantaneous * alpha;
      this.state.loudness = smoothed;

      // Notify subscribers
      if (this.loudnessCallbacks) {
        this.loudnessCallbacks.forEach((callback) => callback(this.state.loudness));
      }

      requestAnimationFrame(updateLoudness);
    };

    updateLoudness();
  }

  // Loudness subscription system
  onLoudnessChange(callback: (loudness: number) => void): () => void {
    // Ensure loudnessCallbacks is initialized
    if (!this.loudnessCallbacks) {
      this.loudnessCallbacks = [];
    }

    this.loudnessCallbacks.push(callback);

    // Return unsubscribe function
    return () => {
      // Ensure loudnessCallbacks is still initialized
      if (this.loudnessCallbacks) {
        const index = this.loudnessCallbacks.indexOf(callback);
        if (index > -1) {
          this.loudnessCallbacks.splice(index, 1);
        }
      }
    };
  }

  getLoudness(): number {
    return this.state.loudness;
  }

  // Timer functions
  startTimer(): void {
    this.state.timerStartTime = Date.now();
    this.state.timerRunning = true;
    console.log('⏱️ Timer started');
  }

  stopTimer(): void {
    this.state.timerRunning = false;
    console.log('⏱️ Timer stopped');
  }

  resetTimer(): void {
    this.state.timerStartTime = Date.now();
    this.state.timerRunning = true;
    console.log('⏱️ Timer reset');
  }

  getTimer(): number {
    if (!this.state.timerRunning) {
      return 0;
    }
    return (Date.now() - this.state.timerStartTime) / 1000; // Return seconds
  }

  // Dispose microphone
  disposeMicrophone(): void {
    if (this.state.microphoneStream) {
      this.state.microphoneStream.getTracks().forEach((track) => track.stop());
      this.state.microphoneStream = undefined;
    }

    if (this.state.microphone) {
      this.state.microphone.disconnect();
      this.state.microphone = undefined;
    }

    if (this.state.analyser) {
      this.state.analyser.disconnect();
      this.state.analyser = undefined;
    }

    // Ensure loudnessCallbacks is initialized before clearing
    if (!this.loudnessCallbacks) {
      this.loudnessCallbacks = [];
    } else {
      this.loudnessCallbacks = [];
    }
    console.log('🎤 Microphone disposed');
  }

  private updateGlobalVolume() {
    if (this.state.gainNode) {
      this.state.gainNode.gain.value = this.state.globalVolume / 100;
    }
  }

  private updatePan() {
    if (this.state.panNode) {
      // Convert -100/+100 to -1/+1 for StereoPannerNode
      const panValue = this.state.pan / 100;
      this.state.panNode.pan.value = panValue;
      console.log(`🎚️ Applied pan value: ${panValue} (from ${this.state.pan})`);
    } else {
      console.warn('⚠️ PanNode not available for updatePan');
    }
  }

  private createAudioSource(
    audio: HTMLAudioElement,
    name: string,
  ): MediaElementAudioSourceNode | null {
    try {
      if (!this.state.audioContext || !this.state.panNode) return null;

      // Check if source already exists
      let source = this.state.audioSources.get(name);
      if (!source) {
        source = this.state.audioContext.createMediaElementSource(audio);
        this.state.audioSources.set(name, source);

        // IMPORTANT: Connect to our audio chain
        source.connect(this.state.panNode);

        // CRITICAL: Set audio element volume to 1.0 since we control via GainNode
        audio.volume = 1.0;

        console.log(`🔗 Connected audio "${name}" to Web Audio chain with pan=${this.state.pan}`);
      }
      return source;
    } catch (error) {
      console.warn('Could not create audio source for Web Audio API:', error);
      return null;
    }
  }

  // Public methods
  async playSound(name: string, url: string): Promise<void> {
    console.log('sound', name, '_', url);
    try {
      await this.initAudioContext();

      // Resume audio context if suspended (required by browsers)
      if (this.state.audioContext?.state === 'suspended') {
        await this.state.audioContext.resume();
      }

      let audio = this.state.sounds.get(name);

      if (!audio) {
        audio = new Audio(url);
        audio.crossOrigin = 'anonymous';
        audio.preload = 'auto';
        audio.load();
        this.state.sounds.set(name, audio);
      }

      // IMPORTANT: Create Web Audio source BEFORE playing
      const source = this.createAudioSource(audio, name);

      // Only apply volume to audio element if Web Audio is not available
      if (!source) {
        audio.volume = this.state.globalVolume / 100;
        console.log('⚠️ Using HTML5 Audio only (no pan support)');
      } else {
        console.log('✅ Using Web Audio API (pan supported)');
      }

      // Apply pitch (playback rate)
      const playbackRate = Math.pow(2, this.state.pitch / 12);
      audio.playbackRate = Math.max(0.25, Math.min(4, playbackRate));

      // Reset to beginning and play
      audio.currentTime = 0;
      try {
        await audio.play();
      } catch (e) {
        // Retry once after a short delay in case of not-yet-resumed context or buffering
        await new Promise(r => setTimeout(r, 50));
        try { await audio.play(); } catch { }
      }

      console.log(
        `🔊 Playing sound: ${name} at volume ${this.state.globalVolume}%, pitch ${this.state.pitch}, pan ${this.state.pan}`,
      );
    } catch (error) {
      console.error('Failed to play sound:', error);
    }
  }

  async playSoundUntilDone(name: string, url: string): Promise<void> {
    return new Promise((resolve) => {
      const play = async () => {
        try {
          await this.initAudioContext();

          if (this.state.audioContext?.state === 'suspended') {
            await this.state.audioContext.resume();
          }

          let audio = this.state.sounds.get(name);

          if (!audio) {
            audio = new Audio(url);
            audio.crossOrigin = 'anonymous';
            this.state.sounds.set(name, audio);
          }

          // IMPORTANT: Create Web Audio source BEFORE playing
          const source = this.createAudioSource(audio, name);

          // Only apply volume to audio element if Web Audio is not available
          if (!source) {
            audio.volume = this.state.globalVolume / 100;
            console.log('⚠️ Using HTML5 Audio only (no pan support)');
          } else {
            console.log('✅ Using Web Audio API (pan supported)');
          }

          // Apply pitch (playback rate)
          const playbackRate = Math.pow(2, this.state.pitch / 12);
          audio.playbackRate = Math.max(0.25, Math.min(4, playbackRate));

          // Add event listener for when sound finishes
          const onEnded = () => {
            audio!.removeEventListener('ended', onEnded);
            console.log(`✅ Sound finished: ${name}`);
            resolve();
          };

          audio.addEventListener('ended', onEnded);

          // Reset to beginning and play
          audio.currentTime = 0;
          await audio.play();

          console.log(
            `🔊 Playing sound until done: ${name} at volume ${this.state.globalVolume}%, pitch ${this.state.pitch}, pan ${this.state.pan}`,
          );
        } catch (error) {
          console.error('Failed to play sound until done:', error);
          resolve();
        }
      };
      play();
    });
  }

  stopAllSounds(): void {
    this.state.sounds.forEach((audio, name) => {
      audio.pause();
      audio.currentTime = 0;
      console.log(`⏹️ Stopped sound: ${name}`);
    });
  }

  // Volume controls
  changeVolumeBy(amount: number): number {
    console.log(`🔊 BEFORE changeVolumeBy: current=${this.state.globalVolume}, change=${amount}`);

    const newVolume = Math.max(
      AUDIO_DEFAULTS.MIN_VOLUME,
      Math.min(AUDIO_DEFAULTS.MAX_VOLUME, this.state.globalVolume + amount),
    );
    this.setVolumeTo(newVolume);

    console.log(`🔊 AFTER changeVolumeBy: new=${newVolume}`);
    return newVolume;
  }

  setVolumeTo(volume: number): void {
    console.log(`🔊 BEFORE setVolumeTo: current=${this.state.globalVolume}, new=${volume}`);

    this.state.globalVolume = Math.max(
      AUDIO_DEFAULTS.MIN_VOLUME,
      Math.min(AUDIO_DEFAULTS.MAX_VOLUME, volume),
    );
    this.updateGlobalVolume();

    // Update volume for sounds not using Web Audio API
    this.state.sounds.forEach((audio, name) => {
      // Only update audio.volume if not using Web Audio API
      if (!this.state.audioSources.has(name)) {
        console.log(`🔊 Updating HTML5 audio ${name} volume to ${this.state.globalVolume / 100}`);
        audio.volume = this.state.globalVolume / 100;
      }
    });

    console.log(`🔊 AFTER setVolumeTo: stored=${this.state.globalVolume}%`);
  }

  getVolume(): number {
    return this.state.globalVolume;
  }

  // Pitch controls
  changePitchBy(amount: number): number {
    const newPitch = Math.max(
      AUDIO_DEFAULTS.MIN_PITCH,
      Math.min(AUDIO_DEFAULTS.MAX_PITCH, this.state.pitch + amount),
    );
    this.setPitchTo(newPitch);
    return newPitch;
  }

  setPitchTo(pitch: number): void {
    this.state.pitch = Math.max(
      AUDIO_DEFAULTS.MIN_PITCH,
      Math.min(AUDIO_DEFAULTS.MAX_PITCH, pitch),
    );

    // Apply pitch to all loaded sounds
    this.state.sounds.forEach((audio) => {
      // playbackRate: 0.5 = one octave down, 2.0 = one octave up
      // Each semitone is 2^(1/12) ≈ 1.059463
      const playbackRate = Math.pow(2, this.state.pitch / 12);
      audio.playbackRate = Math.max(0.25, Math.min(4, playbackRate));
    });

    console.log(
      `🎵 Pitch set to: ${this.state.pitch} semitones (rate: ${Math.pow(
        2,
        this.state.pitch / 12,
      ).toFixed(2)})`,
    );
  }

  getPitch(): number {
    return this.state.pitch;
  }

  // Pan controls - NOW ACTUALLY WORKING!
  changePanBy(amount: number): number {
    console.log(`🎚️ BEFORE changePanBy: current=${this.state.pan}, change=${amount}`);

    const newPan = Math.max(
      AUDIO_DEFAULTS.MIN_PAN,
      Math.min(AUDIO_DEFAULTS.MAX_PAN, this.state.pan + amount),
    );
    this.setPanTo(newPan);

    console.log(`🎚️ AFTER changePanBy: new=${newPan}`);
    return newPan;
  }

  setPanTo(pan: number): void {
    console.log(`🎚️ BEFORE setPanTo: current=${this.state.pan}, new=${pan}`);

    this.state.pan = Math.max(AUDIO_DEFAULTS.MIN_PAN, Math.min(AUDIO_DEFAULTS.MAX_PAN, pan));

    // Ensure audio context is initialized for immediate effect
    if (!this.state.audioContext) {
      this.initAudioContext();
    }

    // Force resume if suspended
    if (this.state.audioContext?.state === 'suspended') {
      this.state.audioContext.resume().then(() => {
        this.updatePan();
      });
    } else {
      this.updatePan();
    }

    const direction = this.state.pan < 0 ? 'left' : this.state.pan > 0 ? 'right' : 'center';
    console.log(`🎚️ AFTER setPanTo: Pan set to ${this.state.pan} (${direction})`);
  }

  getPan(): number {
    return this.state.pan;
  }

  // Get current state for debugging
  getAudioState(): AudioState {
    return { ...this.state };
  }

  // Reset all audio settings
  reset(): void {
    this.stopAllSounds();
    this.state.globalVolume = AUDIO_DEFAULTS.INITIAL_VOLUME;
    this.state.pitch = AUDIO_DEFAULTS.INITIAL_PITCH;
    this.state.pan = AUDIO_DEFAULTS.INITIAL_PAN;
    this.updateGlobalVolume();
    this.updatePan();
    console.log('🔄 Audio settings reset to defaults');
  }

  // Cleanup method
  dispose(): void {
    this.stopAllSounds();

    // Disconnect all audio sources
    this.state.audioSources.forEach((source) => {
      source.disconnect();
    });
    this.state.audioSources.clear();

    // Dispose microphone
    this.disposeMicrophone();

    // Close audio context
    if (this.state.audioContext && this.state.audioContext.state !== 'closed') {
      this.state.audioContext.close();
    }

    console.log('🗑️ AudioManager disposed');
  }
}

// Create singleton instance
const audioManager = new AudioManager();

// Export functions (keep existing API for backward compatibility)
export const playSound = (name: string, url: string) => audioManager.playSound(name, url);
export const playSoundUntilDone = (name: string, url: string) =>
  audioManager.playSoundUntilDone(name, url);
export const stopAllSounds = () => audioManager.stopAllSounds();

// Export new volume controls
export const changeVolumeBy = (amount: number) => audioManager.changeVolumeBy(amount);
export const setVolumeTo = (volume: number) => audioManager.setVolumeTo(volume);
export const getVolume = () => audioManager.getVolume();

// Export pitch controls
export const changePitchBy = (amount: number) => audioManager.changePitchBy(amount);
export const setPitchTo = (pitch: number) => audioManager.setPitchTo(pitch);
export const getPitch = () => audioManager.getPitch();

// Export pan controls - NOW WORKING!
export const changePanBy = (amount: number) => audioManager.changePanBy(amount);
export const setPanTo = (pan: number) => audioManager.setPanTo(pan);
export const getPan = () => audioManager.getPan();

// Export microphone and loudness functions
export const initMicrophone = () => audioManager.initMicrophone();
export const getLoudness = () => audioManager.getLoudness();
export const onLoudnessChange = (callback: (loudness: number) => void) =>
  audioManager.onLoudnessChange(callback);

// Export timer functions
export const startTimer = () => audioManager.startTimer();
export const stopTimer = () => audioManager.stopTimer();
export const resetTimer = () => audioManager.resetTimer();
export const getTimer = () => audioManager.getTimer();

// Export utility functions
export const getAudioState = () => audioManager.getAudioState();
export const resetAudio = () => audioManager.reset();
export const disposeAudio = () => audioManager.dispose();

// Export the manager instance for advanced usage
export { audioManager };
