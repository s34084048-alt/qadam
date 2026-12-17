# "The Messenger": 30s vertical film production package

## Structure
| Segment | Source | Length |
|---|---|---|
| Live-action story, 0–27s | Seedance 2.5, one continuous 27s generation, 9:16, music on, no dialogue | 27s |
| Title card, 27–30s | `title_card_9x16.mp4` (made in ffmpeg, exact text) | 3s (trimmed from 4s) |

**Why the title card is made separately:** video models still misspell and warp lettering. Making the card in ffmpeg guarantees the exact text, spelled as you gave it. The video prompt bans all on-screen text.

**Why one 27s generation instead of separate shots:** separate shots change the human's face, wardrobe and the left/right layout between clips. A single generation keeps them consistent.

## Step 1: Optional identity-lock keyframe (image, about 1–3 credits)
> Photorealistic vertical 9:16 cinematic still. Dark minimalist futuristic room, matte charcoal walls, polished black floor, thin cyan light strips along the ceiling edges, soft blue rim light. Exact symmetry: a man in his late 30s, short dark hair, light stubble, charcoal tailored suit, white shirt, no tie, sits on a minimalist black chair in the exact center. On the LEFT stands a sleek humanoid AI with a pale matte-ceramic face, a subtle seam line along the jaw, a graphite synthetic body and a faint cyan glow at the temples. On the RIGHT stands an identical-model humanoid AI in the same design. The left AI holds out a single sheet of white paper toward the man. Anamorphic 35mm look, shallow depth of field, refined teal-and-shadow grade, film grain. No text, no logos.

Pass the result as `image` (reference), not `start_image`. That way the camera push can still start wide.

## Step 2: Master video prompt (Seedance 2.5, 27s, 9:16)
> Photorealistic premium corporate editorial short film, vertical 9:16, one continuous 27-second sequence. Dark minimalist futuristic room, matte charcoal walls, black reflective floor, thin cyan ceiling light strips, soft blue rim light, elegant low-key contrast, anamorphic 35mm look, subtle film grain, refined teal-and-shadow grade. Characters stay consistent the whole time: a man in his late 30s in a charcoal suit and white shirt, seated in the exact center; a humanoid AI with a pale ceramic face and graphite body standing on the LEFT; an identical humanoid AI standing on the RIGHT. The left/right geography never changes.
>
> 0–5s: Symmetrical wide shot. The LEFT AI holds out a single sheet of white paper. Slow, steady push-in toward the three figures.
> 5–11s: The man takes the paper, turns his torso to the RIGHT and hands it to the right AI. The right AI reads it calmly and writes a short response with a slim pen. Precise, natural hand movements; the paper is clearly visible.
> 11–18s: The right AI hands the paper back. The man turns LEFT and gives it to the left AI, who reads it and prepares another sheet. Tightly edited montage of the left-right exchanges; the pace builds steadily.
> 18–23s: The exchanges become fast and mechanical, with rhythmic cuts and a slow camera move in. The man's face grows weary and distant; his movements turn stiff and automatic. The AIs stay calm, focused and efficient.
> 23–27s: The man suddenly stops, holding the paper. He looks down at it, and his expression shows quiet realization. Behind him the two AIs keep exchanging papers directly with each other, in soft focus. He places the paper on his knee, lifts his head and looks straight into the lens with a thoughtful, composed gaze. Hold.
>
> Audio: dark cinematic instrumental only. Restrained low synth, a soft pulse that speeds up with the exchanges, then falls away to a single quiet resolving note on the final gaze. No dialogue, no voiceover, no vocals.
> Strictly no on-screen text, subtitles, logos, interface graphics or lettering on the paper (the paper shows only faint abstract lines). Realistic anatomy and hands, believable paper physics, smooth camera.

**Settings:** model `seedance_2_5` · duration 27 · aspect 9:16 · generate_audio true · start with `draft: true` (480p).

## Step 3: Cost path (quoted on the account today)
| Step | Credits |
|---|---|
| 480p draft, 27s | 81 |
| Finalize the approved draft at 1080p | about 430 (billed at 1080p rate × 27s) |
| Current balance | **10** |

## Step 4: Assembly (runs locally once the clip is downloaded as `story_27s.mp4`)
```bash
ffmpeg -i story_27s.mp4 -t 3 -i title_card_9x16.mp4 -filter_complex \
"[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p,setsar=1[a];\
 [1:v]fps=30,format=yuv420p,setsar=1[b];[0:a]afade=t=out:st=25.5:d=1.5[aa];\
 [a][aa][b][1:a]concat=n=2:v=1:a=1[v][au]" -map "[v]" -map "[au]" \
-c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -movflags +faststart messenger_final_30s.mp4
```
For a cleaner sound finish: let the score's resolving note ring under the card. Extend the audio fade into the card (`afade` on the joined track) instead of cutting to silence.
