import asyncio
import json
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
    # Scene 1 dialogue
    {
        "id": "s1_patient",
        "speaker": "patient",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+12%",
        "pitch": "+4Hz",
        "tts_text": "Doctor, bill मिल जाएगा?",
        "subtitle": 'Patient: "Doctor, bill mil jayega?"',
    },
    # Scene 3 one short line from Doctor
    {
        "id": "s3_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+15%",
        "pitch": "+0Hz",
        "tts_text": "फिर मैंने choose किया Sure Plus।",
        "subtitle": "Phir maine choose kiya Sure+.",
    },
    # Scene 5 closing line from Doctor
    {
        "id": "s5_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+14%",
        "pitch": "+0Hz",
        "tts_text": "Less paperwork, more focus on patients, Sure Plus.",
        "subtitle": "Less paperwork. More focus on patients. Sure+.",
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
    rng = np.random.default_rng(2026)

    # 1. Busy Clinic Ambience + soft chatter murmur (9.5s)
    t_amb = np.linspace(0, 9.5, int(sr * 9.5), endpoint=False)
    raw_amb = rng.normal(0, 1, len(t_amb))
    lp_amb = np.convolve(raw_amb, np.ones(65) / 65.0, mode="same")
    chatter_mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t_amb) * np.cos(2 * np.pi * 1.1 * t_amb)
    save_wav("sfx_clinic_ambience.wav", 0.14 * lp_amb * chatter_mod, sr)

    # 2. Clinic Printer sound (dot-matrix/receipt zip, 1.4s)
    t_pr = np.linspace(0, 1.4, int(sr * 1.4), endpoint=False)
    pr_carrier = np.sin(2 * np.pi * 320.0 * t_pr) + 0.4 * np.sin(2 * np.pi * 640.0 * t_pr)
    pr_buzz = (np.sin(2 * np.pi * 14.0 * t_pr) > 0).astype(float)
    pr_env = np.exp(-((t_pr - 0.35) / 0.18) ** 2) + 0.85 * np.exp(-((t_pr - 0.95) / 0.16) ** 2)
    save_wav("sfx_printer.wav", 0.22 * pr_carrier * pr_buzz * pr_env, sr)

    # 3. Paper rustle & falling stack (1.2s)
    t_pap = np.linspace(0, 1.2, int(sr * 1.2), endpoint=False)
    bp = np.convolve(np.diff(rng.normal(0, 1, len(t_pap)), prepend=0), np.ones(12) / 12.0, mode="same")
    p_env = (
        np.exp(-((t_pap - 0.16) / 0.08) ** 2)
        + 0.9 * np.exp(-((t_pap - 0.46) / 0.09) ** 2)
        + 1.0 * np.exp(-((t_pap - 0.82) / 0.12) ** 2)
    )
    save_wav("sfx_paper.wav", 0.48 * bp * p_env, sr)

    # 4. Clock Tick-Tock (2.0s)
    t_clk = np.linspace(0, 2.0, int(sr * 2.0), endpoint=False)
    clk = np.zeros_like(t_clk)
    for st, freq in [(0.1, 1450.0), (0.6, 1180.0), (1.1, 1450.0), (1.6, 1180.0)]:
        mask = t_clk >= st
        dt = t_clk[mask] - st
        clk[mask] += 0.36 * np.exp(-dt * 55.0) * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_clock_tick.wav", clk, sr)

    # 5. Soft UI Click + Sparkle (0.7s)
    t_sp = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    spark = np.zeros_like(t_sp)
    for start, freq in [(0.0, 783.99), (0.07, 987.77), (0.14, 1174.66), (0.21, 1567.98)]:
        mask = t_sp >= start
        dt = t_sp[mask] - start
        spark[mask] += 0.3 * np.exp(-dt * 8.0) * (1 - np.exp(-dt * 280.0)) * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_sparkle.wav", spark, sr)

    # 6. WhatsApp Notification chime (0.5s)
    t_notif = np.linspace(0, 0.5, int(sr * 0.5), endpoint=False)
    notif = np.zeros_like(t_notif)
    for start, freq in [(0.0, 987.77), (0.085, 1318.51)]:
        mask = t_notif >= start
        dt = t_notif[mask] - start
        notif[mask] += 0.44 * np.exp(-dt * 10.5) * (1 - np.exp(-dt * 300.0)) * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_notification.wav", notif, sr)

    # 7. Footsteps (0.7s) & Whoosh (0.42s)
    t_step = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    steps = np.zeros_like(t_step)
    for st in [0.05, 0.38]:
        mask = t_step >= st
        dt = t_step[mask] - st
        steps[mask] += 0.24 * np.exp(-dt * 38.0) * np.sin(2 * np.pi * 115.0 * dt)
    save_wav("sfx_footsteps.wav", steps, sr)

    t_w = np.linspace(0, 0.42, int(sr * 0.42), endpoint=False)
    w_smooth = np.convolve(np.diff(rng.normal(0, 1, len(t_w)), prepend=0), np.ones(18) / 18.0, mode="same")
    w_env = np.sin(np.pi * t_w / 0.42) ** 1.6
    save_wav("sfx_whoosh.wav", 0.34 * w_smooth * w_env + 0.1 * np.sin(2 * np.pi * (240 + 340 * t_w) * t_w) * w_env, sr)

    # 8. Custom 40.5s 3-Act Dynamic Score:
    #    - 0..9s: Light comedic pizzicato bounce (bouncy staccato marimba)
    #    - 9..15s: Slightly dramatic tension (low pulsing bass + minor chords)
    #    - 15..40.5s: Positive, upbeat, uplifting Sure+ groove!
    dur = 40.5
    n_tot = int(dur * sr)
    buf = np.zeros(n_tot, dtype=np.float64)

    def add_tone(start_s, freq, dur_s, amp, decay=5.0, harm=True):
        idx0 = int(start_s * sr)
        if idx0 >= n_tot:
            return
        idx1 = min(n_tot, idx0 + int(dur_s * sr))
        dt = np.arange(idx1 - idx0) / sr
        env = (1.0 - np.exp(-dt * 120.0)) * np.exp(-dt * decay)
        sig = np.sin(2 * np.pi * freq * dt)
        if harm:
            sig += 0.25 * np.sin(4 * np.pi * freq * dt) * np.exp(-dt * 3.0)
        buf[idx0:idx1] += amp * env * sig

    # Act 1 (0 - 9s): Light comedic pizzicato
    pizz_notes = [261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23]
    for step in range(36):
        t0 = step * 0.25
        if t0 >= 9.0:
            break
        f = pizz_notes[step % len(pizz_notes)] * (1.0 if step % 2 == 0 else 1.25)
        add_tone(t0, f, 0.2, 0.085, decay=14.0)
        if step % 2 == 0:
            add_tone(t0, 130.81 if (step // 4) % 2 == 0 else 146.83, 0.25, 0.09, decay=8.0, harm=False)

    # Act 2 (9 - 15s): Slightly dramatic tension
    for bar_i in range(3):
        t0 = 9.0 + bar_i * 2.0
        for p in range(4):
            add_tone(t0 + p * 0.5, 110.0, 0.45, 0.13, decay=4.5, harm=False)
        for f in [220.0, 261.63, 311.13]:  # A minor / diminished tension
            add_tone(t0, f, 1.9, 0.045, decay=1.8, harm=False)

    # Act 3 (15 - 40.5s): Positive, bright, upbeat major groove
    up_chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 293.66, 392.00, 493.88],  # G
        [220.00, 329.63, 440.00, 523.25],  # Am
        [174.61, 261.63, 349.23, 440.00],  # F
    ]
    roots = [130.81, 98.00, 110.00, 87.31]
    for b in range(13):
        t0 = 15.0 + b * 2.0
        if t0 >= dur:
            break
        ch = up_chords[b % 4]
        root = roots[b % 4]
        add_tone(t0, root, 0.8, 0.12, decay=3.2, harm=False)
        add_tone(t0 + 1.0, root * 1.5, 0.7, 0.09, decay=3.5, harm=False)
        for f in ch:
            add_tone(t0, f, 1.8, 0.045, decay=2.0, harm=False)
        for s_i, ni in enumerate([0, 1, 2, 3, 2, 3, 1, 2]):
            add_tone(t0 + s_i * 0.25, ch[ni] * (2.0 if s_i in (3, 6) else 1.0), 0.3, 0.08, decay=8.0)

    fade_in = int(0.3 * sr)
    buf[:fade_in] *= np.linspace(0, 1, fade_in)
    peak = np.max(np.abs(buf))
    if peak > 0:
        buf = buf / peak * 0.52
    save_wav("bgm_billing_story.wav", buf, sr)


async def main():
    await generate_tts_clips()
    synth_sfx_and_bgm()


if __name__ == "__main__":
    asyncio.run(main())
