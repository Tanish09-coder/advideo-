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
    # Scene 1 (~4.5s)
    {
        "id": "s1_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "Clinic के बाद भी patients छोटी-छोटी बातों में उलझ जाते हैं!",
        "subtitle": "Clinic ke baad bhi patients chhoti-chhoti baaton mein ulajh jaate hain!",
    },
    # Scene 2 (~7.4s)
    {
        "id": "s2_riya",
        "speaker": "riya",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+26%",
        "pitch": "+5Hz",
        "tts_text": "अरे यार, doctor का appointment तो भूल ही गई!",
        "subtitle": 'Riya: "Arre yaar, doctor ka appointment toh bhool hi gayi!"',
    },
    {
        "id": "s2_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "पर Sure Plus के साथ Riya को call और WhatsApp reminder मिलता है, हर visit से पहले!",
        "subtitle": "Par Sure+ ke saath Riya ko call aur WhatsApp reminder milta hai, har visit se pehle!",
    },
    # Scene 3 (~6.2s)
    {
        "id": "s3_priya",
        "speaker": "priya",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+26%",
        "pitch": "+10Hz",
        "tts_text": "मेरा prescription कहाँ गया, अभी चाहिए!",
        "subtitle": 'Priya: "Mera prescription kahan gaya, abhi chahiye!"',
    },
    {
        "id": "s3_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "Sure Plus से Priya अपना digital prescription phone पर देख सकती है।",
        "subtitle": "Sure+ se Priya apna digital prescription phone par dekh sakti hai.",
    },
    # Scene 4 (~7.6s)
    {
        "id": "s4_doctor",
        "speaker": "doctor",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+26%",
        "pitch": "-8Hz",
        "tts_text": "Jiya जी, पिछली report दिखाइए?",
        "subtitle": 'Doctor: "Jiya ji, pichli report dikhaiye?"',
    },
    {
        "id": "s4_jiya",
        "speaker": "jiya",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+26%",
        "pitch": "-6Hz",
        "tts_text": "Doctor साहब, यहीं रखी थी, मिल नहीं रही!",
        "subtitle": 'Jiya: "Doctor sahab, yahin rakhi thi, mil nahi rahi!"',
    },
    {
        "id": "s4_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "Sure Plus पर Jiya पिछली reports तुरंत phone पर दिखा सकती है।",
        "subtitle": "Sure+ par Jiya pichli reports turant phone par dikha sakti hai.",
    },
    # Scene 5 (~5.8s)
    {
        "id": "s5_bill",
        "speaker": "bill_patient",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+26%",
        "pitch": "+8Hz",
        "tts_text": "Consultation bill कहाँ रख दिया यार?",
        "subtitle": 'Arjun: "Consultation bill kahan rakh diya yaar?"',
    },
    {
        "id": "s5_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "Sure Plus के साथ consultation bill भी सीधा WhatsApp पर आता है!",
        "subtitle": "Sure+ ke saath consultation bill bhi seedha WhatsApp par aata hai!",
    },
    # Scene 6 (~4.2s)
    {
        "id": "s6_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+32%",
        "pitch": "+0Hz",
        "tts_text": "एक clinic, चार रोज़ के problems, और एक smart solution, Sure Plus!",
        "subtitle": "Ek clinic, chaar roz ke problems, aur ek smart solution—Sure+!",
    },
    # Scene 7 (~4.6s)
    {
        "id": "s7_narrator",
        "speaker": "narrator",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+30%",
        "pitch": "+0Hz",
        "tts_text": "Doctor, patients से touch मत खोइए, choose Sure Plus!",
        "subtitle": "Doctor, patients se touch mat khoyiye—choose Sure+!",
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
    rng = np.random.default_rng(77)

    # 1. Phone ringtone
    t_ring = np.linspace(0, 1.3, int(sr * 1.3), endpoint=False)
    ring = np.zeros_like(t_ring)
    notes = [(0.00, 880.0), (0.11, 1108.73), (0.22, 1318.51), (0.33, 1760.0),
             (0.65, 880.0), (0.76, 1108.73), (0.87, 1318.51), (0.98, 1760.0)]
    for start, freq in notes:
        mask = t_ring >= start
        dt = t_ring[mask] - start
        env = np.exp(-dt * 12.0) * (1 - np.exp(-dt * 250.0))
        ring[mask] += 0.35 * env * (np.sin(2 * np.pi * freq * dt) + 0.25 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_phone_ring.wav", ring, sr)

    # 2. WhatsApp / Notification pop chime
    t_notif = np.linspace(0, 0.5, int(sr * 0.5), endpoint=False)
    notif = np.zeros_like(t_notif)
    for start, freq in [(0.0, 987.77), (0.085, 1318.51)]:
        mask = t_notif >= start
        dt = t_notif[mask] - start
        env = np.exp(-dt * 10.5) * (1 - np.exp(-dt * 300.0))
        notif[mask] += 0.42 * env * (np.sin(2 * np.pi * freq * dt) + 0.15 * np.sin(4 * np.pi * freq * dt))
    save_wav("sfx_notification.wav", notif, sr)

    # 3. Paper & bag searching rustle
    t_paper = np.linspace(0, 0.8, int(sr * 0.8), endpoint=False)
    noise = rng.normal(0, 1, len(t_paper))
    bp = np.convolve(np.diff(noise, prepend=0), np.ones(12) / 12.0, mode="same")
    burst_env = (
        np.exp(-((t_paper - 0.14) / 0.08) ** 2)
        + 0.85 * np.exp(-((t_paper - 0.40) / 0.09) ** 2)
        + 0.90 * np.exp(-((t_paper - 0.65) / 0.08) ** 2)
    )
    save_wav("sfx_paper.wav", 0.45 * bp * burst_env, sr)

    # 4. Soft footsteps sound (for walking scenes)
    t_step = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    steps = np.zeros_like(t_step)
    for st in [0.05, 0.38]:
        mask = t_step >= st
        dt = t_step[mask] - st
        env = np.exp(-dt * 38.0)
        steps[mask] += 0.25 * env * np.sin(2 * np.pi * 115.0 * dt)
    save_wav("sfx_footsteps.wav", steps, sr)

    # 5. Transition whoosh
    t_w = np.linspace(0, 0.42, int(sr * 0.42), endpoint=False)
    w_noise = rng.normal(0, 1, len(t_w))
    w_smooth = np.convolve(np.diff(w_noise, prepend=0), np.ones(18) / 18.0, mode="same")
    w_env = np.sin(np.pi * t_w / 0.42) ** 1.6
    w_tone = 0.12 * np.sin(2 * np.pi * (240 + 360 * (t_w / 0.42)) * t_w) * w_env
    save_wav("sfx_whoosh.wav", 0.35 * w_smooth * w_env + w_tone, sr)

    # 6. Sparkle / Success chime
    t_sp = np.linspace(0, 0.7, int(sr * 0.7), endpoint=False)
    spark = np.zeros_like(t_sp)
    for start, freq in [(0.0, 783.99), (0.07, 987.77), (0.14, 1174.66), (0.21, 1567.98)]:
        mask = t_sp >= start
        dt = t_sp[mask] - start
        env = np.exp(-dt * 8.0) * (1 - np.exp(-dt * 280.0))
        spark[mask] += 0.28 * env * np.sin(2 * np.pi * freq * dt)
    save_wav("sfx_sparkle.wav", spark, sr)

    # 7. Uplifting 116 BPM instrumental bed (50s)
    bpm = 116.0
    beat = 60.0 / bpm
    bar = 4 * beat
    loop_bars = 8
    loop_dur = loop_bars * bar
    n_loop = int(round(loop_dur * sr))
    chords = [
        [261.63, 329.63, 392.00, 523.25],
        [196.00, 293.66, 392.00, 493.88],
        [220.00, 329.63, 440.00, 523.25],
        [174.61, 261.63, 349.23, 440.00],
        [261.63, 329.63, 392.00, 523.25],
        [196.00, 293.66, 392.00, 493.88],
        [220.00, 329.63, 440.00, 523.25],
        [196.00, 293.66, 392.00, 587.33],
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
        for freq in chord:
            add_note(loop_buf, b_start, freq, bar * 0.95, 0.045, decay=1.8, harmonics=False)
        arp_pattern = [0, 1, 2, 3, 2, 1, 3, 2]
        for step, note_i in enumerate(arp_pattern):
            t_note = b_start + step * (beat / 2.0)
            freq = chord[note_i] * (2.0 if step in (3, 6) else 1.0)
            add_note(loop_buf, t_note, freq, 0.32, 0.078, decay=8.5, harmonics=True)
        add_note(loop_buf, b_start, root, beat * 1.3, 0.11, decay=3.2, harmonics=False)
        add_note(loop_buf, b_start + 1.5 * beat, root, beat * 0.9, 0.08, decay=4.0, harmonics=False)
        add_note(loop_buf, b_start + 2.0 * beat, root * 1.5, beat * 0.9, 0.07, decay=4.0, harmonics=False)
        for step in range(8):
            idx0 = int((b_start + step * beat / 2.0) * sr)
            n_sh = int(0.04 * sr)
            if idx0 + n_sh < n_loop:
                dt_sh = np.arange(n_sh) / sr
                sh_hp = np.diff(rng.normal(0, 1, n_sh), prepend=0)
                loop_buf[idx0:idx0 + n_sh] += (0.022 if step % 2 == 0 else 0.012) * sh_hp * np.exp(-dt_sh * 75.0)
        for k_beat in [0, 2]:
            idx0 = int((b_start + k_beat * beat) * sr)
            n_k = int(0.12 * sr)
            if idx0 + n_k < n_loop:
                dt_k = np.arange(n_k) / sr
                phase = 2 * np.pi * np.cumsum(55.0 + 75.0 * np.exp(-dt_k * 35.0)) / sr
                loop_buf[idx0:idx0 + n_k] += 0.12 * np.sin(phase) * np.exp(-dt_k * 22.0)

    repeats = math.ceil(50.0 / loop_dur)
    full_bgm = np.tile(loop_buf, repeats)[: int(50.0 * sr)]
    fade_in = int(0.4 * sr)
    full_bgm[:fade_in] *= np.linspace(0, 1, fade_in)
    peak = np.max(np.abs(full_bgm))
    if peak > 0:
        full_bgm = full_bgm / peak * 0.55
    save_wav("bgm_cheerful.wav", full_bgm, sr)


async def main():
    await generate_tts_clips()
    synth_sfx_and_bgm()


if __name__ == "__main__":
    asyncio.run(main())
