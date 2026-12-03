import google.generativeai as genai
import os

try:
    genai.configure(api_key=os.environ["GEMINI_API_KEY"])

    print("Available models that support 'bidiGenerateContent':")
    for m in genai.list_models():
      if 'bidiGenerateContent' in m.supported_generation_methods:
        print(m.name)
except KeyError:
    print("Error: GEMINI_API_KEY environment variable not set.")
except Exception as e:
    print(f"An error occurred: {e}")
