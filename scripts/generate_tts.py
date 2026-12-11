import asyncio
import json
import os
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_AUDIO_DIR = os.path.join(BASE_DIR, "public", "audio")
SRC_AUDIO_DIR = os.path.join(BASE_DIR, "src", "assets", "audio")
os.makedirs(PUBLIC_AUDIO_DIR, exist_ok=True)
os.makedirs(SRC_AUDIO_DIR, exist_ok=True)

CLIPS = [
    # Scene 1
    {
        "id": "s1_narrator_a",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Running a clinic is not just about treating patients.",
        "subtitle": "Running a clinic is not just about treating patients.",
    },
    {
        "id": "s1_narrator_b",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Sometimes, even after the consultation, patients face small problems that create big frustrations.",
        "subtitle": "Sometimes, even after the consultation, patients face small problems that create big frustrations.",
    },
    # Scene 2
    {
        "id": "s2_riya",
        "speaker": "riya",
        "voice": "en-IN-NeerjaExpressiveNeural",
        "rate": "+32%",
        "pitch": "+4Hz",
        "tts_text": "Oh no! I completely forgot my doctor's appointment!",
        "subtitle": "Riya: \"Oh no! I completely forgot my doctor's appointment!\"",
    },
    {
        "id": "s2_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Meet Riya. She had an appointment with her doctor, but her busy schedule made her forget.",
        "subtitle": "Meet Riya. She had an appointment with her doctor, but her busy schedule made her forget.",
    },
    {
        "id": "s2_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "But with Sure Plus, Riya receives appointment reminders through calls and WhatsApp, helping her remember her visit.",
        "subtitle": "But with Sure+, Riya receives appointment reminders through calls and WhatsApp, helping her remember her visit.",
    },
    # Scene 3
    {
        "id": "s3_priya",
        "speaker": "priya",
        "voice": "en-IN-NeerjaNeural",
        "rate": "+32%",
        "pitch": "+8Hz",
        "tts_text": "Where did I keep that prescription? I need it right now!",
        "subtitle": "Priya: \"Where did I keep that prescription? I need it right now!\"",
    },
    {
        "id": "s3_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Meet Priya. She needs her prescription, but finding that little piece of paper becomes a big task.",
        "subtitle": "Meet Priya. She needs her prescription, but finding that little piece of paper becomes a big task.",
    },
    {
        "id": "s3_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, Priya can easily access her prescription on her phone.",
        "subtitle": "With Sure+, Priya can easily access her prescription on her phone.",
    },
    # Scene 4
    {
        "id": "s4_doctor",
        "speaker": "doctor",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+30%",
        "pitch": "-8Hz",
        "tts_text": "Could you show me your previous report?",
        "subtitle": "Doctor: \"Could you show me your previous report?\"",
    },
    {
        "id": "s4_jiya",
        "speaker": "jiya",
        "voice": "en-IN-NeerjaNeural",
        "rate": "+32%",
        "pitch": "-6Hz",
        "tts_text": "I had it somewhere, doctor... but I can't find it!",
        "subtitle": "Jiya: \"I had it somewhere, doctor… but I can't find it!\"",
    },
    {
        "id": "s4_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Meet Jiya. She needs her previous medical report, but it's lost somewhere among all her documents.",
        "subtitle": "Meet Jiya. She needs her previous medical report, but it's lost somewhere among all her documents.",
    },
    {
        "id": "s4_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, Jiya can access her previous report right on her phone.",
        "subtitle": "With Sure+, Jiya can access her previous report right on her phone.",
    },
    # Scene 5
    {
        "id": "s5_bill",
        "speaker": "bill_patient",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+32%",
        "pitch": "+7Hz",
        "tts_text": "I need my consultation bill... but where did I keep it?",
        "subtitle": "Patient: \"I need my consultation bill… but where did I keep it?\"",
    },
    {
        "id": "s5_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "And sometimes, even finding a consultation bill becomes a challenge.",
        "subtitle": "And sometimes, even finding a consultation bill becomes a challenge.",
    },
    {
        "id": "s5_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, patients can receive their bills on WhatsApp and find them whenever they need them.",
        "subtitle": "With Sure+, patients can receive their bills on WhatsApp and find them whenever they need them.",
    },
    # Scene 6
    {
        "id": "s6_narrator_a",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "One clinic. Four everyday problems. One smarter way to stay connected.",
        "subtitle": "One clinic. Four everyday problems. One smarter way to stay connected.",
    },
    {
        "id": "s6_narrator_b",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+42%",
        "pitch": "+0Hz",
        "tts_text": "Sure Plus makes the patient experience easier, even beyond the clinic.",
        "subtitle": "Sure+ makes the patient experience easier, even beyond the clinic.",
    },
    # Scene 7
    {
        "id": "s7_narrator_a",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+40%",
        "pitch": "+0Hz",
        "tts_text": "Doctor, don't let patients slip through the cracks. Stay connected. Make every interaction count.",
        "subtitle": "Doctor, don't let patients slip through the cracks. Stay connected. Make every interaction count.",
    },
    {
        "id": "s7_narrator_b",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+40%",
        "pitch": "+0Hz",
        "tts_text": "Choose Sure Plus. Take care of your patients, even after they leave your clinic.",
        "subtitle": "Choose Sure+. Take care of your patients, even after they leave your clinic.",
    },
]


def mp3_duration_seconds(path: str) -> float:
    BITRATES_V1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    BITRATES_V2_L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    SAMPLERATES_V1 = [44100, 48000, 32000, 0]
    SAMPLERATES_V2 = [22050, 24000, 16000, 0]
    SAMPLERATES_V25 = [11025, 12000, 8000, 0]

    with open(path, "rb") as f:
        data = f.read()

    pos = 0
    if data[:3] == b"ID3":
        size = (
            ((data[6] & 0x7F) << 21)
            | ((data[7] & 0x7F) << 14)
            | ((data[8] & 0x7F) << 7)
            | (data[9] & 0x7F)
        )
        pos = 10 + size

    total_samples = 0
    sample_rate = 24000
    n = len(data)
    while pos + 4 <= n:
        if data[pos] == 0xFF and (data[pos + 1] & 0xE0) == 0xE0:
            b1, b2 = data[pos + 1], data[pos + 2]
            ver = (b1 >> 3) & 0x03
            layer = (b1 >> 1) & 0x03
            br_idx = (b2 >> 4) & 0x0F
            sr_idx = (b2 >> 2) & 0x03
            padding = (b2 >> 1) & 0x01

            if ver == 1 or layer != 1 or br_idx == 0 or br_idx == 15 or sr_idx == 3:
                pos += 1
                continue

            if ver == 3:
                sr = SAMPLERATES_V1[sr_idx]
                br = BITRATES_V1_L3[br_idx] * 1000
                samples_per_frame = 1152
                frame_len = (144 * br // sr) + padding
            else:
                sr = SAMPLERATES_V2[sr_idx] if ver == 2 else SAMPLERATES_V25[sr_idx]
                br = BITRATES_V2_L3[br_idx] * 1000
                samples_per_frame = 576
                frame_len = (72 * br // sr) + padding

            if frame_len <= 0 or pos + frame_len > n:
                break
            sample_rate = sr
            total_samples += samples_per_frame
            pos += frame_len
        else:
            pos += 1

    return total_samples / sample_rate if total_samples > 0 else 0.0


async def generate_tts_clips():
    timings = {}
    total_speech = 0.0
    for clip in CLIPS:
        out_path = os.path.join(PUBLIC_AUDIO_DIR, f"{clip['id']}.mp3")
        comm = edge_tts.Communicate(
            clip["tts_text"],
            voice=clip["voice"],
            rate=clip["rate"],
            pitch=clip["pitch"],
            boundary="WordBoundary",
        )
        words = []
        audio_bytes = bytearray()
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                audio_bytes.extend(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append(
                    {
                        "text": chunk["text"],
                        "start": round(chunk["offset"] / 10_000_000, 3),
                        "end": round((chunk["offset"] + chunk["duration"]) / 10_000_000, 3),
                    }
                )
        with open(out_path, "wb") as f:
            f.write(audio_bytes)
        dur = mp3_duration_seconds(out_path)
        if dur <= 0 and words:
            dur = words[-1]["end"] + 0.15
        speech_end = round(words[-1]["end"] + 0.08, 3) if words else round(dur, 3)
        total_speech += speech_end
        timings[clip["id"]] = {
            "file": f"audio/{clip['id']}.mp3",
            "speaker": clip["speaker"],
            "duration": round(dur, 3),
            "speechEnd": speech_end,
            "subtitle": clip["subtitle"],
            "words": words,
        }
        print(f"Generated {clip['id']}.mp3 -> dur={dur:.2f}s, speechEnd={speech_end:.2f}s")

    timings_path = os.path.join(SRC_AUDIO_DIR, "timings.json")
    with open(timings_path, "w", encoding="utf-8") as f:
        json.dump(timings, f, indent=2, ensure_ascii=False)
    print(f"Total pure speechEnd sum: {total_speech:.2f}s -> {timings_path}")


if __name__ == "__main__":
    asyncio.run(generate_tts_clips())
