# Sure+ — Never Lose Touch With Your Patients (Animated Video Ad)

A vertical 9:16 (`1080×1920`, `30 FPS`, H.264/AAC MP4) 2D cartoon storytelling advertisement for **Sure+**, built with **Remotion** and Indian English voiceover.

## Structure

- `src/compositions/SurePlusAd.tsx` — Main Remotion composition wiring all 7 scenes, audio, SFX, BGM, and synchronized English subtitles
- `src/components/` — Reusable vector character rig (`Character.tsx`), `SurePlusLogo.tsx`, `Smartphone.tsx`, `WhatsAppMessage.tsx`, `AppointmentReminder.tsx`, `MedicalScreens.tsx`, `SceneTransition.tsx`, `Subtitle.tsx`
- `src/scenes/` — `Scene01Opening.tsx` through `Scene07BrandReveal.tsx`
- `src/assets/` — Character definitions, cartoon backgrounds, logo reference, and `audio/timings.json`
- `scripts/` — Indian English Edge TTS voiceover & WAV SFX/BGM generation (`generate_audio.py`, `generate_tts.py`)
- `output/sure-plus-ad.mp4` — Final rendered MP4 video

## Usage

```bash
npm install
npm run studio   # Open Remotion Studio preview
npm run build    # Render output/sure-plus-ad.mp4
```
