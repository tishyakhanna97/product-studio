import argparse
import io
import os
from typing import Any, Dict

from moviepy import VideoFileClip
import pyktok as pyk
import speech_recognition as sr
from dotenv import load_dotenv
from openai import OpenAI
import json


load_dotenv()
API_KEY = os.getenv("API_KEY")
client = OpenAI(api_key=API_KEY)


DEFAULT_TIKTOK_URL = (
    "https://www.tiktok.com/@mamasuessouthernkitchen/video/7310064272967535914"
)


def download_tiktok_audio(url: str) -> str:
    """
    Download a TikTok, extract audio only, and return path to a temporary WAV file.
    (We still touch disk for audio because speech_recognition and moviepy expect files,
    but we don't keep the video.)
    """
    # pyktok still writes the mp4; we just delete it after extracting audio
    pyk.save_tiktok(url, True, "video_data.csv")

    video_path = "_".join(url.split("/")[-3:]) + ".mp4"
    audio_path = video_path.replace(".mp4", ".wav")

    # Extract audio track
    video = VideoFileClip(video_path)
    audio = video.audio
    audio.write_audiofile(audio_path)
    video.close()

    # Remove video file so we’re not “saving the video”
    if os.path.exists(video_path):
        os.remove(video_path)

    return audio_path


def transcribe_audio(audio_path: str) -> str:
    """
    Transcribe a WAV file to text using Google Speech API via speech_recognition.
    Replace with Whisper/OpenAI if you want higher accuracy.
    """
    recognizer = sr.Recognizer()
    recognizer.pause_threshold = 10

    with sr.AudioFile(audio_path) as source:
        audio_data = recognizer.record(source)

    text = recognizer.recognize_google(audio_data)

    # Optionally delete audio file after use
    if os.path.exists(audio_path):
        os.remove(audio_path)

    return text


def extract_recipe_with_chatgpt(transcript: str) -> Dict[str, Any]:
    """
    Send the transcript to ChatGPT and extract a structured recipe:
    - title
    - ingredients: [{name, amount, unit, notes}]
    - steps: [step strings]
    - notes: optional
    """
    system_prompt = (
        "You are a recipe parser. You receive a transcript of a cooking video.\n"
        "Return a **strict** JSON object with this exact schema:\n"
        "{\n"
        '  "title": string,\n'
        '  "servings": string,\n'
        '  "ingredients": [\n'
        "    {\n"
        '      "name": string,\n'
        '      "amount": string,   // keep as string, do NOT drop fractions\n'
        '      "unit": string,     // e.g. cup, tbsp, tsp, g, ml, etc.\n'
        '      "notes": string     // e.g. chopped, minced, optional; "" if none\n'
        "    }\n"
        "  ],\n"
        '  "steps": [string],\n'
        '  "notes": [string]\n'
        "}\n"
        "Only output valid JSON, no comments, no extra text."
    )

    user_prompt = (
        "Here is the transcript of a cooking video. "
        "Extract the recipe according to the schema:\n\n"
        f"{transcript}"
    )

    resp = client.chat.completions.create(
        model="gpt-4.1-mini",
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=0,
    )

    return json.loads(resp.choices[0].message.content)


def transcribe_tiktok_and_extract_recipe(
    url: str = DEFAULT_TIKTOK_URL,
) -> Dict[str, Any]:
    """
    End-to-end pipeline:
    1. Download TikTok and strip audio (video deleted).
    2. Transcribe audio to text.
    3. Send transcript to ChatGPT API to extract structured recipe.
    """
    audio_path = download_tiktok_audio(url)
    transcript = transcribe_audio(audio_path)
    recipe = extract_recipe_with_chatgpt(transcript)
    return recipe
