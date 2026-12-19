# SignBack — hackathon submission draft

**Status:** The passwordless Render build is live and a hosted IRIS 5 upload was verified on December 19, 2026. Confirm that the Vimeo video is accessible, under three minutes, and shows the working app before submitting. Keep the app and API credit available through January 5, 2027. The entry cannot be edited after submission.

## Project name *

SignBack

## Short description *

SignBack helps an ASL-first teammate make a workplace update understood, not merely translated. IRIS 5 drafts the English; the signer approves it; a colleague restates the action; and the signer confirms or corrects that understanding before the receipt is marked complete.

## What problem does it solve, and who is it for? *

Team updates often move through English text and fast meetings. A Deaf teammate who prefers to sign may have to write in English to be included, while colleagues can still misunderstand a translated task, owner, or deadline. SignBack is for ASL-signing teammates and the hearing or non-signing colleagues who work with them. It keeps the signed source beside a signer-approved English draft and asks the recipient to restate the action in their own words. The signer can correct it, so a decision is marked confirmed only when both sides agree on what happens next. The prototype focuses on low-stakes workplace updates; it does not replace an interpreter for high-stakes communication.

## Which parts are new? *

The concept research began before the submission period; the working SignBack prototype and Sign-Speak integration were built during it. New code includes browser video capture/upload, a server-side Sign-Speak proxy that protects the API key, asynchronous IRIS 5 job polling, signer review and approval, local receipts with signed-source playback and search, and a separate teammate invitation view. The signer records the intended action, owner, timing and source moment; the teammate restates it; and the signer clarifies or confirms. The loop records revisions. The signer visual and starter text are labeled examples. The public judge demo is on Render; it does not have individual user accounts.

## Working prototype *

Open https://signback-iris5.onrender.com/. It is free and needs no judge account, password, or API key. Upload a consented ASL clip, review the IRIS 5 draft, approve it, and create a teammate invitation to restate, clarify, and confirm the action. The free host may take about a minute to wake after inactivity. Source and test clip: https://github.com/Ananya6Daitkar/Signback. Keep access available through January 5, 2027, subject to remaining free API credit.

## Demo video *

https://vimeo.com/1256713299

Verify that this video is public or unlisted, no longer than three minutes, shows the working app, and uses only authorized footage and audio before submitting.

### Three-minute demo script

- **0:00–0:25 — Problem:** “A translated update can still become the wrong action. The person who signed it needs the final say on its meaning.”
- **0:25–1:05 — Real IRIS flow:** Record or upload a consented ASL work update. Show the actual IRIS 5 result and the signer correcting one phrase.
- **1:05–1:35 — Approval:** The signer approves the English note; show the signed source attached to the receipt.
- **1:35–2:25 — USP:** Open the teammate invitation in another tab. The colleague restates the action incorrectly. The signer refreshes and corrects it; the colleague restates it again; the signer confirms. Show the status change to “Understanding confirmed.”
- **2:25–2:55 — Value:** Search the receipt and replay the saved signed source moment. Explain the local prototype's scope.

## How is Sign-Speak's technology integrated? *

SignBack sends a consented ASL video from the browser to a Python server, keeping the secret API key out of client code. The server uploads it to `POST /v1/files`, polls `GET /v1/files/{id}` until ready, submits `POST /v1/sign/translations` with `model: iris.5.glance` and the file ID, then polls `GET /v1/sign/translations/{id}`. It returns IRIS text and timed segments for signer review, and requests deletion of the temporary remote file afterward. The signer approves the English; SignBack's two-view understanding check records a teammate restatement, correction, and confirmation. A hosted IRIS 5 test completed with eight timed segments on December 19.

## Technical verification *

**Repository for technical verification:** https://github.com/Ananya6Daitkar/Signback

Proposed text: `Live app: https://signback-iris5.onrender.com/. Source: https://github.com/Ananya6Daitkar/Signback. server.py handles Sign-Speak file upload, asynchronous IRIS 5 polling, errors, and remote-file deletion. studio.js and meaning.js implement signer review; teammate.js and loop_store.py implement restatement and confirmation. The API key stays server-side. A hosted sample upload completed on December 19 with English text and eight timed segments. See LIVE_API_TEST.md.`

## Code repository link

https://github.com/Ananya6Daitkar/Signback

Never commit `.env` or the API key.

## Product feedback

**How easy was the API to use?** Select the closest option to *Moderately easy*. The request structure and asynchronous job flow worked after credit activation and a local polling-path fix.

**What worked well?** The quickstart, bearer-key authentication, file upload, model selection, and job status pattern made the integration straightforward. The API returned a specific 402 error when credit was unavailable, which helped identify the blocker.

**What should we improve?** Show hackathon credit activation and remaining balance prominently in the developer portal. Explain why a new hackathon key can report `0.000 available`, and give a clear next step in the 402 response. A small, consented ASL test clip and example response containing timed segments would also help developers verify integrations quickly.

## Before submitting

1. Use a real, authorized ASL work-update clip; obtain permission to show the signer in the demo.
2. Keep the judge-accessible Render build and remaining API credit available through January 5, 2027.
3. Verify the Vimeo video's duration, accessibility, rights, and working-app footage.
4. Review every statement against the final build. Registration, acceptance of terms, and final submission are for the entrant to complete.
