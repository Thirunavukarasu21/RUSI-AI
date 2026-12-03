"""
Live Gemini AI + Camera + Audio Example (Linux-compatible)
Dependencies:
pip install google-genai opencv-python pyaudio pillow
"""

import os
import asyncio
import base64
import io
import traceback
import argparse

import cv2
import pyaudio
import PIL.Image

from google import genai
from google.genai import types

# Audio settings
FORMAT = pyaudio.paInt16
CHANNELS = 1
SEND_SAMPLE_RATE = 16000
RECEIVE_SAMPLE_RATE = 24000
CHUNK_SIZE = 1024

# Model & default mode
MODEL = "models/gemini-2.5-flash-live-preview"
DEFAULT_MODE = "camera"

# ⚠️ For testing only: Hardcoded API key (replace with env var for production)
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options={"api_version": "v1beta"}
)

CONFIG = types.LiveConnectConfig(
    response_modalities=["TEXT", "AUDIO"],
    media_resolution="MEDIA_RESOLUTION_MEDIUM",
    speech_config=types.SpeechConfig(
        voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Zephyr")
        )
    ),
    context_window_compression=types.ContextWindowCompressionConfig(
        trigger_tokens=25600,
        sliding_window=types.SlidingWindow(target_tokens=12800),
    ),
)

pya_instance = pyaudio.PyAudio()


class LiveGemini:
    def __init__(self, video_mode=DEFAULT_MODE, show_preview=True):
        self.video_mode = video_mode
        self.audio_in_queue = None
        self.out_queue = None
        self.session = None
        self.audio_stream = None
        self.show_preview = show_preview  # Show local camera window

    async def send_text(self):
        while True:
            text = await asyncio.to_thread(input, "message > ")
            if text.lower() == "q":
                break
            # Use updated API call
            await self.session.send_realtime_input(input=text or ".")

    async def get_frames(self):
        cap = cv2.VideoCapture(0)
        if not cap.isOpened():
            print("❌ Cannot open camera")
            return
        if self.show_preview:
            print("📷 Camera feed started (press q in window to quit)")

        try:
            while True:
                ret, frame = cap.read()
                if not ret:
                    print("⚠️ Failed to read frame")
                    break

                # Display locally if enabled
                if self.show_preview:
                    cv2.imshow("Camera Feed", frame)
                    if cv2.waitKey(1) & 0xFF == ord('q'):
                        break

                # Convert for Gemini
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                img = PIL.Image.fromarray(frame_rgb)
                img.thumbnail([1024, 1024])
                image_io = io.BytesIO()
                img.save(image_io, format="jpeg")
                image_io.seek(0)

                await self.out_queue.put({
                    "mime_type": "image/jpeg",
                    "data": base64.b64encode(image_io.read()).decode()
                })

                await asyncio.sleep(0.05)  # ~20 FPS
        finally:
            cap.release()
            if self.show_preview:
                cv2.destroyAllWindows()
            print("📷 Camera feed stopped.")

    async def listen_audio(self):
        mic_info = pya_instance.get_default_input_device_info()
        self.audio_stream = await asyncio.to_thread(
            pya_instance.open,
            format=FORMAT,
            channels=CHANNELS,
            rate=SEND_SAMPLE_RATE,
            input=True,
            input_device_index=mic_info["index"],
            frames_per_buffer=CHUNK_SIZE,
        )
        kwargs = {"exception_on_overflow": False}
        while True:
            data = await asyncio.to_thread(self.audio_stream.read, CHUNK_SIZE, **kwargs)
            await self.out_queue.put({"data": data, "mime_type": "audio/pcm"})

    async def send_realtime(self):
        while True:
            msg = await self.out_queue.get()
            await self.session.send_realtime_input(input=msg)

    async def receive_audio(self):
        while True:
            turn = self.session.receive()
            async for response in turn:
                if data := response.data:
                    self.audio_in_queue.put_nowait(data)
                if text := response.text:
                    print(text, end="")
            # Clear leftover audio if interrupted
            while not self.audio_in_queue.empty():
                self.audio_in_queue.get_nowait()

    async def play_audio(self):
        stream = await asyncio.to_thread(
            pya_instance.open,
            format=FORMAT,
            channels=CHANNELS,
            rate=RECEIVE_SAMPLE_RATE,
            output=True,
        )
        while True:
            bytestream = await self.audio_in_queue.get()
            await asyncio.to_thread(stream.write, bytestream)

    async def run(self):
        try:
            async with (
                client.aio.live.connect(model=MODEL, config=CONFIG) as session,
                asyncio.TaskGroup() as tg
            ):
                self.session = session
                self.audio_in_queue = asyncio.Queue()
                self.out_queue = asyncio.Queue(maxsize=10)

                tg.create_task(self.listen_audio())
                tg.create_task(self.send_realtime())
                tg.create_task(self.receive_audio())
                tg.create_task(self.play_audio())
                send_text_task = tg.create_task(self.send_text())

                if self.video_mode == "camera":
                    tg.create_task(self.get_frames())

                await send_text_task
                raise asyncio.CancelledError("User requested exit")

        except asyncio.CancelledError:
            pass
        except ExceptionGroup as EG:
            if self.audio_stream:
                self.audio_stream.close()
            traceback.print_exception(EG)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--mode",
        type=str,
        default=DEFAULT_MODE,
        choices=["camera", "screen", "none"],
        help="Video source: camera, screen, or none"
    )
    parser.add_argument(
        "--preview",
        action="store_true",
        help="Show local camera preview window"
    )
    args = parser.parse_args()
    live_app = LiveGemini(video_mode=args.mode, show_preview=args.preview)
    asyncio.run(live_app.run())
