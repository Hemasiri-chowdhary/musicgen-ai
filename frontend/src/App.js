import React, { useState } from 'react';
import { FaMusic } from 'react-icons/fa';
import MusicGenerator from './components/MusicGenerator';
import AudioPlayer from './components/AudioPlayer';
import './App.css';

function App() {
  const [generatedAudio, setGeneratedAudio] = useState(null);
  const [history, setHistory] = useState([]);

  const handleMusicGenerated = (audioData) => {
    setGeneratedAudio(audioData);
    // Add to history
    setHistory(prev => [{
      ...audioData,
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString()
    }, ...prev].slice(0, 10)); // Keep last 10
  };

  const handlePlayFromHistory = (item) => {
    setGeneratedAudio(item);
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <FaMusic className="logo-icon" />
            <h1>MusicGen AI</h1>
          </div>
          <p className="tagline">Generate Custom Music with AI</p>
        </div>
        <div className="header-wave"></div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          {/* Music Generator Form */}
          <MusicGenerator onMusicGenerated={handleMusicGenerated} />

          {/* Audio Player - appears after generation */}
          {generatedAudio && (
            <AudioPlayer audioData={generatedAudio} />
          )}

          {/* Generation History */}
          {history.length > 0 && (
            <section className="history-section">
              <div className="history-header">
                <h3>Recent Generations</h3>
                <button 
                  className="clear-history-btn"
                  onClick={handleClearHistory}
                  aria-label="Clear history"
                >
                  Clear All
                </button>
              </div>
              <div className="history-list">
                {history.map((item) => (
                  <div 
                    key={item.id} 
                    className={`history-item ${generatedAudio?.filename === item.filename ? 'active' : ''}`}
                    onClick={() => handlePlayFromHistory(item)}
                  >
                    <div className="history-item-info">
                      <span className="history-prompt">{item.prompt}</span>
                      <span className="history-meta">
                        {item.duration}s • {item.timestamp}
                      </span>
                    </div>
                    <FaMusic className="history-icon" />
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Powered by Facebook's MusicGen Model • Built with React & Flask</p>
      </footer>
    </div>
  );
}

export default App;
