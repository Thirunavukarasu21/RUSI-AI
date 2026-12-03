import cv2
import torch
import time
import tempfile
import os
from transformers import AutoProcessor, AutoModelForImageTextToText

# -------------------------------
# CONFIG
# -------------------------------
MODEL_PATH = "HuggingFaceTB/SmolVLM2-500M-Video-Instruct"
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
CAPTURE_INTERVAL = 6      # seconds between model runs
FRAMES_PER_CAPTURE = 20   # how many frames to record per clip
FPS = 5                   # frames per second for temporary video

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
# SETUP CAMERA
# -------------------------------
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    raise RuntimeError("❌ Could not open webcam. Check camera access.")

print("📷 Webcam active. Press 'q' to quit.\n")

last_capture_time = 0

# -------------------------------
# MAIN LOOP
# -------------------------------
while True:
    ret, frame = cap.read()
    if not ret:
        print("⚠️ Frame capture failed.")
        break

    cv2.imshow("SmolVLM2 Live View (press 'q' to exit)", frame)

    current_time = time.time()
    if current_time - last_capture_time >= CAPTURE_INTERVAL:
        print("🎥 Recording short clip for analysis...")
        frames = []
        for _ in range(FRAMES_PER_CAPTURE):
            ret, f = cap.read()
            if not ret:
                break
            frames.append(f)
            time.sleep(1 / FPS)

        # Save clip to a temporary MP4 file
        tmp_video_path = os.path.join(tempfile.gettempdir(), "temp_clip.mp4")
        height, width, _ = frames[0].shape
        out = cv2.VideoWriter(tmp_video_path, cv2.VideoWriter_fourcc(*'mp4v'), FPS, (width, height))
        for f in frames:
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

        print("\n📝 MODEL SAYS:")
        print("---------------------------------------------------")
        print(generated_texts[0])
        print("---------------------------------------------------\n")

        last_capture_time = current_time

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
print("👋 Webcam closed. Exiting.")
