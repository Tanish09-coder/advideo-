import asyncio
import json
import math
import os
import struct
import wave
import numpy as np
import edge_tts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_AUDIO_DIR = os.path.join(BASE_DIR, "public", "audio")
SRC_AUDIO_DIR = os.path.join(BASE_DIR, "src", "assets", "audio")
os.makedirs(PUBLIC_AUDIO_DIR, exist_ok=True)
os.makedirs(SRC_AUDIO_DIR, exist_ok=True)

# Note: "Sure+" is pronounced "Sure Plus" in natural speech.
# We keep display text as "Sure+" for subtitles, while TTS speaks "Sure Plus".
CLIPS = [
    # Scene 1
    {
        "id": "s1_narrator",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "Running a clinic is not just about treating patients. Sometimes, even after the consultation, patients face small problems that create big frustrations.",
        "subtitle": "Running a clinic is not just about treating patients. Sometimes, even after the consultation, patients face small problems that create big frustrations.",
    },
    # Scene 2
    {
        "id": "s2_riya",
        "speaker": "riya",
        "voice": "en-IN-NeerjaExpressiveNeural",
        "rate": "+25%",
        "pitch": "+4Hz",
        "tts_text": "Oh no! I completely forgot my doctor's appointment!",
        "subtitle": "Riya: \"Oh no! I completely forgot my doctor's appointment!\"",
    },
    {
        "id": "s2_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "Meet Riya. She had an appointment with her doctor, but her busy schedule made her forget.",
        "subtitle": "Meet Riya. She had an appointment with her doctor, but her busy schedule made her forget.",
    },
    {
        "id": "s2_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "But with Sure Plus, Riya receives appointment reminders through calls and WhatsApp, helping her remember her visit.",
        "subtitle": "But with Sure+, Riya receives appointment reminders through calls and WhatsApp, helping her remember her visit.",
    },
    # Scene 3
    {
        "id": "s3_priya",
        "speaker": "priya",
        "voice": "en-IN-NeerjaNeural",
        "rate": "+25%",
        "pitch": "+8Hz",
        "tts_text": "Where did I keep that prescription? I need it right now!",
        "subtitle": "Priya: \"Where did I keep that prescription? I need it right now!\"",
    },
    {
        "id": "s3_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "Meet Priya. She needs her prescription, but finding that little piece of paper becomes a big task.",
        "subtitle": "Meet Priya. She needs her prescription, but finding that little piece of paper becomes a big task.",
    },
    {
        "id": "s3_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, Priya can easily access her prescription on her phone.",
        "subtitle": "With Sure+, Priya can easily access her prescription on her phone.",
    },
    # Scene 4
    {
        "id": "s4_doctor",
        "speaker": "doctor",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+24%",
        "pitch": "-8Hz",
        "tts_text": "Could you show me your previous report?",
        "subtitle": "Doctor: \"Could you show me your previous report?\"",
    },
    {
        "id": "s4_jiya",
        "speaker": "jiya",
        "voice": "en-IN-NeerjaNeural",
        "rate": "+24%",
        "pitch": "-6Hz",
        "tts_text": "I had it somewhere, doctor... but I can't find it!",
        "subtitle": "Jiya: \"I had it somewhere, doctor… but I can't find it!\"",
    },
    {
        "id": "s4_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "Meet Jiya. She needs her previous medical report, but it's lost somewhere among all her documents.",
        "subtitle": "Meet Jiya. She needs her previous medical report, but it's lost somewhere among all her documents.",
    },
    {
        "id": "s4_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, Jiya can access her previous report right on her phone.",
        "subtitle": "With Sure+, Jiya can access her previous report right on her phone.",
    },
    # Scene 5
    {
        "id": "s5_bill",
        "speaker": "bill_patient",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+25%",
        "pitch": "+7Hz",
        "tts_text": "I need my consultation bill... but where did I keep it?",
        "subtitle": "Patient: \"I need my consultation bill… but where did I keep it?\"",
    },
    {
        "id": "s5_narrator1",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "And sometimes, even finding a consultation bill becomes a challenge.",
        "subtitle": "And sometimes, even finding a consultation bill becomes a challenge.",
    },
    {
        "id": "s5_narrator2",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+34%",
        "pitch": "+0Hz",
        "tts_text": "With Sure Plus, patients can receive their bills on WhatsApp and find them whenever they need them.",
        "subtitle": "With Sure+, patients can receive their bills on WhatsApp and find them whenever they need them.",
    },
    # Scene 6
    {
        "id": "s6_narrator",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "One clinic. Four everyday problems. One smarter way to stay connected. Sure Plus makes the patient experience easier, even beyond the clinic.",
        "subtitle": "One clinic. Four everyday problems. One smarter way to stay connected. Sure+ makes the patient experience easier, even beyond the clinic.",
    },
    # Scene 7
    {
        "id": "s7_narrator",
        "speaker": "narrator",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+30%",
        "pitch": "+0Hz",
        "tts_text": "Doctor, don't let patients slip through the cracks. Stay connected. Make every interaction count. Choose Sure Plus. Take care of your patients, even after they leave your clinic.",
        "subtitle": "Doctor, don't let patients slip through the cracks. Stay connected. Make every interaction count. Choose Sure+. Take care of your patients, even after they leave your clinic.",
    },
]


def mp3_duration_seconds(path: str) -> float:
    """Measure exact MP3 duration by parsing MPEG audio frame headers."""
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
            b1, b2, b3 = data[pos + 1], data[pos + 2], data[pos + 3]
            ver = (b1 >> 3) & 0x03
            layer = (b1 >> 1) & 0x03
            br_idx = (b2 >> 4) & 0x0F
            sr_idx = (b2 >> 2) & 0x03
            padding = (b2 >> 1) & 0x01

            if ver == 1 or layer != 1 or br_idx == 0 or br_idx == 15 or sr_idx == 3:
                pos += 1
                continue

            if ver == 3:  # MPEG 1
                sr = SAMPLERATES_V1[sr_idx]
                br = BITRATES_V1_L3[br_idx] * 1000
                samples_per_frame = 1152
                frame_len = (144 * br // sr) + padding
            else:  # MPEG 2 / 2.5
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
            dur = words[-1]["end"] + 0.15
        speech_end = round(words[-1]["end"] + 0.12, 3) if words else round(dur, 3)
        timings[clip["id"]] = {
            "file": f"audio/{clip['id']}.mp3",
            "speaker": clip["speaker"],
            "duration": round(dur, 3),
            "speechEnd": speech_end,
            "subtitle": clip["subtitle"],
            "words": words,
        }
        print(f"Generated {clip['id']}.mp3 -> dur={dur:.2f}s, speechEnd={speech_end:.2f}s ({len(words)} words)")

    timings_path = os.path.join(SRC_AUDIO_DIR, "timings.json")
    with open(timings_path, "w", encoding="utf-8") as f:
        json.dump(timings, f, indent=2, ensure_ascii=False)
    print(f"Saved timings to {timings_path}")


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

    # 1. Phone ringtone (pleasant melodic marimba/bell ring, ~1.4s)
    t_ring = np.linspace(0, 1.4, int(sr * 1.4), endpoint=False)
    ring = np.zeros_like(t_ring)
    notes = [(0.00, 880.0), (0.12, 1108.73), (0.24, 1318.51), (0.36, 1760.0),
             (0.70, 880.0), (0.82, 1108.73), (0.94, 1318.51), (1.06, 1760.0)]
    for start, freq in notes:
        mask = t_ring >= start
        dt = t_ring[mask] - start
        env = np.exp(-dt * 12.0) * (1 - np.exp(-dt * 250.0))
        ring[mask] += 0.35 * env * (np.sin(2 * np.pi * freq * dt) + 0.25 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_phone_ring.wav", ring, sr)

    # 2. WhatsApp / Notification pop chime (~0.55s)
    t_notif = np.linspace(0, 0.55, int(sr * 0.55), endpoint=False)
    notif = np.zeros_like(t_notif)
    for start, freq in [(0.0, 987.77), (0.09, 1318.51)]:
        mask = t_notif >= start
        dt = t_notif[mask] - start
        env = np.exp(-dt * 10.0) * (1 - np.exp(-dt * 300.0))
        notif[mask] += 0.4 * env * (np.sin(2 * np.pi * freq * dt) + 0.15 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_notification.wav", notif, sr)

    # 3. Paper searching rustle (~0.85s)
    rng = np.random.default_rng(42)
    t_paper = np.linspace(0, 0.85, int(sr * 0.85), endpoint=False)
    noise = rng.normal(0, 1, len(t_paper))
    # Simple bandpass-like difference + smoothing
    hp = np.diff(noise, prepend=0)
    kernel = np.ones(12) / 12.0
    bp = np.convolve(hp, kernel, mode="same")
    burst_env = (
        np.exp(-((t_paper - 0.14) / 0.08) ** 2)
        + 0.85 * np.exp(-((t_paper - 0.42) / 0.09) ** 2)
        + 0.9 * np.exp(-((t_paper - 0.68) / 0.08) ** 2)
    )
    save_wav("sfx_paper.wav", 0.45 * bp * burst_env, sr)

    # 4. Smooth transition whoosh (~0.45s)
    t_whoosh = np.linspace(0, 0.45, int(sr * 0.45), endpoint=False)
    w_noise = rng.normal(0, 1, len(t_whoosh))
    w_smooth = np.convolve(np.diff(w_noise, prepend=0), np.ones(18) / 18.0, mode="same")
    w_env = np.sin(np.pi * t_whoosh / 0.45) ** 1.6
    w_tone = 0.12 * np.sin(2 * np.pi * (240 + 360 * (t_whoosh / 0.45)) * t_whoosh) * w_env
    save_wav("sfx_whoosh.wav", 0.35 * w_smooth * w_env + w_tone, sr)

    # 5. Sparkle / Success chime (~0.75s)
    t_spark = np.linspace(0, 0.75, int(sr * 0.75), endpoint=False)
    spark = np.zeros_like(t_spark)
    for start, freq in [(0.0, 783.99), (0.07, 987.77), (0.14, 1174.66), (0.21, 1567.98)]:
        mask = t_spark >= start
        dt = t_spark[mask] - start
        env = np.exp(-dt * 8.0) * (1 - np.exp(-dt * 280.0))
        spark[mask] += 0.28 * env * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_sparkle.wav", spark, sr)

    # 6. Light, cheerful, professional instrumental BGM (8-bar loop at 112 BPM = 17.1428s, tiled cleanly to 75s)
    bpm = 112.0
    beat = 60.0 / bpm
    bar = 4 * beat
    loop_bars = 8
    loop_dur = loop_bars * bar
    n_loop = int(round(loop_dur * sr))
    t_loop = np.arange(n_loop) / sr

    # Chord progression (C major uplifting pop/corporate): C - G - Am - F (repeated twice = 8 bars)
    chords = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 293.66, 392.00, 493.88],  # G
        [220.00, 329.63, 440.00, 523.25],  # Am
        [174.61, 261.63, 349.23, 440.00],  # F
        [261.63, 329.63, 392.00, 523.25],  # C
        [196.00, 293.66, 392.00, 493.88],  # G
        [220.00, 329.63, 440.00, 523.25],  # Am
        [196.00, 293.66, 392.00, 587.33],  # Gsus/G
    ]
    bass_roots = [130.81, 98.00, 110.00, 87.31, 130.81, 98.00, 110.00, 98.00]

    loop_buf = np.zeros(n_loop, dtype=np.float64)

    def add_note(buf, start_s, freq, dur_s, amp, decay=4.5, harmonics=True):
        idx0 = int(start_s * sr)
        n_s = int(dur_s * sr)
        if idx0 >= n_loop:
            return
        idx1 = min(n_loop, idx0 + n_s)
        dt = np.arange(idx1 - idx0) / sr
        env = (1.0 - np.exp(-dt * 120.0)) * np.exp(-dt * decay)
        sig = np.sin(2 * np.pi * freq * dt)
        if harmonics:
            sig += 0.25 * np.sin(4 * np.pi * freq * dt) * np.exp(-dt * 3.0)
            sig += 0.08 * np.sin(6 * np.pi * freq * dt) * np.exp(-dt * 6.0)
        buf[idx0:idx1] += amp * env * sig

    for b_idx in range(loop_bars):
        b_start = b_idx * bar
        chord = chords[b_idx]
        root = bass_roots[b_idx]

        # Warm electric piano pad on beat 1 & 3
        for freq in chord:
            add_note(loop_buf, b_start, freq, bar * 0.95, 0.045, decay=1.8, harmonics=False)

        # Cheerful marimba/ukulele arpeggio on eighth notes
        arp_pattern = [0, 1, 2, 3, 2, 1, 3, 2]
        for step, note_i in enumerate(arp_pattern):
            t_note = b_start + step * (beat / 2.0)
            freq = chord[note_i] * (2.0 if step in (3, 6) else 1.0)
            add_note(loop_buf, t_note, freq, 0.35, 0.075, decay=8.5, harmonics=True)

        # Gentle warm bass on beats 1 and 2.5
        add_note(loop_buf, b_start, root, beat * 1.3, 0.11, decay=3.2, harmonics=False)
        add_note(loop_buf, b_start + 1.5 * beat, root, beat * 0.9, 0.08, decay=4.0, harmonics=False)
        add_note(loop_buf, b_start + 2.0 * beat, root * 1.5, beat * 0.9, 0.07, decay=4.0, harmonics=False)

        # Soft shaker on every eighth note & soft kick on 1 and 3
        for step in range(8):
            idx0 = int((b_start + step * beat / 2.0) * sr)
            n_sh = int(0.04 * sr)
            if idx0 + n_sh < n_loop:
                dt_sh = np.arange(n_sh) / sr
                sh_noise = rng.normal(0, 1, n_sh)
                sh_hp = np.diff(sh_noise, prepend=0)
                sh_amp = 0.022 if step % 2 == 0 else 0.012
                loop_buf[idx0:idx0 + n_sh] += sh_amp * sh_hp * np.exp(-dt_sh * 75.0)
        for k_beat in [0, 2]:
            idx0 = int((b_start + k_beat * beat) * sr)
            n_k = int(0.12 * sr)
            if idx0 + n_k < n_loop:
                dt_k = np.arange(n_k) / sr
                f_k = 55.0 + 75.0 * np.exp(-dt_k * 35.0)
                phase = 2 * np.pi * np.cumsum(f_k) / sr
                loop_buf[idx0:idx0 + n_k] += 0.12 * np.sin(phase) * np.exp(-dt_k * 22.0)

    # Tile loop cleanly to ~110 seconds with short fade-in only (Remotion handles exact end fade-out)
    repeats = math.ceil(110.0 / loop_dur)
    full_bgm = np.tile(loop_buf, repeats)[: int(110.0 * sr)]
    fade_in = int(0.6 * sr)
    full_bgm[:fade_in] *= np.linspace(0, 1, fade_in)
    # Normalize BGM gently so it sits cleanly under voiceover
    peak = np.max(np.abs(full_bgm))
    if peak > 0:
        full_bgm = full_bgm / peak * 0.55
    save_wav("bgm_cheerful.wav", full_bgm, sr)


async def main():
    await generate_tts_clips()
    synth_sfx_and_bgm()


if __name__ == "__main__":
    asyncio.run(main())
