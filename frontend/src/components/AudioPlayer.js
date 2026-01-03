import React, { useState, useRef, useEffect } from 'react';
import { 
  FaPlay, 
  FaPause, 
  FaDownload, 
  FaVolumeUp, 
  FaVolumeMute,
  FaMusic,
  FaClock,
  FaCheck
} from 'react-icons/fa';
import './AudioPlayer.css';

function AudioPlayer({ audioData }) {
  const audioRef = useRef(null);
  const progressRef = useRef(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  // Reset player when audio changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [audioData.audioUrl]);

  // Update audio element volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleProgressClick = (e) => {
    if (progressRef.current && audioRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = x / rect.width;
      const newTime = percentage * duration;
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleDownload = () => {
    window.open(audioData.downloadUrl, '_blank');
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <section className="audio-player-section">
      <div className="audio-player-card">
        {/* Success Badge */}
        <div className="success-badge">
          <FaCheck />
          <span>Music Generated Successfully!</span>
        </div>

        {/* Track Info */}
        <div className="track-info">
          <div className="track-icon">
            <FaMusic />
            <div className="sound-bars">
              <span className={isPlaying ? 'playing' : ''}></span>
              <span className={isPlaying ? 'playing' : ''}></span>
              <span className={isPlaying ? 'playing' : ''}></span>
            </div>
          </div>
          <div className="track-details">
            <h3 className="track-title">Generated Track</h3>
            <p className="track-prompt">{audioData.prompt}</p>
            <div className="track-meta">
              <span><FaClock /> {audioData.duration}s</span>
              <span>•</span>
              <span>Generated in {audioData.generationTime}s</span>
              <span>•</span>
              <span>{audioData.fileSizeMb} MB</span>
            </div>
          </div>
        </div>

        {/* Audio Element (hidden) */}
        <audio
          ref={audioRef}
          src={audioData.audioUrl}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
          preload="metadata"
        />

        {/* Player Controls */}
        <div className="player-controls">
          {/* Play/Pause Button */}
          <button 
            className="play-pause-btn"
            onClick={handlePlayPause}
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            <div className="btn-icon">
              {isPlaying ? <FaPause /> : <FaPlay className="play-icon" />}
            </div>
          </button>

          {/* Progress Section */}
          <div className="progress-section">
            <span className="time current-time">{formatTime(currentTime)}</span>
            
            <div 
              className="progress-bar"
              ref={progressRef}
              onClick={handleProgressClick}
              role="slider"
              aria-label="Audio progress"
              aria-valuemin="0"
              aria-valuemax={duration}
              aria-valuenow={currentTime}
            >
              <div 
                className="progress-fill"
                style={{ width: `${progressPercentage}%` }}
              ></div>
              <div 
                className="progress-thumb"
                style={{ left: `${progressPercentage}%` }}
              ></div>
            </div>
            
            <span className="time total-time">{formatTime(duration)}</span>
          </div>

          {/* Volume Control */}
          <div 
            className="volume-control"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <button 
              className="volume-btn"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
            </button>
            
            <div className={`volume-slider-container ${showVolumeSlider ? 'visible' : ''}`}>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="volume-slider"
                aria-label="Volume"
              />
            </div>
          </div>

          {/* Download Button */}
          <button 
            className="download-btn"
            onClick={handleDownload}
            aria-label="Download audio file"
          >
            <FaDownload />
            <span>Download</span>
          </button>
        </div>

        {/* Waveform Visualization */}
        <div className="waveform-container">
          <div className="waveform">
            {Array.from({ length: 50 }).map((_, i) => (
              <div 
                key={i}
                className={`waveform-bar ${isPlaying ? 'animated' : ''}`}
                style={{
                  height: `${Math.random() * 60 + 20}%`,
                  animationDelay: `${i * 0.05}s`,
                  opacity: progressPercentage > (i / 50) * 100 ? 1 : 0.3
                }}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AudioPlayer;
