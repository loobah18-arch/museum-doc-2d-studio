import asyncio
import json
import sys
from pathlib import Path

import edge_tts


async def synth_one(text: str, voice: str, rate: str, out_mp3: Path):
    last_err = None
    for attempt in range(4):
        try:
            words = []
            comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            audio = bytearray()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio.extend(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    words.append({
                        "text": chunk["text"],
                        "offset": chunk["offset"] / 10_000_000.0,
                        "duration": chunk["duration"] / 10_000_000.0,
                    })
            if not audio:
                raise RuntimeError("Empty audio stream")
            out_mp3.write_bytes(audio)
            return words
        except Exception as exc:
            last_err = exc
            await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"TTS failed after 4 tries ({voice}): {last_err}")


async def main():
    payload = json.loads(Path(sys.argv[1]).read_text())
    voice = payload.get("voice", "en-US-AndrewNeural")
    rate = payload.get("rate", "+8%")
    out_dir = Path(payload["outDir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    results = []
    for idx, line in enumerate(payload["lines"]):
        mp3 = out_dir / f"line_{idx:02d}.mp3"
        words = await synth_one(line, voice, rate, mp3)
        results.append({"index": idx, "mp3": str(mp3), "words": words})
        print(f"[tts] line {idx + 1}/{len(payload['lines'])} OK ({len(words)} words)", file=sys.stderr)
    print(json.dumps(results))


if __name__ == "__main__":
    asyncio.run(main())
