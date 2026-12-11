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
    # Scene 1 (0 - 10s)
    {
        "id": "s1_doctor1",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "Clinic में patient देखना तो आसान है, पर bill और paperwork में बहुत time जाता है!",
        "subtitle": "Clinic mein patient dekhna toh aasan hai, par bill aur paperwork mein bahut time jaata hai!",
    },
    {
        "id": "s1_patient",
        "speaker": "patient",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+20%",
        "pitch": "+5Hz",
        "tts_text": "Doctor, मेरा पुराना bill मिल जाएगा?",
        "subtitle": 'Patient: "Doctor, mera purana bill mil jayega?"',
    },
    {
        "id": "s1_doctor2",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "और पुराने bills ढूँढना, पूरा desk बिखर जाता है!",
        "subtitle": "Aur purane bills dhoondhna… poora desk bikhar jaata hai!",
    },
    # Scene 2 (10 - 16s)
    {
        "id": "s2_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "Next patient wait कर रहा है, और reception अभी तक paper ढूँढने में अटका है!",
        "subtitle": "Next patient wait kar raha hai, aur reception abhi tak paper dhoondhne mein atka hai!",
    },
    # Scene 3 (16 - 26s)
    {
        "id": "s3_doctor1",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "फिर मैंने choose किया Sure Plus! अब एक click में digital consultation bill बन जाता है।",
        "subtitle": "Phir maine choose kiya Sure+! Ab ek click mein digital consultation bill ban jaata hai.",
    },
    {
        "id": "s3_doctor2",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "और patient को तुरंत WhatsApp पर bill मिल जाता है, बिना किसी paper के!",
        "subtitle": "Aur patient ko turant WhatsApp par bill mil jaata hai—bina kisi paper ke!",
    },
    # Scene 4 (26 - 34s)
    {
        "id": "s4_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "अब reception भी organised है, कोई paper searching नहीं! मैं आराम से अपने patients पर focus करता हूँ।",
        "subtitle": "Ab reception bhi organised hai, koi paper searching nahi! Main aaraam se apne patients par focus karta hoon.",
    },
    # Scene 5 (34 - 40s)
    {
        "id": "s5_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+25%",
        "pitch": "+0Hz",
        "tts_text": "Less paperwork, more focus on patients! Choose Sure Plus, start your free trial today!",
        "subtitle": "Less paperwork, more focus on patients! Choose Sure+—start your free trial today!",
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
            dur = words[-1]["end"] + 0.12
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
