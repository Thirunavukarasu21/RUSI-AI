from flask import Flask, request, jsonify
from ai.ttls import speech_to_text  # Assuming you have this function
import os

app = Flask(__name__)

@app.route('/ai/ttls', methods=['POST'])
def speech_to_text_endpoint():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        audio_file = request.files['file']
        
        if audio_file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Save the file temporarily
        temp_path = f"temp_{audio_file.filename}"
        audio_file.save(temp_path)
        
        # Convert speech to text using your ttls function
        text = speech_to_text(temp_path)
        
        # Clean up temporary file
        os.remove(temp_path)
        
        return jsonify({'text': text})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ...existing code...