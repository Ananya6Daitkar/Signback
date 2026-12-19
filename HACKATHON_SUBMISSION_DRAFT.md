# SignBack — hackathon submission draft

**Status:** Core prototype tested. Do not submit until a judge-accessible build is available through January 5, 2027 and the demo video is uploaded. The entry cannot be edited after submission.

## Project name *

SignBack

## Short description *

SignBack helps an ASL-first teammate make a workplace update understood, not merely translated. IRIS 5 drafts the English; the signer approves it; a colleague restates the action; and the signer confirms or corrects that understanding before the receipt is marked complete.

## What problem does it solve, and who is it for? *

Team updates often move through English text and fast meetings. A Deaf teammate who prefers to sign may have to write in English to be included, while colleagues can still misunderstand a translated task, owner, or deadline. SignBack is for ASL-signing teammates and the hearing or non-signing colleagues who work with them. It keeps the signed source beside a signer-approved English draft and asks the recipient to restate the action in their own words. The signer can correct it, so a decision is marked confirmed only when both sides agree on what happens next. The prototype focuses on low-stakes workplace updates; it does not replace an interpreter for high-stakes communication.

## Which parts are new? *

The concept research began before the submission period; the working SignBack prototype and Sign-Speak integration were built during it. New code includes browser video capture/upload, a server-side Sign-Speak proxy that protects the API key, asynchronous IRIS 5 job polling, signer review and approval, local receipts with signed-source playback and search, and a separate teammate invitation view. The signer records the intended action, owner, timing and source moment; the teammate restates it; and the signer clarifies or confirms. The loop records revisions. The signer visual and starter text are labeled examples. Real user accounts and public hosting are not yet implemented.

## Working prototype *

**PENDING — insert a live judge link or accessible repository/test build before submission.** A localhost preview cannot be used by judges on another computer.

Proposed text after deployment: `Open [PUBLIC_APP_URL]. The app is free for judges and will remain available through January 5, 2027. Select New ASL update, record or upload a consented ASL clip, review the IRIS 5 draft, approve it, then use the understanding check to restate, correct, and confirm the action. No judge API key is needed. Technical setup and source: [REPOSITORY_URL].`

If submitting an install build instead, include exact install commands, a free way for judges to use the API, and access that remains valid through January 5. A localhost URL alone is not a submission link.

## Demo video *

**PENDING — insert a public or unlisted YouTube/Vimeo URL, no longer than 3 minutes.** Use a real, consented ASL clip that demonstrates the work update; label any illustrative footage. Avoid relying on the alphabet test clip for the final product story.

### Three-minute demo script

- **0:00–0:25 — Problem:** “A translated update can still become the wrong action. The person who signed it needs the final say on its meaning.”
- **0:25–1:05 — Real IRIS flow:** Record or upload a consented ASL work update. Show the actual IRIS 5 result and the signer correcting one phrase.
- **1:05–1:35 — Approval:** The signer approves the English note; show the signed source attached to the receipt.
- **1:35–2:25 — USP:** Open the teammate invitation in another tab. The colleague restates the action incorrectly. The signer refreshes and corrects it; the colleague restates it again; the signer confirms. Show the status change to “Understanding confirmed.”
- **2:25–2:55 — Value:** Search the receipt and replay the saved signed source moment. Explain the local prototype's scope.

## How is Sign-Speak's technology integrated? *

SignBack sends a consented ASL video from the browser to a local Python server, keeping the secret API key out of client code. The server uploads it to `POST /v1/files`, polls `GET /v1/files/{id}` until ready, submits `POST /v1/sign/translations` with `model: iris.5.glance` and the file ID, then polls `GET /v1/sign/translations/{id}`. It returns IRIS text and timed segments for signer review, and requests deletion of the temporary remote file afterward. The signer approves the English; SignBack's two-view understanding check records a teammate restatement, correction, and confirmation. A real IRIS 5 test completed with seven timed segments on December 19.

## Technical verification *

**Repository for technical verification:** https://github.com/Ananya6Daitkar/Signback

Proposed text: `Source and setup: https://github.com/Ananya6Daitkar/Signback. server.py implements Sign-Speak file upload, asynchronous translation polling, error handling, and remote-file deletion. index.html/studio.js/meaning.js implements signer review and the understanding check; teammate.html/teammate.js implements a separate recipient view; loop_store.py persists the exchange. The API key is loaded from a private .env file and never sent to the browser. A real IRIS 5 Glance job completed on December 19 with text and seven timed segments. See LIVE_API_TEST.md.`

## Code repository link

https://github.com/Ananya6Daitkar/Signback

Never commit `.env` or the API key.

## Product feedback

**How easy was the API to use?** Select the closest option to *Moderately easy*. The request structure and asynchronous job flow worked after credit activation and a local polling-path fix.

**What worked well?** The quickstart, bearer-key authentication, file upload, model selection, and job status pattern made the integration straightforward. The API returned a specific 402 error when credit was unavailable, which helped identify the blocker.

**What should we improve?** Show hackathon credit activation and remaining balance prominently in the developer portal. Explain why a new hackathon key can report `0.000 available`, and give a clear next step in the 402 response. A small, consented ASL test clip and example response containing timed segments would also help developers verify integrations quickly.

## Before submitting

1. Use a real, authorized ASL work-update clip; obtain permission to show the signer in the demo.
2. Provide a judge-accessible build or install package that uses the API through January 5, 2027.
3. Publish the demo video and technical verification link.
4. Review every statement against the final build. Registration, acceptance of terms, and final submission are for the entrant to complete.
