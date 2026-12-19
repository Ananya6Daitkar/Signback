# SignBack

**An ASL-first update is complete when the signer confirms what a teammate understood.**

SignBack uses Sign-Speak's IRIS 5 API to draft English from a signed video. The signer reviews the draft, defines the action, owner, and timing, then invites a teammate to restate the decision. A mismatch prompts clarification; only the signer can mark the understanding confirmed.

[![Watch the SignBack story preview](docs/story-preview.gif)](demo_video/signback_story_60s.mp4)

*Click the animated preview for the one-minute concept film. Maya and Jordan are illustrative characters; their images do not depict a specific ASL sentence. The working app and a real IRIS result are described below.*

## The moment SignBack is built for

> Maya means: **“Send blockers Wednesday. Review Thursday.”**
>
> Jordan understands: **“Start the review Wednesday.”**

A translation can be readable while the next action remains wrong. SignBack lets Jordan say back what he understood and gives Maya the final say before the receipt is marked confirmed. This is a story scenario, not a claim about the included ASL alphabet clip.

<details>
<summary><strong>Explore the visual story and interface concept</strong></summary>

### Storyboard

![Eight frames showing Maya's update, Jordan's mistaken action, clarification, and confirmation](demo_video/contact-sheet.jpg)

### Original visual concept

![Illustrative SignBack interface concept](SignBack_Frontend_Concept.png)

The interface image is a design concept. The current app is implemented in `index.html`, `studio.js`, and `meaning.js`; open the local app to see its actual behavior.

</details>

## What the prototype does

| Step | Signer | Teammate |
| --- | --- | --- |
| Signed source | Records or uploads a consented ASL clip | — |
| IRIS 5 draft | Reviews English and timed segments; edits before approval | — |
| Intended decision | Records action, owner, timing, and source moment | — |
| Restatement | Sees a field-by-field comparison | Opens a private invitation and writes what they understood |
| Resolution | Clarifies or confirms | Revises if needed |
| Receipt | Replays the signed source and searches saved receipts | Sees whether understanding was confirmed |

Text differences are **review cues**, not a machine judgment of ASL meaning. The signer decides whether a restatement is correct. The original clip stays in the signer's browser; the teammate view receives approved English and clarification, not the video or private signer-intent fields.

## Architecture

```mermaid
flowchart LR
    A["ASL video in signer browser"] --> B["SignBack Python server"]
    B -->|"Upload and poll"| C["Sign-Speak IRIS 5 API"]
    C -->|"English and timed segments"| B
    B --> D["Signer reviews and approves"]
    D --> E["Browser receipt and signed source"]
    D --> F["Understanding check"]
    F <--> G["Local exchange store"]
    G <--> H["Teammate view"]
```

The server keeps `SIGN_SPEAK_API_KEY` out of browser code, handles asynchronous IRIS jobs, and requests deletion of the temporary remote input file after processing. The teammate link is a local capability link: its token is held in the URL fragment and sent to the server in an authorization header. The public demo is open to judges without a password; the prototype still has temporary server storage rather than user accounts or durable multi-user storage.

<details>
<summary><strong>Open the step-by-step confirmation sequence</strong></summary>

```mermaid
sequenceDiagram
    actor Maya as Maya (signer)
    participant App as SignBack
    actor Jordan as Jordan (teammate)
    Maya->>App: Upload ASL clip and review IRIS draft
    Maya->>App: Approve English and define intended action
    App->>Jordan: Private teammate invitation
    Jordan->>App: Restate action, owner, timing
    App->>Maya: Show text differences for review
    Maya->>App: Clarify the action
    App->>Jordan: Show clarification
    Jordan->>App: Revise restatement
    Maya->>App: Confirm understanding
    App-->>Maya: Confirmed receipt linked to signed source
```

</details>

## Run locally

Requirements: Python 3.10+, a Sign-Speak secret key with available API credit, and a modern browser.

```bash
cp .env.example .env
# Edit .env and set SIGN_SPEAK_API_KEY to your own key.
python3 server.py
```

Open **http://127.0.0.1:8000**. Keep `.env` private; it is excluded from Git and is not served by the app. Restart the server after changing the key.

## Free judge deployment

The included `render.yaml` creates a Python web service on Render's Free plan. Connect this repository in the Render dashboard and choose **New → Blueprint**. During creation, enter `SIGN_SPEAK_API_KEY` as a private environment value. Give judges the resulting HTTPS URL. Never paste the API key in the submission form. The public demo accepts videos up to 20 MB and at most 12 translation jobs per hour per running server process. When Sign-Speak returns HTTP 402 for exhausted free credit, the running server stops accepting translation uploads and displays a clear status. Render restarts clear this local flag, but Sign-Speak continues to enforce its credit balance. These controls reduce accidental credit use but cannot prevent abuse across free-service restarts; monitor remaining API credit during judging.

The live judge demo is [signback-iris5.onrender.com](https://signback-iris5.onrender.com/). Render's free service may sleep after 15 minutes idle and take about a minute to wake. Its filesystem is ephemeral, so shared understanding checks stored on the server disappear after a restart or sleep. Browser receipts remain on the same judge's device. Judges should create a fresh teammate invitation for each test session. Confirm the URL, API credits, and a complete ASL upload flow still work through January 5, 2027 before submitting.

### Try a real IRIS 5 result

1. Click **Upload ASL video**. Use an authorized ASL clip or the included [licensed MOV test clip](samples/asl-demo-travis-dougherty.mov). The MOV returned English and seven timed segments in our end-to-end test. An [MP4 transcode](samples/asl-demo-test.mp4) is provided for easier browser playback.
2. Wait for **AI DRAFT · IRIS 5** to replace the processing state. The result appears beside or below the video, depending on screen width. Review and edit it against the signed source.
3. Click **Approve & share**, then **Approve & save receipt**. Find it under **Receipts** and reopen the source.
4. To demonstrate the workplace understanding check, use a separate authorized ASL work update with a real action, owner, and deadline. The included alphabet clip is for API testing; it has no workplace action to confirm.
5. Save signer intent, create a teammate invitation, open it in another tab, restate the action, clarify if needed, and confirm as the signer.

If IRIS finishes with no text, the app reports that explicitly and lets you retry or enter a clearly labeled manual draft. A manual draft is **not** presented as an IRIS result.

## Evidence and code map

- [Live API test record](LIVE_API_TEST.md): a real IRIS 5 Glance job completed on December 19, 2026 with English text and timed segments; a hosted MP4 upload returned text and eight timed segments.
- [API proxy and job handling](server.py): upload, status polling, response handling, and remote file deletion.
- [Signer review UI](index.html), [studio logic](studio.js), and [understanding check](meaning.js).
- [Teammate view](teammate.html) and [local loop store](loop_store.py).
- [One-minute concept film](demo_video/signback_story_60s.mp4), [voiceover](demo_video/VOICEOVER.md), and [1:50 website demo script](demo_video/WEBSITE_DEMO_1M50.md). The concept film alone is not proof of the working app.

## Privacy, accessibility, and scope

- Use clips only with the signer's consent or another valid authorization. The test clip's creator and CC BY-SA 3.0 license are listed in [sample attribution](samples/ATTRIBUTION.md).
- Original clips and approved receipts are stored in that browser's IndexedDB. The local server stores approved English and the understanding exchange in ignored `data/loops/`; it does not store the original clip there.
- The interface uses labeled forms, keyboard-accessible controls, visible status messages, editable English, and signed-source playback. The sample portrait and example teammate presence are illustrative.
- The public demo is open without user accounts. Do not use it with sensitive workplace updates or treat its temporary server storage as production-grade retention. An optional `SIGNBACK_JUDGE_PASSWORD` can be configured later if access needs to be restricted.
- It is designed for low-stakes ASL-to-English workplace updates. It is not a substitute for qualified interpreters in medical, legal, emergency, financial, or other high-stakes settings.

The integration follows Sign-Speak's [API quickstart](https://docs.sign-speak.com/quickstart). The product hypothesis and inspirations are documented in [PRODUCT_USP.md](PRODUCT_USP.md).
