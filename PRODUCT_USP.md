# SignBack product USP: confirmed understanding

## Honest assessment

The current demo's ASL translation, editable draft, receipt, and question card do not yet form a distinctive product. Sign-Speak's SignCaption already supports upload, review, edit, and sharing; Slack Clips supports asynchronous video, captions, transcripts, and replies; Loom supports summaries, action items, and timestamp comments. SignBack should not claim those features as its invention.

## Specific problem

A signed workplace update may be translated into English and still lead to the wrong task, deadline, or owner. The signer needs control over the published meaning, and the recipient needs a way to show what they understood. The original ASL source should stay attached to the final decision. Research on Deaf signers finds that many share written English despite preferring to sign, while work on accessible meetings documents barriers in turn-taking and collaboration.

## Core promise

**SignBack is an asynchronous understanding loop for ASL-first team decisions.** A receipt is marked *confirmed* only after (1) the signer approves the English draft, (2) a teammate writes what they understood in their own words, and (3) the signer confirms or corrects that interpretation. Every stage stays linked to the signed source and its timestamp. This is a product hypothesis, not a claim that nobody else has built a similar workflow.

## Inspiration translated into product behavior

| Source | What exists | SignBack adaptation |
| --- | --- | --- |
| SignCaption | ASL video captions can be reviewed and edited | Signer controls the public meaning before the team acts |
| Slack Clips | Async video with transcripts and replies | A recipient restates the action instead of only replying |
| Loom | Timestamp comments and action extraction | A correction points back to the signed moment and requires signer confirmation |
| AHRQ teach-back | Someone describes what they understood in their own words, then the speaker clarifies and checks again | Use the same check for a low-stakes team update, without implying clinical validation |

## Hackathon demonstration

1. A Deaf teammate signs: “The accessibility review moves to Thursday; send blockers Wednesday.”
2. IRIS makes an English draft. The signer checks the time-linked phrase and approves it.
3. A teammate restates: “We will test on Wednesday.” This is visibly **unconfirmed**.
4. The signer corrects the understanding to “Send blockers Wednesday; review Thursday.”
5. The teammate restates it correctly, the signer confirms, and the receipt becomes **confirmed** with source and revision history.

## Build order and current state

1. Real IRIS upload/translation and signer review: integrated and verified with a licensed sample on December 19; SignBack returned English text and seven timed segments.
2. Signer-approved receipt: working locally in the browser.
3. Recipient restatement and signer confirm/correct: implemented in separate signer and teammate views and verified end to end on the local server. The invitation uses a capability link; public hosting and real user identities are still needed.
4. Source moment replay: implemented using a signer-selected timestamp, with IRIS segments offered as shortcuts when available. Phrase-level translation correction is still a future step.
5. Real team access, authentication, permissions, and hosted judge build: needed before claiming a deployed team product.

## Research

- [Sign-Speak SignCaption](https://www.sign-speak.com/#api)
- [Slack Clips](https://slack.com/features/clips)
- [Loom AI features](https://support.atlassian.com/loom/docs/loom-ai-features/)
- [Microsoft Research: Social App Accessibility for Deaf Signers](https://www.microsoft.com/en-us/research/publication/social-app-accessibility-for-deaf-signers/)
- [Microsoft Research: Accessibility Barriers in Hybrid Meetings](https://www.microsoft.com/en-us/research/wp-content/uploads/2024/06/RahafPaper.pdf)
- [AHRQ teach-back method](https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html)
