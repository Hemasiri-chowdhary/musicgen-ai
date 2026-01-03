import React, { useState } from 'react';
import axios from 'axios';
import { FaMagic, FaRedo, FaLightbulb } from 'react-icons/fa';
import './MusicGenerator.css';

const API_URL = 'http://localhost:5000';

const EXAMPLE_PROMPTS = [
  "Smooth jazz with piano and saxophone",
  "Upbeat electronic dance music with heavy bass",
  "Calm acoustic guitar melody for relaxation",
  "Epic orchestral soundtrack with strings and percussion",
  "Lo-fi hip hop beats for studying",
  "Energetic rock music with electric guitar",
  "Peaceful ambient music with nature sounds",
  "Funky disco groove with brass section"
];

function MusicGenerator({ onMusicGenerated }) {
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState(10);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [estimatedTime, setEstimatedTime] = useState(null);

  const handleExampleClick = (example) => {
    setPrompt(example);
    setError(null);
  };

  const handleReset = () => {
    setPrompt('');
    setDuration(10);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!prompt.trim()) {
      setError('Please enter a description of the music you want to generate.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEstimatedTime(Math.round(duration * 1.5)); // Rough estimate

    try {
      const response = await axios.post(`${API_URL}/generate`, {
        prompt: prompt.trim(),
        duration: duration
      }, {
        timeout: 600000 // 10 minute timeout for CPU generation
      });

      if (response.data.success) {
        onMusicGenerated({
          filename: response.data.filename,
          prompt: response.data.prompt,
          duration: response.data.duration,
          generationTime: response.data.generation_time,
          fileSizeMb: response.data.file_size_mb,
          audioUrl: `${API_URL}/audio/${response.data.filename}`,
          downloadUrl: `${API_URL}/download/${response.data.filename}`
        });
      } else {
        setError(response.data.error || 'Failed to generate music. Please try again.');
      }
    } catch (err) {
      console.error('Generation error:', err);
      if (err.code === 'ECONNABORTED') {
        setError('Request timed out. The server might be busy. Please try again.');
      } else if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.message.includes('Network Error')) {
        setError('Cannot connect to the server. Make sure the backend is running on port 5000.');
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
      setEstimatedTime(null);
    }
  };

  return (
    <section className="generator-section">
      <div className="generator-card">
        <div className="card-header">
          <h2>Create Your Music</h2>
          <p>Describe the music you want to generate</p>
        </div>

        <form onSubmit={handleSubmit} className="generator-form">
          {/* Text Prompt Input */}
          <div className="form-group">
            <label htmlFor="prompt">Music Description</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                setError(null);
              }}
              placeholder="Describe your music... (e.g., 'A cheerful pop song with synths and upbeat drums')"
              rows={4}
              maxLength={500}
              disabled={isLoading}
              aria-describedby="prompt-help"
            />
            <div className="char-count" id="prompt-help">
              {prompt.length}/500 characters
            </div>
          </div>

          {/* Duration Slider */}
          <div className="form-group">
            <label htmlFor="duration">
              Duration: <span className="duration-value">{duration} seconds</span>
            </label>
            <div className="slider-container">
              <span className="slider-label">5s</span>
              <input
                type="range"
                id="duration"
                min="5"
                max="30"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                disabled={isLoading}
                className="duration-slider"
                aria-label="Music duration in seconds"
              />
              <span className="slider-label">30s</span>
            </div>
            <div className="duration-markers">
              {[5, 10, 15, 20, 25, 30].map(val => (
                <span 
                  key={val} 
                  className={`marker ${duration >= val ? 'active' : ''}`}
                  onClick={() => !isLoading && setDuration(val)}
                >
                  {val}s
                </span>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="button-group">
            <button
              type="submit"
              className="generate-btn"
              disabled={isLoading || !prompt.trim()}
              aria-label="Generate music"
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Generating...
                </>
              ) : (
                <>
                  <FaMagic />
                  Generate Music
                </>
              )}
            </button>
            <button
              type="button"
              className="reset-btn"
              onClick={handleReset}
              disabled={isLoading}
              aria-label="Reset form"
            >
              <FaRedo />
              Reset
            </button>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="loading-state">
              <div className="loading-animation">
                <div className="sound-wave">
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
              <p className="loading-message">Creating your music...</p>
              {estimatedTime && (
                <p className="loading-estimate">
                  Estimated time: ~{estimatedTime} seconds
                </p>
              )}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="error-message" role="alert">
              <span className="error-icon">⚠️</span>
              <span>{error}</span>
              <button 
                type="button"
                className="retry-btn"
                onClick={handleSubmit}
                disabled={isLoading}
              >
                Retry
              </button>
            </div>
          )}
        </form>

        {/* Example Prompts */}
        <div className="examples-section">
          <div className="examples-header">
            <FaLightbulb />
            <h3>Need inspiration? Try these:</h3>
          </div>
          <div className="examples-grid">
            {EXAMPLE_PROMPTS.map((example, index) => (
              <button
                key={index}
                className="example-chip"
                onClick={() => handleExampleClick(example)}
                disabled={isLoading}
                aria-label={`Use example: ${example}`}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default MusicGenerator;
