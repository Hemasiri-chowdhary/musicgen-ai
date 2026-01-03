# MusicGen AI - Music Generator

Generate custom music using Facebook's MusicGen AI model through a modern web interface.

![MusicGen AI](https://img.shields.io/badge/MusicGen-AI-orange)
![React](https://img.shields.io/badge/React-18-blue)
![Flask](https://img.shields.io/badge/Flask-3.0-green)

## Features

- 🎵 **AI-Powered Music Generation** - Generate unique music from text descriptions
- 🎨 **Modern UI** - Beautiful, responsive interface with warm color scheme
- 🎛️ **Custom Duration** - Generate 5-30 seconds of music
- 🔊 **Built-in Audio Player** - Play, pause, seek, and download generated tracks
- 💡 **Example Prompts** - Get inspiration from pre-written prompts
- 📜 **Generation History** - Keep track of your recent creations

## Tech Stack

### Backend
- **Flask** - Python web framework
- **PyTorch** - Deep learning framework
- **Transformers** - Hugging Face library for MusicGen model
- **SciPy** - Audio file handling

### Frontend
- **React 18** - UI framework
- **Axios** - HTTP client
- **React Icons** - Icon library

## Project Structure

```
musicgen-project/
├── backend/
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   └── generated_music/    # Generated audio files
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── MusicGenerator.js
│   │   │   ├── MusicGenerator.css
│   │   │   ├── AudioPlayer.js
│   │   │   └── AudioPlayer.css
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask server:
   ```bash
   python app.py
   ```

   The backend will start on `http://localhost:5000`

   **Note:** The first run will download the MusicGen model (~2GB), which may take several minutes.

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will open at `http://localhost:3000`

## Usage

1. Open the app in your browser at `http://localhost:3000`
2. Enter a description of the music you want to generate
3. Adjust the duration slider (5-30 seconds)
4. Click "Generate Music"
5. Wait for the AI to create your music (10-30 seconds)
6. Play your generated track using the built-in audio player
7. Download the audio file if you like it!

## Example Prompts

- "Smooth jazz with piano and saxophone"
- "Upbeat electronic dance music with heavy bass"
- "Calm acoustic guitar melody for relaxation"
- "Epic orchestral soundtrack with strings and percussion"
- "Lo-fi hip hop beats for studying"

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Check API and model status |
| `/generate` | POST | Generate music from prompt |
| `/audio/<filename>` | GET | Stream audio file |
| `/download/<filename>` | GET | Download audio file |

### Generate Music Request

```json
POST /generate
{
  "prompt": "upbeat jazz with saxophone",
  "duration": 10
}
```

### Generate Music Response

```json
{
  "success": true,
  "filename": "musicgen_20260103_120000_abc12345.wav",
  "message": "Music generated successfully!",
  "duration": 10,
  "generation_time": 15.5,
  "file_size_mb": 0.64,
  "prompt": "upbeat jazz with saxophone"
}
```

## Performance Notes

- **CPU**: Generation takes 15-45 seconds per track
- **GPU (CUDA)**: Generation takes 5-15 seconds per track
- **Memory**: Requires ~4GB RAM for the model
- **Audio Format**: WAV, 32kHz sample rate

## Troubleshooting

### Model Loading Issues
- Ensure you have at least 4GB of RAM available
- Check your internet connection for model download

### CORS Errors
- Make sure the backend is running on port 5000
- Check that CORS is configured correctly in app.py

### Audio Not Playing
- Ensure the generated_music folder has proper permissions
- Try a different browser if audio won't play

## License

MIT License - Feel free to use and modify!

## Credits

- [Facebook MusicGen](https://github.com/facebookresearch/audiocraft) - AI Model
- [Hugging Face Transformers](https://huggingface.co/) - Model hosting
- [React](https://reactjs.org/) - Frontend framework
- [Flask](https://flask.palletsprojects.com/) - Backend framework
