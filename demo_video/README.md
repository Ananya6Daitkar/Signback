# SignBack story film

`signback_story_60s.mp4` is a 60-second, silent, 1280×720 concept film. It follows Maya's signed update, Jordan's misunderstanding, and the correction that makes the decision clear. `VOICEOVER.md` and `voiceover.srt` supply narration and captions.

The Maya and Jordan stills were generated for this film. They are illustrative characters; the depicted hand gesture is not a claim about any specific ASL sentence. Use a consented real ASL clip and an actual SignBack screen recording in the remaining two minutes of the hackathon demo.

To rebuild the film, run `python3 render.py` and pipe the raw BGRA frames to FFmpeg at 1280×720, 20 fps, H.264. `python3 render.py --stills` creates storyboard frames.
