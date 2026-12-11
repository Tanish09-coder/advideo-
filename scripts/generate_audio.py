import asyncio
import json
import math
import os
import wave
import numpy as np
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_AUDIO_DIR = os.path.join(BASE_DIR, "public", "audio")
SRC_AUDIO_DIR = os.path.join(BASE_DIR, "src", "assets", "audio")
os.makedirs(PUBLIC_AUDIO_DIR, exist_ok=True)
os.makedirs(SRC_AUDIO_DIR, exist_ok=True)

CLIPS = [
    # Scene 1 (0 - 8s)
    {
        "id": "s1_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "Doctor बनना सिर्फ़ patients को treat करना नहीं होता, हर दिन हम अपना time और attention उनके लिए plan करते हैं।",
        "subtitle": "Doctor banna sirf patients ko treat karna nahi hota… Har din hum apna time aur attention unke liye plan karte hain.",
    },
    # Scene 2 (8 - 17s)
    {
        "id": "s2_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "कल मैंने एक patient का appointment fix किया था, लेकिन आज, वो patient आया ही नहीं।",
        "subtitle": "Kal maine ek patient ka appointment fix kiya tha. Lekin aaj… woh patient aaya hi nahi.",
    },
    {
        "id": "s2_soft",
        "speaker": "doctor_soft",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+14%",
        "pitch": "-5Hz",
        "tts_text": "शायद appointment भूल गया होगा।",
        "subtitle": '"Shayad appointment bhool gaya hoga…"',
    },
    # Scene 3 (17 - 25s)
    {
        "id": "s3_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+30%",
        "pitch": "+0Hz",
        "tts_text": "हो सकता है patient busy हो गया हो, या appointment याद ही ना रहा हो, लेकिन एक missed appointment का मतलब है, मेरा valuable time waste होना।",
        "subtitle": "Ho sakta hai patient busy ho gaya ho… ya appointment yaad hi na raha ho. Lekin ek missed appointment ka matlab hai… mera valuable time waste hona.",
    },
    # Scene 4 (25 - 36s)
    {
        "id": "s4_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "इसीलिए मैंने choose किया Sure Plus, अब मेरे patients को appointment के लिए call और WhatsApp reminders मिलते हैं, ताकि उन्हें अपना appointment याद रहे।",
        "subtitle": "Isiliye maine choose kiya Sure+. Ab mere patients ko appointment ke liye call aur WhatsApp reminders milte hain… taaki unhe apna appointment yaad rahe.",
    },
    # Scene 5 (36 - 41s)
    {
        "id": "s5_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+28%",
        "pitch": "+0Hz",
        "tts_text": "छोटी सी reminder, लेकिन clinic के daily management में एक बड़ा difference.",
        "subtitle": "Chhoti si reminder… lekin clinic ke daily management mein ek bada difference.",
    },
    # Scene 6 (41 - 45s)
    {
        "id": "s6_vo",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+26%",
        "pitch": "+0Hz",
        "tts_text": "Sure Plus के साथ, stay connected with your patients. Start your free trial today!",
        "subtitle": "Sure+ ke saath, stay connected with your patients. Start your free trial today!",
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


def save_wav(filename: str, samples: np.ndarray, sr: int = 44100):
    path = os.path.join(PUBLIC_AUDIO_DIR, filename)
    clipped = np.clip(samples, -0.98, 0.98)
    pcm = (clipped * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"Saved WAV {filename} ({len(samples)/sr:.2f}s)")


def synth_sfx_and_bgm():
    sr = 44100
    rng = np.random.default_rng(108)

    # 1. Clock tick-tock (1.6s)
    t_clk = np.linspace(0, 1.6, int(sr * 1.6), endpoint=False)
    clk = np.zeros_like(t_clk)
    for st, freq in [(0.1, 1450.0), (0.6, 1180.0), (1.1, 1450.0)]:
        mask = t_clk >= st
        dt = t_clk[mask] - st
        env = np.exp(-dt * 55.0)
        clk[mask] += 0.35 * env * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_clock_tick.wav", clk, sr)

    # 2. Clinic entrance door chime (0.7s)
    t_door = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    door = np.zeros_like(t_door)
    for st, freq in [(0.0, 1046.5), (0.14, 1318.5)]:
        mask = t_door >= st
        dt = t_door[mask] - st
        env = np.exp(-dt * 8.0) * (1 - np.exp(-dt * 260.0))
        door[mask] += 0.35 * env * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_door_chime.wav", door, sr)

    # 3. Phone ringtone (1.3s)
    t_ring = np.linspace(0, 1.3, int(sr * 1.3), endpoint=False)
    ring = np.zeros_like(t_ring)
    notes = [(0.00, 880.0), (0.11, 1108.73), (0.22, 1318.51), (0.33, 1760.0),
             (0.65, 880.0), (0.76, 1108.73), (0.87, 1318.51), (0.98, 1760.0)]
    for start, freq in notes:
        mask = t_ring >= start
        dt = t_ring[mask] - start
        env = np.exp(-dt * 12.0) * (1 - np.exp(-dt * 250.0))
        ring[mask] += 0.34 * env * (np.sin(2 * np.pi * freq * dt) + 0.25 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_phone_ring.wav", ring, sr)

    # 4. WhatsApp notification chime (0.5s)
    t_notif = np.linspace(0, 0.5, int(sr * 0.5), endpoint=False)
    notif = np.zeros_like(t_notif)
    for start, freq in [(0.0, 987.77), (0.085, 1318.51)]:
        mask = t_notif >= start
        dt = t_notif[mask] - start
        env = np.exp(-dt * 10.5) * (1 - np.exp(-dt * 300.0))
        notif[mask] += 0.42 * env * (np.sin(2 * np.pi * freq * dt) + 0.15 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_notification.wav", notif, sr)

    # 5. Footsteps (0.7s)
    t_step = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    steps = np.zeros_like(t_step)
    for st in [0.05, 0.38]:
        mask = t_step >= st
        dt = t_step[mask] - st
        steps[mask] += 0.24 * np.exp(-dt * 38.0) * np.sin(2 * np.pi * 115.0 * dt)
    save_wav("sfx_footsteps.wav", steps, sr)

    # 6. Whoosh (0.42s)
    t_w = np.linspace(0, 0.42, int(sr * 0.42), endpoint=False)
    w_smooth = np.convolve(np.diff(rng.normal(0, 1, len(t_w)), prepend=0), np.ones(18) / 18.0, mode="same")
    w_env = np.sin(np.pi * t_w / 0.42) ** 1.6
    save_wav("sfx_whoosh.wav", 0.35 * w_smooth * w_env + 0.1 * np.sin(2 * np.pi * (240 + 340 * t_w) * t_w) * w_env, sr)

    # 7. Sparkle chime (0.7s)
    t_sp = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    spark = np.zeros_like(t_sp)
    for start, freq in [(0.0, 783.99), (0.07, 987.77), (0.14, 1174.66), (0.21, 1567.98)]:
        mask = t_sp >= start
        dt = t_sp[mask] - start
        env = np.exp(-dt * 8.0) * (1 - np.exp(-dt * 280.0))
        spark[mask] += 0.28 * env * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_sparkle.wav", spark, sr)

    # 8. Emotional -> Uplifting 46s Instrumental Story Score
    # 0..25s: Warm emotional felt-piano & soft strings (Am - F - C - G)
    # 25..46s: Hopeful bright Sure+ transition (C - G - Am - F with warm chime arpeggios)
    dur = 46.0
    n_tot = int(dur * sr)
    buf = np.zeros(n_tot, dtype=np.float64)

    def add_tone(start_s, freq, dur_s, amp, decay=2.2, bright=False):
        idx0 = int(start_s * sr)
        if idx0 >= n_tot:
            return
        idx1 = min(n_tot, idx0 + int(dur_s * sr))
        dt = np.arange(idx1 - idx0) / sr
        env = (1.0 - np.exp(-dt * 80.0)) * np.exp(-dt * decay)
        sig = np.sin(2 * np.pi * freq * dt) + 0.22 * np.sin(4 * np.pi * freq * dt) * np.exp(-dt * 2.5)
        if bright:
            sig += 0.1 * np.sin(6 * np.pi * freq * dt) * np.exp(-dt * 5.0)
        buf[idx0:idx1] += amp * env * sig

    # Part A (0 - 25s): Gentle emotional piano progression (2.5s per bar x 10 bars)
    emo_chords = [
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
        [130.81, 261.63, 329.63, 392.00],  # C
        [196.00, 246.94, 293.66, 392.00],  # G
    ]
    for b in range(10):
        t0 = b * 2.5
        ch = emo_chords[b % 4]
        add_tone(t0, ch[0] * 0.5, 2.4, 0.08, decay=1.4)
        for step, ni in enumerate([1, 2, 3, 2]):
            add_tone(t0 + step * 0.62, ch[ni], 1.3, 0.06, decay=2.4)

    # Part B (25 - 46s): Uplifting hopeful resolution (2.0s per bar x 11 bars)
    up_chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 293.66, 392.00, 493.88],  # G
        [220.00, 329.63, 440.00, 523.25],  # Am
        [174.61, 261.63, 349.23, 440.00],  # F
    ]
    for b in range(11):
        t0 = 25.0 + b * 2.0
        if t0 >= dur:
            break
        ch = up_chords[b % 4]
        add_tone(t0, ch[0] * 0.5, 1.9, 0.1, decay=1.8)
        for f in ch:
            add_tone(t0, f, 1.8, 0.04, decay=1.9)
        for step, ni in enumerate([0, 1, 2, 3, 2, 3, 1, 2]):
            add_tone(t0 + step * 0.25, ch[ni] * (2.0 if step in (3, 5) else 1.0), 0.35, 0.065, decay=6.5, bright=True)

    fade_in = int(0.5 * sr)
    buf[:fade_in] *= np.linspace(0, 1, fade_in)
    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.52
    save_wav("bgm_clinic_story.wav", buf, sr)


async def main():
    await generate_tts_clips()
    synth_sfx_and_bgm()


if __name__ == "__main__":
    asyncio.run(main())
