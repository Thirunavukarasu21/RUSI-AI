import cv2
import torch
import time
import tempfile
import os
import json
from flask import Flask, request, jsonify
from flask_sock import Sock
from transformers import AutoProcessor, AutoModelForImageTextToText

# ------------------------------- 
# CONFIG
# ------------------------------- 
MODEL_PATH = "HuggingFaceTB/SmolVLM2-500M-Video-Instruct"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
FPS = 5  # frames per second for temporary video

# ------------------------------- 
# LOAD MODEL
# ------------------------------- 
print("🚀 Loading SmolVLM2-500M-Video-Instruct ...")
processor = AutoProcessor.from_pretrained(MODEL_PATH)
model = AutoModelForImageTextToText.from_pretrained(
    MODEL_PATH,
    torch_dtype=torch.bfloat16 if torch.cuda.is_available() else torch.float32
).to(DEVICE)
print("✅ Model loaded successfully.\n")

# ------------------------------- 
# FLASK APP
# ------------------------------- 
app = Flask(__name__)
sock = Sock(app)

latest_video_understanding = None

@app.route("/get_video_understanding", methods=['GET'])
def get_video_understanding_route():
    global latest_video_understanding
    if latest_video_understanding:
        return jsonify({"description": latest_video_understanding})
    else:
        return jsonify({"description": "No video understanding available yet."})

@sock.route('/video')
def video(ws):
    global latest_video_understanding
    print("WebSocket connection established.")
    frames = []
    while True:
        data = ws.receive()
        if data:
            frames.append(data)

            if len(frames) >= 20: # Process after receiving 20 frames
                print("🎥 Processing received frames...")
                # Save clip to a temporary MP4 file
                tmp_video_path = os.path.join(tempfile.gettempdir(), "temp_clip.mp4")
                # Assuming frames are received as bytes, decode them first
                # This part might need adjustment based on how frames are sent from the frontend
                # For now, assuming raw bytes of a JPG image
                import numpy as np
                decoded_frames = [cv2.imdecode(np.frombuffer(frame, np.uint8), cv2.IMREAD_COLOR) for frame in frames]
                height, width, _ = decoded_frames[0].shape
                out = cv2.VideoWriter(tmp_video_path, cv2.VideoWriter_fourcc(*'mp4v'), FPS, (width, height))
                for f in decoded_frames:
                    out.write(f)
                out.release()

                print("🧠 Analyzing what the model sees...")

                # Build the input for SmolVLM2 (it expects a path)
                messages = [
                    {
                        "role": "user",
                        "content": [
                            {"type": "video", "path": tmp_video_path},
                            {"type": "text", "text": "Describe this video in detail."},
                        ],
                    }
                ]

                inputs = processor.apply_chat_template(
                    messages,
                    add_generation_prompt=True,
                    tokenize=True,
                    return_dict=True,
                    return_tensors="pt",
                ).to(DEVICE, dtype=torch.bfloat16 if torch.cuda.is_available() else torch.float32)

                with torch.no_grad():
                    generated_ids = model.generate(**inputs, do_sample=False, max_new_tokens=100)
                generated_texts = processor.batch_decode(generated_ids, skip_special_tokens=True)

                latest_video_understanding = generated_texts[0]
                print("\n📝 MODEL SAYS:")
                print("---------------------------------------------------")
                print(latest_video_understanding)
                print("---------------------------------------------------\n")

                ws.send(json.dumps({"description": latest_video_understanding}))
                frames = [] # Reset frames

if __name__ == '__main__':
    app.run(port=5001)