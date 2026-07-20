import { useRef, useCallback } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { audioPlayer } from '../../audio/AudioPlayer';
import { audioEngine } from '../../audio/AudioEngine';

export function PlaybackBar() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const currentTime = useAppStore((s) => s.currentTime);
  const masterVolume = useAppStore((s) => s.masterVolume);
  const audioFileName = useAppStore((s) => s.audioFileName);
  const setIsPlaying = useAppStore((s) => s.setIsPlaying);
  const setDuration = useAppStore((s) => s.setDuration);
  const setMasterVolume = useAppStore((s) => s.setMasterVolume);
  const setAudioFile = useAppStore((s) => s.setAudioFile);

  const duration = audioPlayer.getDuration();

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    await audioEngine.init();
    const success = await audioPlayer.loadFile(file);
    if (success) {
      setAudioFile(file, file.name);
      setDuration(audioPlayer.getDuration());
    }
  }, [setAudioFile, setDuration]);

  const handlePlayPause = useCallback(() => {
    audioEngine.resume();
    if (isPlaying) {
      audioPlayer.pause();
      setIsPlaying(false);
    } else {
      audioPlayer.play();
      setIsPlaying(true);
    }
  }, [isPlaying, setIsPlaying]);

  const handleStop = useCallback(() => {
    audioPlayer.stop();
    setIsPlaying(false);
    useAppStore.getState().setCurrentTime(0);
  }, [setIsPlaying]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    audioPlayer.seek(time);
    useAppStore.getState().setCurrentTime(time);
  }, []);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setMasterVolume(vol);
    audioEngine.updateMasterVolume(vol);
  }, [setMasterVolume]);

  const formatTime = (t: number) => {
    const m = Math.floor(t / 60);
    const s = Math.floor(t % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="playback-bar">
      <div className="playback-inner">
        {/* 文件加载 */}
        <button
          className="btn-glass"
          onClick={() => fileInputRef.current?.click()}
          title="加载音频文件"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {/* 播放控制 */}
        <button className="btn-glass" onClick={handlePlayPause} title={isPlaying ? '暂停' : '播放'}>
          {isPlaying ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>

        <button className="btn-glass" onClick={handleStop} title="停止">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <rect x="4" y="4" width="16" height="16" />
          </svg>
        </button>

        {/* 进度条 */}
        <div className="flex-1 mx-3">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            step={0.1}
            className="w-full range-neon"
          />
        </div>

        {/* 时间显示 */}
        <span className="text-xs text-[#00d4ff] font-mono min-w-[70px] text-right">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        {/* 文件名 */}
        {audioFileName && (
          <span className="text-xs text-white/50 truncate max-w-[150px] ml-3">
            {audioFileName}
          </span>
        )}

        {/* 音量 */}
        <div className="flex items-center gap-2 ml-3">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/60">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={masterVolume}
            onChange={handleVolumeChange}
            className="w-20 range-neon"
          />
        </div>
      </div>
    </div>
  );
}