import asyncio
import os
import edge_tts

OUT_DIR = os.path.dirname(os.path.abspath(__file__))

HINGLISH_DEVANAGARI_MIX = (
    "Clinic में patient देखना तो आसान है, पर bill और paperwork में बहुत time जाता है! "
    "फिर मैंने choose किया Sure Plus! अब एक click में digital consultation bill बन जाता है।"
)

HINGLISH_ROMANIZED = (
    "Clinic mein patient dekhna toh aasan hai, par bill aur paperwork mein bahut time jaata hai! "
    "Phir maine choose kiya Sure Plus! Ab ek click mein digital consultation bill ban jaata hai."
)

SAMPLES = [
    {
        "filename": "sample_1_prabhat_indian_english_male.mp3",
        "voice": "en-IN-PrabhatNeural",
        "rate": "+16%",
        "pitch": "-2Hz",
        "text": HINGLISH_ROMANIZED,
        "desc": "Male (Prabhat) — Indian-English accent, modern crisp Doctor/narrator",
    },
    {
        "filename": "sample_2_madhur_deep_senior_doctor.mp3",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+16%",
        "pitch": "-12Hz",
        "text": HINGLISH_DEVANAGARI_MIX,
        "desc": "Male (Madhur Deep) — Warm, calm, deeper senior Doctor tone",
    },
    {
        "filename": "sample_3_madhur_energetic_young.mp3",
        "voice": "hi-IN-MadhurNeural",
        "rate": "+22%",
        "pitch": "+10Hz",
        "text": HINGLISH_DEVANAGARI_MIX,
        "desc": "Male (Madhur Upbeat) — Bright, energetic young Reels-style voice",
    },
    {
        "filename": "sample_4_swara_hinglish_female.mp3",
        "voice": "hi-IN-SwaraNeural",
        "rate": "+18%",
        "pitch": "+0Hz",
        "text": HINGLISH_DEVANAGARI_MIX,
        "desc": "Female (Swara) — Natural, warm conversational Hinglish voice",
    },
    {
        "filename": "sample_5_neerja_expressive_female.mp3",
        "voice": "en-IN-NeerjaExpressiveNeural",
        "rate": "+16%",
        "pitch": "+2Hz",
        "text": HINGLISH_ROMANIZED,
        "desc": "Female (Neerja Expressive) — Expressive, upbeat Indian-English commercial tone",
    },
]


async def main():
    for s in SAMPLES:
        out_path = os.path.join(OUT_DIR, s["filename"])
        comm = edge_tts.Communicate(
            s["text"],
            voice=s["voice"],
            rate=s["rate"],
            pitch=s["pitch"],
        )
        await comm.save(out_path)
        size_kb = os.path.getsize(out_path) / 1024.0
        print(f"Saved {s['filename']} ({size_kb:.1f} KB) -> {s['desc']}")


if __name__ == "__main__":
    asyncio.run(main())
