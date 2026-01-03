"""
MusicGen AI - Flask Backend
Generates custom music using Facebook's MusicGen model from Hugging Face Transformers
"""

import os
import time
import uuid
import logging
from pathlib import Path

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://127.0.0.1:3000"])

# Configuration
GENERATED_MUSIC_DIR = Path(__file__).parent / "generated_music"
GENERATED_MUSIC_DIR.mkdir(exist_ok=True)
MAX_DURATION = 30
DEFAULT_DURATION = 10
SAMPLE_RATE = 32000

# Global model variables (loaded once at startup)
model = None
processor = None
model_loaded = False
model_loading_error = None


def load_model():
    """Load the MusicGen model at startup."""
    global model, processor, model_loaded, model_loading_error
    
    try:
        logger.info("Loading MusicGen model (facebook/musicgen-small)...")
        
        from transformers import AutoProcessor, MusicgenForConditionalGeneration
        import torch
        
        # Load processor and model
        processor = AutoProcessor.from_pretrained("facebook/musicgen-small")
        model = MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small")
        
        # Move to GPU if available
        device = "cuda" if torch.cuda.is_available() else "cpu"
        model = model.to(device)
        logger.info(f"Model loaded successfully on {device}")
        
        model_loaded = True
        
    except Exception as e:
        model_loading_error = str(e)
        logger.error(f"Failed to load model: {e}")
        model_loaded = False


def cleanup_old_files(max_age_hours=24):
    """Remove generated files older than max_age_hours."""
    try:
        current_time = time.time()
        max_age_seconds = max_age_hours * 3600
        
        for file_path in GENERATED_MUSIC_DIR.glob("*.wav"):
            if current_time - file_path.stat().st_mtime > max_age_seconds:
                file_path.unlink()
                logger.info(f"Cleaned up old file: {file_path.name}")
    except Exception as e:
        logger.error(f"Error during cleanup: {e}")


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint - returns API and model status."""
    return jsonify({
        "status": "healthy",
        "model_loaded": model_loaded,
        "model_error": model_loading_error,
        "generated_music_dir": str(GENERATED_MUSIC_DIR),
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
    })


@app.route('/generate', methods=['POST'])
def generate_music():
    """
    Generate music from a text prompt using MusicGen.
    
    Request JSON:
        - prompt (str): Text description of the music to generate
        - duration (int, optional): Duration in seconds (5-30, default 10)
    
    Returns:
        - JSON with success status, filename, and message
    """
    global model, processor
    
    # Check if model is loaded
    if not model_loaded:
        return jsonify({
            "success": False,
            "error": "Model not loaded. Please wait for the model to load or check server logs.",
            "model_error": model_loading_error
        }), 503
    
    # Parse request data
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                "success": False,
                "error": "No JSON data provided"
            }), 400
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Invalid JSON: {str(e)}"
        }), 400
    
    # Validate prompt
    prompt = data.get('prompt', '').strip()
    if not prompt:
        return jsonify({
            "success": False,
            "error": "Prompt is required. Please describe the music you want to generate."
        }), 400
    
    if len(prompt) > 500:
        return jsonify({
            "success": False,
            "error": "Prompt too long. Please keep it under 500 characters."
        }), 400
    
    # Validate duration
    try:
        duration = int(data.get('duration', DEFAULT_DURATION))
        duration = max(5, min(duration, MAX_DURATION))  # Clamp between 5-30
    except (ValueError, TypeError):
        duration = DEFAULT_DURATION
    
    logger.info(f"Generating music - Prompt: '{prompt[:50]}...', Duration: {duration}s")
    
    try:
        import torch
        import scipy.io.wavfile as wavfile
        import numpy as np
        
        # Cleanup old files periodically
        cleanup_old_files()
        
        # Get device
        device = next(model.parameters()).device
        
        # Process the prompt
        inputs = processor(
            text=[prompt],
            padding=True,
            return_tensors="pt"
        ).to(device)
        
        # Calculate max new tokens based on duration
        # MusicGen generates at ~50 tokens per second
        tokens_per_second = 50
        max_new_tokens = int(duration * tokens_per_second)
        
        # Generate audio
        logger.info("Starting audio generation...")
        start_time = time.time()
        
        with torch.no_grad():
            audio_values = model.generate(
                **inputs,
                max_new_tokens=max_new_tokens,
                do_sample=True,
                guidance_scale=3.0
            )
        
        generation_time = time.time() - start_time
        logger.info(f"Audio generated in {generation_time:.2f} seconds")
        
        # Convert to numpy array
        audio_data = audio_values[0, 0].cpu().numpy()
        
        # Normalize audio to prevent clipping
        audio_data = audio_data / np.max(np.abs(audio_data)) * 0.9
        
        # Convert to 16-bit PCM
        audio_data = (audio_data * 32767).astype(np.int16)
        
        # Generate unique filename
        timestamp = time.strftime("%Y%m%d_%H%M%S")
        unique_id = str(uuid.uuid4())[:8]
        filename = f"musicgen_{timestamp}_{unique_id}.wav"
        filepath = GENERATED_MUSIC_DIR / filename
        
        # Save as WAV file
        wavfile.write(str(filepath), SAMPLE_RATE, audio_data)
        logger.info(f"Audio saved to {filename}")
        
        # Get file size
        file_size = filepath.stat().st_size
        file_size_mb = file_size / (1024 * 1024)
        
        return jsonify({
            "success": True,
            "filename": filename,
            "message": "Music generated successfully!",
            "duration": duration,
            "generation_time": round(generation_time, 2),
            "file_size_mb": round(file_size_mb, 2),
            "prompt": prompt
        })
        
    except Exception as e:
        logger.error(f"Error generating music: {e}")
        return jsonify({
            "success": False,
            "error": f"Failed to generate music: {str(e)}"
        }), 500


@app.route('/download/<filename>', methods=['GET'])
def download_file(filename):
    """
    Serve generated audio files for download.
    
    Security: Validates filename to prevent directory traversal attacks.
    """
    # Security: Validate filename
    if not filename or '..' in filename or '/' in filename or '\\' in filename:
        return jsonify({
            "success": False,
            "error": "Invalid filename"
        }), 400
    
    # Only allow .wav files
    if not filename.endswith('.wav'):
        return jsonify({
            "success": False,
            "error": "Invalid file type"
        }), 400
    
    filepath = GENERATED_MUSIC_DIR / filename
    
    # Check if file exists
    if not filepath.exists():
        return jsonify({
            "success": False,
            "error": "File not found"
        }), 404
    
    try:
        return send_file(
            filepath,
            mimetype='audio/wav',
            as_attachment=True,
            download_name=filename
        )
    except Exception as e:
        logger.error(f"Error serving file {filename}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to serve file"
        }), 500


@app.route('/audio/<filename>', methods=['GET'])
def stream_audio(filename):
    """
    Stream audio file for playback in the browser.
    
    Security: Validates filename to prevent directory traversal attacks.
    """
    # Security: Validate filename
    if not filename or '..' in filename or '/' in filename or '\\' in filename:
        return jsonify({
            "success": False,
            "error": "Invalid filename"
        }), 400
    
    # Only allow .wav files
    if not filename.endswith('.wav'):
        return jsonify({
            "success": False,
            "error": "Invalid file type"
        }), 400
    
    filepath = GENERATED_MUSIC_DIR / filename
    
    # Check if file exists
    if not filepath.exists():
        return jsonify({
            "success": False,
            "error": "File not found"
        }), 404
    
    try:
        return send_file(
            filepath,
            mimetype='audio/wav'
        )
    except Exception as e:
        logger.error(f"Error streaming file {filename}: {e}")
        return jsonify({
            "success": False,
            "error": "Failed to stream file"
        }), 500


# Load model when the app starts
with app.app_context():
    load_model()


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
