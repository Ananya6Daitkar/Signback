# IRIS 5 Hackathon: Evidence-Led Idea Selection Report

**Research cut-off:** 14 December 2026 (Asia/Kolkata). **API access begins:** 16 December 2026, 8 AM ET. **Submission deadline:** 31 December 2026, 11:59 PM ET. This is desk research only: no API calls, user interviews, or prototype tests have been performed. Product and model metrics below are Sign-Speak-published claims unless otherwise stated.

## Executive summary

The strongest current recommendation is **SignBack Team Memory**, an ASL-first asynchronous communication workflow. A Deaf employee records a short signed update; IRIS produces a draft English rendering; the signer reviews and corrects it; the system turns the approved update into a searchable, source-linked team memory, and lets recipients acknowledge or request clarification. It fuses the strongest parts of Async Loop, SignShelf, Find This Moment, and a narrowly scoped confirmation loop around one need: a signer-controlled contribution that teammates can understand, confirm, and find later. This is the leading concept to validate—not a guaranteed winner.

This is a recommendation, not a validated product-market-fit conclusion. Evidence supports workplace communication and multimedia-authoring barriers, but demand for this exact workflow must be tested with Deaf ASL users. Avoid medical, emergency, legal, police, and financial decision use. Sign-Speak's published customer terms expressly exclude several of those purposes, and automatic translation is not a substitute for qualified interpreters in high-stakes encounters.

## 1. Official hackathon facts and verified criteria

Primary sources: [Hackathon overview](https://www.sign-speak.com/hackathon), [Official Rules](https://www.sign-speak.com/hackathon/rules), [Introducing IRIS 5](https://www.sign-speak.com/introducing-iris), [API documentation](https://app.theneo.io/sign-speak/sign-speak-api/welcome), [REST ASL recognition](https://app.theneo.io/sign-speak/sign-speak-api/api-specifications/restful-asl-recognition), [WebRTC documentation](https://app.theneo.io/sign-speak/sign-speak-webrtc).

| Item | Verified from official public materials | Practical consequence |
|---|---|---|
| Awards | $7,500 total: $5,000 / $1,500 / $1,000 | One submission per person/team; one prize maximum per entry/person/team. |
| Entry | Adults 18+, solo or team; one team member registers. Excluded resident locations listed on page: Brazil, Crimea, Cuba, Iran, North Korea, Russia. | Check full rules for jurisdiction wording before entry; the summary is not the complete rule text. |
| API access | 100 free API minutes, starts Dec 16 8 AM ET; API terms must be accepted. | Do not spend minutes on repeated unplanned tests. “Minutes” is not equivalent to 100 video calls; usage is input video duration. |
| Required build | Working prototype that meaningfully uses Sign-Speak API; IRIS 5 encouraged. | Make the signed-video translation a necessary part of the user journey, not a decorative API call. |
| Deadline | Dec 31, 2026, 11:59 PM ET; registration closes then. | Freeze features early enough to record and validate the demo. |
| Submission | Working prototype link/test build/install steps, free for judges and accessible through Jan 5, 2027; demo ≤3 minutes, public or unlisted YouTube/Vimeo; no unlicensed third-party copyrighted material. | Keep the hosted demo alive and provide an explicit test path. Demo may be in English or ASL. |
| Verification | Must provide technical verification: public/private repo shared with judges, walkthrough, hosted demo, or explanation verifiable against usage. Integration description max 1,000 characters. | Show request/result flow and API use without exposing secrets. Source code need not be public. |
| Finality | Entry is final after submission and cannot be edited/resubmitted. | Proofread every field and verify access before pressing submit. |
| Judging | Impact 30%; technical implementation 25%; innovation 20%; accessibility/UX 15%; demo/presentation 10%. | Highest leverage: real user need, robust working path, signer-controlled interaction, clear demo. |

### API capabilities, limits, pricing, and uncertainty

The official product page describes IRIS 5 as **ASL** to English. ASL is a distinct language; the documentation reviewed does not establish ISL, BSL, Libras, or universal sign-language coverage. Four model IDs are documented: `iris.5.glimpse`, `iris.5.glance`, `iris.5.view`, `iris.5.gaze`. Sign-Speak recommends Glance for live captioning based on best utterance BLEU, View for live captioning based on best utterance BLEURT, and Gaze for long-form uploads. Glimpse is the fastest tier. These recommendations are company-published, not independent comparative evaluations.

The REST docs show `/recognize-sign` with a base64 video payload, model, request class, and optional contextual hint; a BATCH request can return a request identifier and be polled. HTTP 429 represents quota or rate-limit exhaustion, with `Retry-After` for a rate limit. Docs describe account-wide monthly quota, per-key quota, rate limits, and limited realtime concurrency. WebRTC is described as limited beta. Exact current pricing is portal-dependent: API docs say inference is billed per input second and the rate is shown in the portal. The hackathon's 100 free minutes do not establish post-hackathon pricing. Do not budget commercial unit economics until the portal price is verified.

Published performance (Sign-Speak benchmarks, not independently reproduced): utterance BLEURT: Glimpse 75.1, Glance 79.9, View 80.7, Gaze 80.3; utterance BLEU: Glimpse 44.68, Glance 54.25, View 52.48, Gaze 53.77. Long-form BLEURT: 62.33 / 67.35 / 67.72 / 68.36 respectively. A 2-minute REST request is reported at 46.2–67.1 seconds by tier. These scores are reference-based text metrics and do not imply correctness for every signer, context, dialect, or consequential sentence.

Privacy: the [Sign-Speak privacy policy](https://www.sign-speak.com/legal/privacy) and [customer terms](https://www.sign-speak.com/legal/customer) apply; review the API-specific terms accepted at activation. The published terms say not to use the service for health diagnosis, medical emergencies, operation of equipment whose failure could cause injury/death, financial/lending eligibility, or police/law-enforcement communication. For the prototype: use consenting adult testers and non-sensitive clips, avoid real workplace confidential information, do not store raw video by default, delete temporary uploads, keep API keys server-side, provide explicit recording/review/delete controls, and visibly mark output as machine-generated and editable.

**Official-rules caveat:** the page exposes the full Rules link and summary, but the browser-accessible rule body did not render text for review during this research pass. The eligibility and submission summary above is verified on the official hackathon page; inspect the linked full rules and acceptance language at registration. No undocumented disqualification conditions are inferred.

## 2. Problem landscape: concrete barriers and product boundaries

The global scale figure is broad hearing loss, not sign-language use: WHO reports over 1.5 billion people with hearing loss and 430 million with disabling hearing loss. Do not claim all are signers or prospective ASL users. [WHO fact sheet](https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss) (updated 2025; high quality for hearing-loss prevalence, not sign-language population).

| Setting / specific user situation | Evidence and scale | Current workaround and failure | Product opportunity / boundary |
|---|---|---|---|
| Emergency department: Deaf ASL patient arrives without an interpreter and must explain symptoms while staff are busy. | Mixed-method ER study: communication difficulty reported as a main barrier by 57% generally and 65% in the ER sample. [Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11921078/) (2025 publication; peer-reviewed, local sample). | Notes, lip-reading, family, or delayed video interpreter; staff can lack language competence and patient autonomy suffers. | Urgent care is high risk and explicitly out of API scope per published customer terms. Recommend qualified interpreters and accessible institutional protocols, not an IRIS substitute. |
| Clinic/ER: patient leaves without fully understanding diagnosis or plan. | Systematic reviews report interpreter gaps, delays, and discharge comprehension concerns; evidence spans varied contexts. [Scoping review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12833614/) (2026; evidence synthesis). | Written English or family interpretation may not match the patient's language preference. | No medical translation or clinical decision support. A future non-clinical appointment-preparation tool would still need clinician and Deaf-led safeguards. |
| Workplace: Deaf employee misses spontaneous exchanges, meeting decisions, or informal context; producing accessible video also costs effort. | International DESIGNS benchmark: among 16 country respondents, 44% reported interpreting funded but insufficient hours; 25% no workplace funding. [Report](https://pure.hw.ac.uk/ws/portalfiles/portal/140968777/DESIGNS_Benchmark_Research_Report_FINAL.pdf) (2026; multi-country stakeholder report). Research on the “Deaf Multimedia Authoring Tax” documents labor involved in accessible portfolios/instructional videos. [Paper](https://arxiv.org/abs/2505.01030) (2025; preprint). | Ask colleagues to recap, rely on captions, type English, or make separate videos and manually add captions. Informal updates are often missed; written English is not a universal substitute for sign language. | Strong fit for signer-controlled ASL async updates and searchable work knowledge; never promise meeting interpretation or employment outcomes from a demo. |
| Banking: Deaf BSL customer needs urgent card blocking or account support. | European Accessibility Act implementation report identifies barriers in online banking, especially urgent/security-sensitive tasks; UK Lending Standards Board reports reliance on written channels and third parties. [EUD report](https://eud.eu/wp-content/uploads/2025/10/D2.4-Report-on-the-implementation-of-the-European-Accessibility-Act-1.pdf), [LSB](https://www.lendingstandardsboard.org.uk/resources/access-for-d-deaf-customers-in-banking-credit/) (2025/2026; policy/qualitative sources). | Chat, family, relay, or a branch visit; security checks and voice-only support obstruct access. | Financial eligibility decisions expressly excluded in terms; ASL-only API is not BSL. Do not target this. |
| Customer support: Deaf/HoH person must authenticate through voice-only service. | CHI 2023 study interviewed 18 DHH participants; reports dependence on third parties for sensitive authentication. [ACM CHI presentation](https://www.youtube.com/watch?v=4f5rQe7BAi0) (2023; small qualitative study). | Relay/interpreter or another person; privacy and trust tradeoffs. | Could inspire accessible non-sensitive asynchronous support, but not secure financial authentication or replace VRS. |
| Disaster warning: Deaf person receives sound-based alerts or inaccessible video during evacuation. | Rapid review/qualitative work finds missing real-time signed alerts; Vietnamese interviewees relied mainly on family/interpersonal networks. [Disaster study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12067366/) (2025; mixed evidence). OECD scoping review documents inaccessible alerts and consequences. [Review](https://link.springer.com/article/10.1007/s13753-025-00671-0) (2025; scoping review). | Family, social networks, captions, or interpreter inset that may be cropped/late. | High impact but unsafe to synthesize live life-safety warnings; API’s stated terms exclude emergencies. Focus on public agencies publishing human-reviewed signed alerts, not translating alerts on the fly. |
| School/family: Deaf child in hearing family lacks access to a national sign language early. | WFD says 95% of deaf children are born to hearing families and stresses national-sign-language support from birth. [WFD education resource](https://wfdeaf.org/resources/early-intervention-and-inclusive-education/) (accessed 2026; advocacy position drawing on cited research). | Family members improvise, rely on school, or delay language access. | IRIS only ASL; child language development is high stakes and requires qualified Deaf educators, not consumer translation. |
| India: Deaf person needs interpreter at hospital, court, police station, railway station, or college. | India’s ISLRTC says interpreter training exists to address barriers across these settings; Parliament reported 42 interpreter diploma and 13 ISL teaching diploma institutes in a 2024 answer. [ISLRTC FAQ](https://islrtc.nic.in/faq/), [Parliament answer](https://sansad.in/getFile/annex/266/AU1090_evZJc7.pdf) (2024; official sources). | Family/friends, writing, travel to services; ISL is not ASL. | Important unmet need, but no claimed IRIS fit absent documented ISL support. |
| Online public information/video: Deaf signer cannot readily find a fact buried in signed video. | Sign-Speak itself positions long-form signed-video captioning as a use case; digital multimedia authoring research describes extra work. | Rewatch, manual captions/transcript, ask someone else. | Searchable ASL video notes can help knowledge retrieval; validate whether this is a real unmet need versus existing SignCaption and creator workflows. |

Across these cases, the recurring need is **control over communication in the user's preferred language**, plus reliable access to the right information at the right moment. Translation alone cannot create interpreter supply, institutional policy, trust, language parity, or guaranteed semantic accuracy.

## 3. Competitor and adjacent-product map

| Product | Verified public capability | What remains an opening / caution |
|---|---|---|
| Sign-Speak / SignCaption | ASL signed-video captioning with review/edit/export; live captions; IRIS API; spoken/text to sign avatars. [Official product](https://www.sign-speak.com/) | The hackathon must add a distinct workflow or meaningful downstream value, not simply clone caption generation. |
| Signapse | AI sign-language translation products for BSL/ASL/DGS; SignStudio post-production, SignStream real-time/embedded/transport; SignStream Chat text-to-sign. [Official site](https://www.signapse.ai/) | Strong adjacent content and transport competitor; reviewed pages emphasize English-to-sign generation and institution-facing products. Verify exact language/tier/features before detailed head-to-head claims. |
| Hand Talk | App features Hugo/Maya and text/audio-to-sign; store listings advertise ASL, BSL and Libras. [Hand Talk](https://www.handtalk.me/en/app/), [Google Play listing](https://play.google.com/store/apps/details?id=br.com.handtalk) | Different translation direction and avatar/learning use; not evidence that it recognizes arbitrary sign video. |
| Ava | Live captions and transcripts for Deaf/HoH meetings/conversations. [Ava](https://www.ava.me/) | Spoken audio to text; does not solve signing-to-text contribution by itself. |
| Sorenson | VRS/VRI with qualified live interpreters; Zoom integration and consumer VRS. [Sorenson VRS](https://sorenson.com/vrs/), [VRI](https://sorenson.com/enterprise/video-remote-interpreting-vri/) | Human-mediated service is a necessary high-stakes alternative, not a competitor to automate away. |
| KUDO | Marketplace/meeting interpretation. Its own FAQ says sign languages are not currently available in the Interpreter Marketplace; a separate widget supports event language channels including signed languages. [FAQ](https://support.kudoway.com/hc/en-us/articles/12021025289623-KUDO-Interpreter-Marketplace-FAQ), [widget](https://support.kudoway.com/hc/en-us/articles/10417797514391-How-to-use-the-KUDO-Language-Access-Widget-as-a-participant) | Product capabilities vary by service surface; live human interpreter vs platform widget should not be conflated. |
| SignAll | Marketing/search evidence during this pass was insufficient to verify a current generally available product and present capabilities. | Do not rely on stale claims. Treat as unverified competitor until primary product documentation is checked. |

## 4. Idea generation: 25 distinct concepts

Scoring is an internal decision aid, not user research. Each score uses impact /30, feasibility /25, originality /20, UX /15, demo /10. Total /100. Evidence tags: **W** workplace, **H** healthcare, **B** banking, **E** emergencies, **D** education, **M** multimedia. Minutes are estimated input-video minutes to test a hackathon prototype; all assume controlled short clips and caching. API minutes do not guarantee request speed, quality, or free access to non-API services.

| # / idea | Problem, user, evidence | Solution; IRIS role; differentiator and alternatives | Hackathon scope / API mins / difficulty / global / adoption / risk | Score |
|---|---|---|---|---:|
| 1 ASL Async Loop | Deaf ASL employee cannot easily contribute searchable async updates; W,M | Record signed update → draft English/action items → signer approves → searchable feed. IRIS is the input engine; replaces extra manual captioning, not interpreters. | One team workspace, upload/review/search; 8–15m; medium; ASL first; per-seat SaaS/enterprise; English phrasing mistakes. | 89 |
| 2 SignShelf | Deaf creator/student cannot search personal signed recordings; M,D | ASL video library with reviewed transcript, timestamps, topic/entity tags. IRIS enables indexing. Beyond captions: retrieval. | Upload 3 clips, semantic keyword search; 10–18m; medium; ASL content libraries; freemium/storage; overlap with SignCaption. | 84 |
| 3 Meeting Memory | Deaf participant needs reliable recap of signed contributions in hybrid meeting; W | Capture signer’s camera feed, review captions, action cards linked to clip. IRIS converts ASL contributions. | Simulated meeting only; 10–20m; high; B2B; compliance/integration; speaker attribution and consent. | 83 |
| 4 Signed Video Search | Deaf users need locate moments in long ASL videos; M | Transcript-timecode index, phrase/topic search. IRIS is indispensable for English-indexed signed footage. | Search one uploaded sample; 8–15m; medium; creators/education; seat/API pricing; transcript quality. | 81 |
| 5 ASL Creator Toolkit | Deaf creators face authoring tax for captions and clips; M | Caption review, chaptering, quote cards, export. IRIS generates first pass. | SRT/notes exports; 8–14m; low-medium; creator subscription; SignCaption adjacency. | 80 |
| 6 Community Knowledge Inbox | Deaf orgs receive signed video reports that are hard to triage; M,W | Consent-based queue, reviewed English summary/topics, searchable archive. IRIS converts incoming signed contributions. | Moderated mock inbox; 10–18m; medium; nonprofits/community; org subscription; risk of misrepresenting contributors. | 78 |
| 7 ASL Course Notes | Deaf student needs searchable notes from signed course recordings; D,M | Translate segments to draft notes and glossary linked to source; IRIS indexes signed content. | One lecture demo; 12–22m; medium-high; education; school licensing; must not replace qualified instruction/interpreter. | 77 |
| 8 Deaf-led Knowledge Base Builder | Deaf expert’s signed knowledge stays trapped in video; M,W | Build editable FAQ/articles from a signer-approved video library. IRIS drafts text; signer is editor. | One source video → reviewed FAQ; 10–16m; medium; org SaaS; review burden and hallucinated inference. | 77 |
| 9 Signed Feedback Portal | Customers cannot submit rich ASL feedback to organizations; commerce | Upload signed feedback; IRIS drafts English for staff; Deaf user sees review/transparency. | Review queue; 8–15m; medium; customer support; per-org; consent and privacy. | 75 |
| 10 ASL Job Application Portfolio | Deaf applicants spend extra effort making signed portfolio accessible to hiring teams; W,M | Generate user-approved captions and project summaries linked to signed original. | Single portfolio page; 8–15m; medium; applicant-paid/free nonprofit; hiring bias and sensitive data. | 74 |
| 11 Public Meeting Archive | Civic ASL comments difficult to search after public meetings; civic access | Index signed public comments with review queue and clip links. IRIS enables text search. | Mock hearing archive; 10–18m; medium; agency contracts; legal record accuracy. | 73 |
| 12 Sign-language Media Navigator | User wants find ASL video covering topic without watching everything; M | Index ASL public video catalog by translated text, topics, timestamps. | Small curated catalog; 10–20m; medium; media/education licensing; copyright and catalog access. | 72 |
| 13 Family Story Archive | Deaf family stories inaccessible to hearing relatives / future retrieval; family | Opt-in private ASL video archive, reviewed translations and tags. | Private demo library; 6–12m; low-medium; consumer storage; privacy and translation emotion loss. | 71 |
| 14 ASL Interview Practice Journal | Deaf job seeker wants reflect on signed practice interviews; W | Record answers, get draft transcript, self-review against prompts. | Local mock interview; 8–14m; medium; coaching partnerships; could imply hiring evaluation. | 70 |
| 15 Accessible Museum Comment Wall | Deaf visitor leaves signed response to exhibit; culture | QR video response becomes approved searchable visitor comment. | One exhibit mock; 6–12m; low; venue licensing; public consent/moderation. | 69 |
| 16 Sign Language Personal Journal | User wants searchable private signed thoughts; wellbeing | ASL journal with transcript/tags, user-controlled deletion. | Small private vault; 5–10m; low; consumer freemium; sensitive content and API retention. | 68 |
| 17 Sign-to-Task Capture | Deaf worker signs personal task/reminder rather than typing; productivity | Short ASL clip becomes editable task with due-date confirmation. | Add/edit task; 6–10m; low-medium; productivity SaaS; dates/entities errors. | 68 |
| 18 Transit Announcement Archive | Deaf traveler wants discoverable signed station notices; transport | Human-approved ASL announcements searchable by route/time. API translates signed user queries or feedback. | Mock dataset; 8–15m; medium; transit contracts; API not source of truth, ASL-only. | 67 |
| 19 Public Information Q&A | Deaf user asks questions in ASL against vetted public docs; public info | Translate question with IRIS, retrieve cited docs, answer in plain English; offer human review. | Narrow document collection; 10–18m; high; gov/org contracts; retrieval may answer beyond source. | 66 |
| 20 Sign-to-Community Match | Deaf person submits ASL skills/interests for community opportunities | IRIS extracts user-approved tags, match opt-in directory. | Mock directory; 6–12m; medium; nonprofit; sensitive profiling and weak need evidence. | 64 |
| 21 Interpreter Prep Pack | Deaf user makes prep video for booked interpreter; healthcare/work | Create editable names/terms/agenda packet; IRIS draft only. | Non-medical meeting pack; 8–14m; medium; orgs; must avoid replacing interpreters; privacy. | 63 |
| 22 Sign-to-Accessibility Bug | Deaf tester reports inaccessible digital flow in ASL | IRIS turns report into editable issue with steps and clip proof. | Bug tracker demo; 8–15m; medium; accessibility teams; reporter consent and inference. | 62 |
| 23 Disaster Message Archive | Deaf user searches approved, human-produced ASL preparedness videos | Search verified library; IRIS indexes existing signed clips. | Historical preparedness demo only; 8–14m; medium; public agency; no live alert translation; high-stakes. | 61 |
| 24 ASL Book Club Index | Community shares signed discussions and retrieves themes/quotes | IRIS transcribes signed contributions with source clip; shared library. | One group/clip; 5–10m; low; community groups; consent and moderation. | 60 |
| 25 Signed Peer Learning Cards | Deaf expert turns signed demonstration videos into learner-review cards | IRIS drafts captions/quiz prompts; expert approves. | One lesson; 8–15m; medium; education; inaccurate instruction and language pedagogy. | 59 |

Each concept's evidence is carried from the problem rows above; concepts rated below 70 generally lose points for weaker demand evidence, greater trust/safety exposure, lower IRIS dependence, or a narrower adoption path. These are hypotheses for further validation, not proven user demand.

### Internal ranked top 10

| Rank | Idea | Impact/30 | Feasibility/25 | Originality/20 | UX/15 | Demo/10 | Total | Why points are lost |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 1 | ASL Async Loop | 27 | 23 | 17 | 13 | 9 | 89 | Demand for this exact workflow unvalidated; workplace privacy/integration. |
| 2 | SignShelf | 25 | 23 | 16 | 12 | 8 | 84 | Adjacent to SignCaption; user value of search needs validation. |
| 3 | Meeting Memory | 27 | 19 | 17 | 12 | 8 | 83 | Live capture, consent and diarization make prototype brittle. |
| 4 | Signed Video Search | 24 | 23 | 16 | 11 | 7 | 81 | Corpus and search relevance needed; can look like transcript wrapper. |
| 5 | ASL Creator Toolkit | 24 | 22 | 15 | 12 | 7 | 80 | Existing SignCaption overlaps; incremental product differentiation. |
| 6 | Community Knowledge Inbox | 24 | 20 | 16 | 11 | 7 | 78 | Moderation and contributor consent. |
| 7 | ASL Course Notes | 25 | 18 | 15 | 12 | 7 | 77 | Education accuracy and institutional adoption cycle. |
| 8 | Deaf-led Knowledge Base Builder | 23 | 20 | 16 | 11 | 7 | 77 | Risk of auto-authoring unsupported statements; require approval. |
| 9 | Signed Feedback Portal | 23 | 20 | 14 | 11 | 7 | 75 | B2B workflow adoption, data handling. |
| 10 | ASL Job Application Portfolio | 23 | 19 | 15 | 11 | 6 | 74 | Hiring process sensitivity and unequal evaluator assumptions. |

## 5. Top five: comparative assessment

| Finalist | Severity | Evidence | Demand | Competition | IRIS dependency | 100-minute fit | Solo build | Measurable demo | Beyond hackathon |
|---|---|---|---|---|---|---|---|---|---|
| ASL Async Loop | High workplace friction | Medium: cross-country report + authoring research | Plausible, not directly measured | Adjacent captions/meeting tools | High | Strong, 8–15m | Yes, narrow workflow | Time-to-approved-update, actions found, correction rate | High if workplace integrations and Deaf-led validation succeed |
| SignShelf | Medium-high information retrieval | Medium | Plausible among creators/students | SignCaption, video transcript/search products | High | Strong, 10–18m | Yes | Search success/time to locate quote | Medium-high |
| Meeting Memory | High | Medium | Likely, but tool requirements vary | Ava captions, human interpreters | High | Weak-medium due realtime | Maybe | Capture coverage and action retrieval | High; complex integration |
| Signed Video Search | Medium-high | Medium | Plausible | Captions/media CMS | Very high | Strong | Yes | Retrieval precision on curated queries | Medium-high |
| ASL Creator Toolkit | Medium | Medium | Plausible, existing authoring burden | SignCaption is direct adjacent product | High | Strong | Yes | Editing time/caption correction effort | Medium; differentiation challenge |

Common need: **let a Deaf signer contribute naturally in ASL, then give both signer and intended audience a durable, reviewable, searchable artifact**. Combine recording, signer approval, timestamp provenance, and retrieval into a single workflow. Do not combine all five as separate products.

## 6. Three integrated concepts

| Integrated concept | Coherent core | Necessity | Originality | Feasibility | IRIS relevance | Judge appeal | Adoption/startup potential |
|---|---|---:|---:|---:|---:|---:|---:|
| **ASL Async Loop** | Signed update → signer-reviewed English/action card → searchable team memory. | 4/5 | 4/5 | 5/5 | 5/5 | 5/5 | 4/5 |
| **SignShelf Studio** | Creator/student ASL media library → reviewed transcript, chapters, and search. | 3/5 | 3/5 | 5/5 | 5/5 | 4/5 | 3/5 |
| **Deaf Knowledge Exchange** | Community submitted signed knowledge → consent, review, publication, search. | 4/5 | 5/5 | 3/5 | 5/5 | 4/5 | 3/5 |

ASL Async Loop wins because one repeated work unit (a short update) produces immediate value for the signer and coworkers, and the live demo can show the entire causal chain. SignShelf is easiest to ship but risks being dismissed as a caption feature. Knowledge Exchange has community value but needs moderation and a real community partner to avoid an empty platform.

## 7. Initial leading concept: ASL Async Loop — Team Memory

**Tagline:** “Sign it once. Share it clearly. Find it when it matters.”

**One-sentence pitch:** ASL Async Loop turns a Deaf teammate’s short signed workplace update into a signer-approved team memory: a clear note, source-linked decisions, confirmed actions, and searchable video moments.

### What to combine—and what to leave out

| Borrowed idea | Add to Async? | Why it compounds value |
|---|---|---|
| SignShelf / Signed Video Search | Yes: searchable history and timestamp jumps | Makes every approved update useful after the day it was posted; teammates can retrieve the original signed moment instead of asking the signer to repeat it. |
| Deaf-led Knowledge Base Builder | Yes, narrowly: allow a signer to mark an update as a reusable answer/decision | Creates durable team knowledge from work that already happens, while requiring the signer to approve publication. No automatic FAQ/article generation in the hackathon MVP. |
| Sign-to-Task Capture | Yes, narrowly: proposed action cards that require explicit confirmation | Converts a signed commitment into an editable follow-up; never infer an owner or date when the clip does not state one. |
| Meeting Memory | Only the asynchronous contribution pattern | Keeps demo reliable and avoids live-room integration, speaker attribution, and recording-consent complexity. No whole-meeting capture. |
| Community Knowledge Exchange | No for MVP | Adds moderation, contributor roles, and community governance before the core workflow is proven. Could become a later template for Deaf-led teams or organizations. |
| Healthcare, emergency, banking, legal use cases | No | High-stakes, outside published API terms in several cases, and not suitable for unverified automatic translation. |

The combined value loop is: **sign → review → approve → share → retrieve → act**. Search and actions are downstream uses of the same approved update, not separate products. This gives judges a stronger story than “ASL clip becomes captions”: the prototype shows how IRIS helps create durable, user-controlled team knowledge.

### Problem, persona, evidence, alternatives

Persona: an ASL-first Deaf knowledge worker on a mixed Deaf/hearing team who needs to share project status without repeatedly typing English or depending on a coworker to translate informal updates. This is a design persona, not an interviewed individual.

Evidence: workplace interpreter availability and informal communication are reported as barriers in the DESIGNS report; multimedia authoring research describes additional labor for Deaf creators. These sources support the general burden, not this exact product's adoption. Alternatives include interpreters for synchronous high-value meetings, written updates, captions, chat, and Sign-Speak's own captioning. Those remain appropriate depending on user preference. Differentiation is the full approved-update workflow: signer edits the machine draft, action items remain explicit and editable, and every phrase links back to its source clip/timestamp.

### End-to-end experience and five killer features

1. Deaf teammate chooses a team/channel and update type (status, decision, question, or reusable tip), sees camera framing and consent notice, and records a 20–60 second ASL update.
2. IRIS 5 returns a draft English rendering; the UI labels it “AI draft” and keeps the signed clip as the primary source. Show phrase timestamps only if the actual API response supplies them reliably.
3. Signer reviews beside the clip, corrects or removes text, selects the intended audience, and confirms which details may be shared.
4. The system offers editable “decision” and “next step” cards based only on approved text. The signer confirms each card; owner and date stay blank unless explicitly supplied.
5. The approved update enters a searchable team memory. Coworkers search by topic/project/date, open the exact source moment, and mark a confirmed next step complete. The signer can revise or delete the item.

Killer features: **(1)** signer-first review and audience choice; **(2)** approved text linked to the original signed source; **(3)** confirmed decision and follow-up cards; **(4)** search over team knowledge with source playback; **(5)** private-by-default retention and one-click revision/deletion. Breakthrough differentiator: **a signed contribution becomes a user-authorized, source-verifiable team memory**, not just a transient caption or an invisible translation imposed on the signer.

### Technical plan and prototype boundary

Use **IRIS 5 Glance** for short recorded update clips in the prototype: Sign-Speak positions Glance as live captioning with best utterance BLEU, and it has a reported 1.91 s live final-caption median. If the product journey is upload-only, compare Gaze on 1–2 non-sensitive samples because it is Sign-Speak's long-form recommendation; do not spend the allowance on every tier. The final tier decision depends on testing real consenting signers after Dec 16. Never claim benchmark figures predict each user's performance.

Recommended stack: React/Next.js TypeScript single-page web app; small Node/TypeScript server route to protect API key and submit/poll REST jobs; temporary object storage with short TTL or no persistence; SQLite/Postgres for approved text and user-created metadata; browser MediaRecorder; simple full-text search; no external LLM required. Use native API response schema only after inspecting the live documentation and actual responses. Keep free-form extraction constrained: use rules/JSON schema over approved text and require user confirmation. Provide a demo seed dataset so judges can try it, plus a fresh-record path.

**Prototype scope:** one organization, one workspace, one signer, short uploaded/recorded ASL updates, review/edit/approve, one update type, manually confirmed decision/action cards, search, source playback, revision/deletion, accessible keyboard and mobile layout. Seed one or two approved sample updates so judges can test retrieval immediately. No SSO, calendar/Slack integration, automatic task assignment, meeting capture, generated FAQ, speech-to-sign, or multilingual support. No background recording, auto-publishing, or voice output assumed.

**API minute budget (estimate):** 10 minutes for API smoke tests with varied sample clips; 20 minutes for 2–3 consenting signer usability samples; 25 minutes for UI integration/error cases; 20 minutes for final demo rehearsals; 15 minutes contingency; 10 minutes held back. Use 10–60 second clips, cache each successful response, and do not reprocess identical video. This is a plan, not a quota accounting guarantee.

### Privacy, ethics, validation, impact, sustainability

Safeguards: informed opt-in; no actual confidential employer data in hackathon demo; never train on user content; disclose what API vendor receives under its terms; server-side secrets; automatic raw video deletion after processing unless signer explicitly saves; downloadable/delete controls; transcript edits attributed to signer; no inference of sentiment, competence, health, or performance; no automatic HR decisions; no replacement of interpreters for high-stakes meetings; visible correction and uncertainty path. API-specific retention and data-processing terms remain to be verified at access activation.

Validation: recruit 5–8 Deaf ASL users as paid advisors if feasible; compensate; show the workflow in ASL and English; ask participants to complete a real low-risk team update task; measure comfort/control, effort, meaning corrections, and whether they would use it again. Include varied signer fluency, regional ASL, lighting, camera placement, and device conditions. Do not treat the small sample as accuracy validation. Provide a stop/deletion option and obtain consent from everyone captured.

Impact metrics: time from recording to approved share; fraction of draft phrases edited; action-item precision after signer approval; time for coworker to find a past decision; signer-rated agency/control; repeat use over 2 weeks; access failures by device/network. Do not use raw translation scores as the sole impact outcome.

Potential model: team SaaS subscription or workplace license, with a transparent free individual tier and community/nonprofit support; enterprise deployment may pay for retention controls and integrations. Validate willingness-to-pay and actual procurement/security needs before asserting market size. Long-term sustainability needs Deaf-led governance, compensation for language work, and clear user data ownership.

Expansion: the workflow can be adapted to other sign languages only with a model documented and validated for that language, Deaf community partnership, dialect coverage, legal/data review, and language-specific testing. Current IRIS 5 claims verified here are ASL only; the prototype must say “ASL” plainly.

### Three-minute demo storyboard

| Time | Show | Message |
|---|---|---|
| 0:00–0:20 | Mixed team status channel; Deaf teammate has to send an update and a colleague later needs the decision. | “A signed update should be useful now and findable later.” |
| 0:20–0:45 | User records a short consenting ASL clip. | User initiates and controls capture. |
| 0:45–1:15 | IRIS result appears as clearly labeled draft beside source video/timestamps. | API integration is visible and verifiable. |
| 1:15–1:45 | Signer corrects a phrase, removes a guessed due date, approves. | Human agency and no silent invention. |
| 1:45–2:20 | Search a prior decision, jump to the source moment, open the signer-confirmed next step. | The workflow creates durable team memory beyond captions. |
| 2:20–2:45 | Show deletion/privacy setting and a failed/uncertain result path. | Trust and practical limits. |
| 2:45–3:00 | State measured pilot question and close with tagline. | Honest ambition; no universal translator claim. |

### Submission-ready description

**ASL Async Loop — Team Memory helps Deaf ASL-speaking teammates share workplace updates on their own terms and helps the team find them later. Record a short signed update, review and edit IRIS 5’s English draft, confirm any decisions or next steps, then publish a searchable team note linked to the original signed video. A teammate can acknowledge it or request clarification. Machine output never posts without signer approval. The prototype focuses on low-stakes asynchronous team communication; it does not replace qualified interpreters or support medical, legal, emergency, financial, or law-enforcement decisions.**

## 8. Judge simulation and revision

| Judge lens | Strongest objection | Response / change incorporated |
|---|---|---|
| Social impact | “Workplace updates are not as urgent as healthcare access.” | True. Healthcare/emergency is severe but unsafe and explicitly outside terms. The selected scope is repeatable and prototype-safe, not claimed to solve the highest-stakes barrier. Measure user agency and retrieval, not societal-scale outcomes. |
| Technical quality | “This is a thin wrapper around one API call.” | Added review/edit/approval, source timestamps, confirmed action extraction, search, deletion, error states, and technical verification. The value is in a usable trust workflow; demonstrate API request/result clearly. |
| Innovation | “Captioning signed videos already exists.” | Differentiation is persistent team knowledge and signer-approved action workflow, not caption generation. Make that distinction visible in demo and compare honestly with SignCaption. |
| Accessibility and inclusion | “The system turns ASL into English for hearing coworkers and may privilege English.” | ASL remains the source; signer controls whether, how, and what is shared. Keep video primary and English derivative, support ASL-first instructions, avoid measuring productivity/personnel performance, and include Deaf-led design review. |
| Presentation/adoption | “No real team integrations or validated willingness to pay.” | State prototype limit; demo standalone, quantify completion/time with pilot, interview workplace Deaf users before product claims. Do not fake integrations or market traction. |

Attempted rejection: if the API response omits reliable phrase timestamps, output is inconsistent across signers, or users do not want English summaries at all, the central workflow weakens. Mitigation is a strict clip review UI, optional no-share draft mode, direct source playback, keeping the MVP upload-based, and switching to a different concept only if actual user feedback contradicts the need. The project should not claim semantic certainty from BLEU/BLEURT scores.

## 9. Proof-driven story for the judges

### Story spine: from extra work to shared memory

Tell one narrow, believable story through one fictional but clearly labeled demo team. Avoid presenting the character as a real interview participant. The audience sees the same work update create two possible outcomes: in the current workflow it gets typed, paraphrased by another person, or lost in a stream of messages; with Async Loop, the Deaf signer records in ASL, approves the English draft, and leaves a searchable source-linked memory. Do not claim every workplace behaves this way. State that research documents workplace communication and accessibility burdens, and that this prototype tests one concrete workflow.

**Opening problem:** “A Deaf ASL-speaking teammate has a project decision to share. The team needs to understand it now, and find it next week. Today the signer may have to do extra work to convert that update into a format coworkers can search.”

**Product promise:** “Async Loop lets the signer contribute in ASL, keeps the signed video as the source, and makes an English note available only after signer approval.”

**Proof moment:** Show IRIS actually process the signed clip; show a draft error or ambiguity being corrected by the signer; then search the approved memory and jump back to the source. This proves a working API-backed workflow and demonstrates user control. It does not prove general translation accuracy or long-term adoption.

**Impact proof:** Before recording, time a simple baseline task with a volunteer: create a comparable typed update and make it retrievable. Then complete the ASL Async Loop task and compare completion time, correction effort, and retrieval time. Present the number of participants and trials honestly (e.g., “one demo run,” not a user study). If Deaf ASL users participate, report their feedback with consent and context; do not generalize from a tiny sample. A short hackathon demo can prove feasibility and illustrate potential benefit, while a multi-user pilot is required to substantiate real-world impact.

### Exact three-minute narration and on-screen actions

| Time | Narration | Screen action / evidence |
|---|---|---|
| 0:00–0:18 | “Meet Maya, a fictional Deaf ASL-speaking project teammate. She has an update the team needs today—and a decision they will need to find next week.” | Show a simple team workspace with no update yet. Label Maya as a demo persona, not a research participant. |
| 0:18–0:38 | “When the workflow expects written English, the extra step can be turning a signed update into something the whole team can retrieve. Async Loop starts with Maya’s language.” | Start a 25–40 second ASL clip, with clear consent/demo labeling. Keep signer face and hands visible. |
| 0:38–1:02 | “IRIS 5 processes the clip and returns an English draft. This is a draft, not an authoritative transcript.” | Show actual API request status/model and result in the product UI; never show API key. Display text beside source clip. |
| 1:02–1:28 | “Maya checks the meaning. She changes this phrase, removes a date the system could not verify, and chooses what the team can see.” | Make an actual edit, remove an ungrounded due date, show approval/audience control. This is the core trust proof. |
| 1:28–1:52 | “Only after Maya approves it does the update become a team memory. The decision and next step stay editable and linked to her signed source.” | Approve; show decision card, next-step card with explicit confirmation, source-video link/timestamp if supported. |
| 1:52–2:18 | “A week later, a teammate searches the project topic, opens the approved note, and jumps back to the signed moment. This is more than a one-time caption.” | Search an already seeded prior update, open result, play source segment. Show retrieval time measured during rehearsal. |
| 2:18–2:38 | “We measured [N] demo task(s): [X] to publish after review and [Y] to retrieve the decision. That is prototype evidence, not a claim about every Deaf worker.” | Show real stopwatch measurements and exact sample size. If no real user test, say “in our scripted demo run.” |
| 2:38–2:52 | “The product is designed around signer approval, source traceability, and deletion. It is for low-stakes asynchronous team updates—not a replacement for interpreters.” | Show delete/privacy control and short limitation label. |
| 2:52–3:00 | “Sign it once. Share it clearly. Find it when it matters. Async Loop turns an ASL update into team memory—with the signer in control.” | End card with project name, one-line pitch, and accessible captions. |

Use a real IRIS response in the final cut. If API reliability or timestamps fail, remove the timestamp claim and show the source video alongside the approved note. Never stage a fabricated API result as live. Record with burned-in captions, high contrast, readable text, uncluttered background, and no music that competes with signing or narration.

### Explicit mapping to judging criteria

| Official criterion | What the judges need to see | Evidence to present | Claim boundary |
|---|---|---|---|
| Deaf-community impact — 30% | A specific Deaf ASL user's real task and meaningful control over the result | Cite workplace communication evidence; show ASL-first recording, signer correction, approval, retrieval; include Deaf-user feedback only if actually obtained | Do not claim millions served, reduced job inequity, or validated demand from a prototype. |
| Technical implementation — 25% | A working product with sound API integration | Show actual upload/request, selected model, successful result, error/loading path, server-side key handling, and verification route | Do not substitute a static screenshot or canned text for the API call; disclose seeded demo records. |
| Innovation and creativity — 20% | A novel/useful workflow beyond a raw translator | Demonstrate approved team memory: source-linked decision, confirmed action, and retrieval | Explain that captions exist already; innovation is the controlled downstream workflow, not claiming new translation science. |
| Accessibility and UX — 15% | Usable by the intended signer, with accessible output | Show framing guidance, signer-first review, keyboard/mobile usability, captions, contrast, visible status and delete controls | Do not assert accessibility compliance without testing; report tested devices/users accurately. |
| Demonstration and presentation — 10% | Clear problem, working result, proof and concise story | Use the three-minute sequence above, real response, readable UI, precise metric and concise close | Avoid unrelated features, jargon, unsupported promises, or a long setup explanation. |

### Rehearsal scorecard and go/no-go gates

Before recording, require each item to pass: **(1)** API request works from a clean session; **(2)** output is clearly labeled draft; **(3)** signer can correct before sharing; **(4)** no action/date is published without confirmation; **(5)** search finds the seeded update and opens the source; **(6)** deletion works; **(7)** no secrets or private participant data appear; **(8)** the video is ≤180 seconds and understandable with sound off; **(9)** demo link and prototype access work without contacting the builder; **(10)** the final submission explains exactly where IRIS is used. Cut features until all ten hold.

The honest winning argument is: **“We built a working ASL-to-team-memory workflow, made the signer the editor and publisher, and measured the specific task our prototype performs. Research supports the underlying workplace-access problem; Deaf-user testing is the next validation gate.”** That argument is stronger than asserting that the idea is already proven to help everyone or certain to win.

## 10. Development roadmap (Dec 14–31, 2026)

| Date | Work and gate |
|---|---|
| Dec 14–15 | Confirm rules/terms; finalize storyboard and mock UX; recruit volunteer advisors; use synthetic/mock data only until API opens. |
| Dec 16 | Activate API at 8 AM ET; inspect API terms/schema; one controlled smoke test; record model choice, response shape, usage. |
| Dec 17–19 | Build upload → server proxy → result polling → review/edit flow. Validate consent, deletion, failures. |
| Dec 20–22 | Add action confirmation, source links, search; conduct first Deaf-user feedback session if available. |
| Dec 23–25 | Fix critical UX issues; avoid adding feature breadth; test with fresh clips across conditions. |
| Dec 26–27 | Measure pilot tasks; revise claims; cut unreliable features. |
| Dec 28 | Feature freeze; security/privacy check and API minute check. |
| Dec 29 | Record accessible demo, captions, and ASL/English narration as appropriate; prepare technical verification. |
| Dec 30 | Independent judge-style walkthrough; verify public demo access through Jan 5; final form copy review. |
| Dec 31 | Submit with time buffer before 11:59 PM ET. Entry cannot be edited after submission. |

## 11. Source register and evidence quality

Publication dates below are as represented by the source or its page metadata when surfaced; “accessed” means checked on 14 Dec 2026. Evidence quality: **A** official primary specification/statistics; **B** peer-reviewed or government/sector evidence; **C** qualitative/small sample/advocacy/preprint; **P** vendor product claim.

| Source | Date / quality | Use |
|---|---|---|
| [Sign-Speak Hackathon](https://www.sign-speak.com/hackathon) | Current 2026 / A | Rules summary, judging weights, timeline, requirements. |
| [Official Rules](https://www.sign-speak.com/hackathon/rules) | Current 2026 / A (page linked; body not text-rendered in this review) | Full eligibility/legal conditions; review directly before entering. |
| [Introducing IRIS 5](https://www.sign-speak.com/introducing-iris) | Nov 2026 / P | Model tiers, ASL claim, vendor benchmarks and latency. |
| [REST ASL Recognition docs](https://app.theneo.io/sign-speak/sign-speak-api/api-specifications/restful-asl-recognition) | Current Nov 2026 docs / A | Request pattern, model IDs, errors and performance claims. |
| [API welcome/pricing/quota docs](https://app.theneo.io/sign-speak/sign-speak-api/welcome) | Current 2026 / A | API modes, per-second billing, quota/key safety. |
| [WebRTC overview](https://app.theneo.io/sign-speak/sign-speak-webrtc) | Nov 2026 / A | Realtime rooms and limited-beta status. |
| [Sign-Speak privacy](https://www.sign-speak.com/legal/privacy) and [customer terms](https://www.sign-speak.com/legal/customer) | Current page / A | Privacy boundaries and prohibited-use clauses. |
| [WHO Deafness and hearing loss](https://www.who.int/news-room/fact-sheets/detail/deafness-and-hearing-loss) | 2025 update / A | Global hearing-loss prevalence, not signer count. |
| [Emergency-room communication mixed-methods study](https://pmc.ncbi.nlm.nih.gov/articles/PMC11921078/) | 2025 / B | ER communication barrier findings. |
| [Access to Healthcare Services scoping review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12833614/) | 2026 / B | Synthesis of access and interpreter challenges. |
| [DESIGNS Benchmark report](https://pure.hw.ac.uk/ws/portalfiles/portal/140968777/DESIGNS_Benchmark_Research_Report_FINAL.pdf) | 2026 / B-C | Multi-country workplace interpreter availability and barriers. |
| [Deaf Multimedia Authoring Tax](https://arxiv.org/abs/2505.01030) | 2025 preprint / C | Multimedia authoring burden; not peer-reviewed claim in this report. |
| [European Accessibility Act implementation report](https://eud.eu/wp-content/uploads/2025/10/D2.4-Report-on-the-implementation-of-the-European-Accessibility-Act-1.pdf) | 2025 / C | Banking access barriers across countries. |
| [UK Lending Standards Board d/Deaf banking report](https://www.lendingstandardsboard.org.uk/resources/access-for-d-deaf-customers-in-banking-credit/) | 2023 report, current page / C | Banking user experiences and dependence on others. |
| [ACM CHI customer-service authentication study](https://www.youtube.com/watch?v=4f5rQe7BAi0) | 2023 / C | Qualitative study of 18 DHH participants. |
| [Disaster vulnerabilities rapid evidence review](https://pmc.ncbi.nlm.nih.gov/articles/PMC12067366/) | 2025 / B-C | Alerts, communication gaps, Vietnam qualitative evidence. |
| [OECD-country emergency experiences scoping study](https://link.springer.com/article/10.1007/s13753-025-00671-0) | 2025 / B | Emergency communication barriers and impacts. |
| [WFD education resource](https://wfdeaf.org/resources/early-intervention-and-inclusive-education/) | Current / C (advocacy organization) | Language access for Deaf children and 95% estimate. |
| [ISLRTC FAQ](https://islrtc.nic.in/faq/) and [India Parliament answer](https://sansad.in/getFile/annex/266/AU1090_evZJc7.pdf) | Current / A | ISL interpreter training and official institute counts. |
| [Signapse](https://www.signapse.ai/) | Current 2026 / P | BSL/ASL/DGS products and positioning. |
| [Hand Talk app](https://www.handtalk.me/en/app/) | Current / P | Text/audio-to-sign app features. |
| [Ava](https://www.ava.me/) | Current / P | Captions/transcripts competitor. |
| [Sorenson VRS](https://sorenson.com/vrs/) and [VRI](https://sorenson.com/enterprise/video-remote-interpreting-vri/) | Current / P | Human interpreter service capabilities. |
| [KUDO Marketplace FAQ](https://support.kudoway.com/hc/en-us/articles/12021025289623-KUDO-Interpreter-Marketplace-FAQ) and [widget](https://support.kudoway.com/hc/en-us/articles/10417797514391-How-to-use-the-KUDO-Language-Access-Widget-as-a-participant) | Current / P | Distinction between marketplace and event widget sign-language availability. |

### Evidence labels

- **Verified:** directly stated in official materials or source text reviewed above.
- **Estimate:** internal score, time/minute budget, or proposed adoption model.
- **Hypothesis:** user demand and product workflow assumptions that require Deaf-user validation.
- **Recommendation:** product and safety decisions made from this evidence.

No user interviews, API calls, performance replications, or willingness-to-pay tests are represented as having occurred.

---

# Master-prompt research supplement (checked 15 December 2026)

This supplement expands the earlier blank-slate report in response to the request for a wider idea set, comparable hackathon examples, and an independent challenge to the healthcare candidate. It does not turn any estimate into verified demand, and it does not claim a guaranteed win or 100/100 score.

## A. Method and evidence standard

Reviewed Sign-Speak’s official hackathon overview/rules summary, current API and IRIS 5 materials, customer/privacy terms, peer-reviewed health/workplace studies, Deaf advocacy and government sources, direct product pages, accessible hackathon winner reports, and first-person Reddit discussions. Search was targeted at documented barriers, present product capabilities, and judging-relevant prior work. Product marketing was treated as a vendor claim. Reddit posts were treated as individual accounts, not representative prevalence evidence. “Similar hackathon winner” examples below are verifiable public reports; where a winner is named without a public description, no project attributes are inferred.

## B. Comparable winning projects and reusable patterns

| Competition / project | What the primary or credible source verifies | Pattern to learn from | Limit |
|---|---|---|---|
| University of Edinburgh AccessAIthon 2026: Heard; ASL–BSL Translator and others | Event organizers report five winning projects, including Heard (live transcription, speaker identification, AI actions) and an exploratory ASL–BSL translator; judges valued lived-experience involvement, user-centered design, and attention to AI limitations. [University report](https://blogs.ed.ac.uk/teaching-matters/accessaithon-learning-accessibility-by-building-ai-for-inclusion/) | Pair an accessibility need with a complete, understandable workflow; involve disabled participants early; acknowledge prototype limitations. | The report is retrospective organizer reporting, not an independent evaluation of durable adoption. |
| AI Accessibility Hackathon 2026: Audire, Silent Specs track | Judges selected a Deaf/HoH conversation aid that addressed speaker identity, addressee, tone/context, and response; public writeup says team dropped its first idea, built a browser prototype, and planned Deaf-user testing after the event. [Organizer/partner report](https://openapi.com/blog/audire-wins-the-silent-specs-track-at-the-ai-accessibility-hackathon) | Start from information people miss beyond raw transcription; ruthless scope cuts; visible interaction in the demo. | It won a track award, not the IRIS hackathon; tone inference itself can be unreliable and should not be copied as a claim. |
| AI Hackathon for People With Disabilities 2026: Deaf Link | Official winners page verifies Deaf Link won first place in the companies/organizations category. [Official winners page](https://hackathon.kscdr.org/en/winners/) | A Deaf-led or community-anchored accessibility entry can be competitive; verify and cite community participation. | The publicly accessible winners page only names the project, so its features, technical architecture, and causal winning factors are unknown. |
| ASRU/IEEE international hackathon 2025: Aurion CHW Compassion Kit | University of Hawaiʻi reports a Best Novelty and Impact Award for a community-health-worker co-pilot combining speech cues, context suggestions, and administrative support. [University report](https://www.hawaii.edu/news/2025/12/19/asru-hackathon/) | Judges may value one workflow that combines a real human task and measurable administrative benefit. | Different domain and risk profile; do not infer clinical effectiveness or borrow distress inference. |
| Ghana DI-Hack: EchoSign | A technology-news report says SMARTi/EchoSign won top prize with real-time sign translation. [TechCabal](https://techcabal.com/2026/01/16/di-hack-techs-hackathon-ghana/) | A sign-language demo is compelling when localized and tied to an access barrier. | The concept category is already common; a generic translator is not differentiated for this competition. |

**Cross-case pattern, with modest confidence:** winning accessibility prototypes show a concrete user task, work end-to-end, and make the affected person visible in the design. The strongest reference here, Audire, began by asking what captions miss beyond words and cut its initial idea. For IRIS, demonstrate the full loop of translation, signer correction, audience response, and retrieval—avoid adding speculative emotion, clinical risk prediction, or a multi-sector platform.

## C. Five additional distinct ideas: total idea inventory = 30

Scores use the official weighted rubric as the fixed 100-point framework: Impact /30, implementation /25, innovation /20, accessibility/UX /15, demo /10. These are comparative estimates, not judge scores. Evidence tags refer to rows in the problem map above: H healthcare, W workplace, B banking, E emergency, D education, M multimedia. “A” is API relevance (strong/medium/weak); difficulty refers to a solo short-hackathon build.

| # | Idea / pitch | Problem & user / evidence | IRIS role and core journey | Innovation / alternative gap | MVP, API minutes, difficulty, scale/adoption, main risk | Score |
|---:|---|---|---|---|---|---:|
| 26 | **SignBack** — make sure a signed message was understood, then close the loop. | Deaf ASL worker sends update but cannot see if the receiver understood or needs clarification. W; qualitative workplace reports describe access friction, while frequency remains uncertain. | IRIS drafts English; signer approves; receiver confirms “understood” or asks a question; signer replies; record is searchable. | Adds explicit recipient acknowledgment and repair to transcription; common chat/caption tools do not center a signer-controlled confirmation loop. | Single-thread prototype; 8–15 min; medium; team SaaS; risk: response indicator could be mistaken for proof of comprehension. | 86 |
| 27 | **ASL Public Video Finder** — search a curated ASL video library by meaning and jump to the source. | Deaf learners/viewers cannot easily locate a topic in signed video archives. M,D; ACM social-app study documents signed-video production/consumption barriers, not demand for this exact search tool. | Index IRIS text results; user enters a topic; return transcript matches and source clips. | Collection-level semantic retrieval, beyond one-video caption export. | 3–5 licensed/public clips; 10–20 min; medium; education/media libraries; copyright and index quality. | 82 |
| 28 | **Access Request Composer** — send a signer-approved request for an interpreter or preferred contact method. | Deaf ASL user faces phone-only appointment/support logistics. H/B, but keep content strictly administrative. | Sign short request → IRIS draft → user approves → copy/export message. | Removes language friction for an access request; not medical communication. | Local/export-only request form; 5–10 min; low-medium; clinics/venues/public services; vendor terms and sensitive context must be checked. | 74 |
| 29 | **ASL Service Issue Receipt** — turn a signed low-stakes service complaint into a traceable, user-approved ticket. | Deaf customer explains a routine non-financial service issue, then loses track of what was reported. B/customer service. | IRIS drafts ticket; user edits; receives timestamped reference and status. | User retains an auditable copy rather than relying on phone-only complaint process. | Mock retail/nonfinancial ticket system; 6–12 min; medium; org support; cannot be used for police/legal/financial eligibility, and complaint handling needs privacy. | 71 |
| 30 | **Signed Research Consent Checkback** — let participants record their understanding/questions in ASL before confirming a non-clinical research consent form. | Deaf research participant needs accessible comprehension checks and a way to surface questions. H/education research ethics. | IRIS drafts participant’s question; human research staff respond; participant confirms/asks follow-up. | Participant-centered loop and auditable unanswered questions. | Mock low-risk research study only; 8–15 min; high; research orgs; consent automation is ethically sensitive and IRB-dependent. | 65 |

### Updated top ten view

| Rank | Idea | Rubric estimate | Evidence | 100-minute/solo fit | Why it is not an automatic winner |
|---:|---|---:|---|---|---|
| 1 | ASL Async Loop — Team Memory | 89 | W + M, medium strength | Strong; short uploads and review | Exact workflow demand unvalidated; B2B competition and caption adjacency. |
| 2 | SignBack | 86 | W, medium-low for this exact need | Strong; one conversational loop | “Understood” cannot prove comprehension; needs careful UX wording and user testing. |
| 3 | SignShelf | 84 | M, medium | Strong | SignCaption adjacency; needs multi-item search to be more than a wrapper. |
| 4 | Meeting Memory | 83 | W, medium | Moderate; realtime introduces failure modes | Consent, identity, live turn-taking, and latency are brittle. |
| 5 | Signed Video Search / Public Video Finder | 82/81 | M, medium | Good if using a small legal corpus | Search relevance and rights; audience demand needs validation. |
| 6 | ASL Creator Toolkit | 80 | M, medium | Strong | Existing product overlap and need for a specific differentiated job. |
| 7 | Community Knowledge Inbox | 78 | W/M, medium | Moderate | Moderation, governance, and empty-network risk. |
| 8 | ASL Course Notes | 77 | D/M, medium | Moderate | Notes may transform meanings; educator validation and institutional sales. |
| 9 | Deaf-led Knowledge Base Builder | 77 | M/W, medium | Moderate | Article generation may infer unsupported content; only signer-approved pieces. |
| 10 | SignLearn / Signed Feedback Portal | 75 each (estimate) | D or customer-service evidence, medium-low | Moderate | Two different markets; partner/user validation required. |

The previous table’s rounded totals remain internal estimates. No scoring model can forecast the jury, and the judge weights reward implementation and demonstration as much as concept novelty.

## D. CareLoop challenged independently

### What the need evidence says

The healthcare access need is real and serious. A scoping review finds recurring barriers including reliance on written notes, lack of fluent signing clinicians, and desire for qualified interpreters. In a qualitative ED study of 11 Deaf ASL users, participants described requesting access as stressful/time-consuming and written/oral workarounds as insufficient. [Scoping review](https://pmc.ncbi.nlm.nih.gov/articles/PMC11864532/), [ED study](https://pubmed.ncbi.nlm.nih.gov/34823402/). A randomized clinical trial in a Colombian public hospital studied video remote sign-language interpretation among Colombian Sign Language users, illustrating that human interpreting is an active access pathway—not evidence that automatic translation is validated. [JAMA Network Open trial](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2844640).

### Existing competition and differentiation

**Unmute** currently markets two-way ASL healthcare communication: patient ASL to text/speech and clinician speech/text to visual sign output, for routine interactions, with a hospital team plan. Its page indicates waitlist/early access rather than independently verified deployment. [Unmute product page](https://liveunmute.com/). This means CareLoop cannot credibly claim uniqueness for “ASL in, clinician text out,” two-way bedside translation, or a hospital-facing dashboard without deeper competitor research.

Potential CareLoop differentiation is the *closed loop*: patient-owned correction, explicit unanswered-concern tracking, and portable communication preferences. However, those additions do not solve clinical translation safety, and portable preferences can be implemented without interpreting health content.

### CareLoop scorecard (estimate)

| Rubric dimension | Score | Why |
|---|---:|---|
| Deaf-community impact /30 | 29 | High severity and strong evidence of communication access barriers. |
| Technical implementation /25 | 11 | IRIS appears ASL→English only; the full two-way journey, reliable clinical documentation, data controls, and testing exceed solo hackathon scope. |
| Innovation /20 | 10 | Unmute overlaps on routine two-way ASL healthcare communication; closed-loop correction is a differentiator hypothesis, not proven novelty. |
| Accessibility/UX /15 | 9 | High stakes require Deaf patient, clinician, and interpreter co-design; no user research has been done. |
| Demonstration /10 | 7 | Visually compelling but unsafe if demo normalizes substituting for interpreters or implies clinical reliability. |
| **Total** | **66/100** | High impact is offset by technical, competitive, and safety risks. |

### CareLoop failure modes, simplification, and decision

- Medical content error could alter symptoms, medication, consent, or treatment. API terms reviewed for this report prohibit use for health diagnostics and medical emergencies; API-specific terms must also be reviewed at activation. Do not build an emergency or clinical decision workflow.
- A doctor-facing “translation dashboard” can make the hearing clinician, not the Deaf patient, the primary customer and user. Preserve patient control and language preference.
- A “confidence” display can falsely reassure unless the API exposes a calibrated score and the interface has been clinically validated.
- Medical data creates privacy, security, retention, and procurement obligations a solo student prototype cannot substantiate.
- Unmute overlaps with the central translation concept.

**If healthcare remains the chosen domain:** reduce the scope to a non-clinical access-preference card and appointment logistics, with no symptoms, diagnosis, treatment explanation, consent confirmation, or emergency use. Use only after Sign-Speak confirms the proposed use is allowed. This has a safer prototype profile but lower impact than solving clinical communication. A stronger long-term CareLoop would be human-interpreter-supported, not interpreter-replacing: patient-authored preferences, question list, interpreter booking/status, and a patient-controlled “addressed / still need help” checklist after the appointment, with no AI-generated medical advice.

**Decision:** CareLoop should not displace the current champion for this particular hackathon absent provider permission, a Deaf healthcare partner, clinician/interpreter collaboration, and a narrow validated scope. The healthcare problem is more urgent; the API-enabled product fit is weaker and a close competitor is already present.

## E. Fusion decision and strongest final concept

The strongest coherent fusion is **SignBack Team Memory**: combine ASL Async Loop’s short signed update, SignBack’s explicit clarification/acknowledgment loop, and Find This Moment’s source-linked retrieval. These reinforce one problem: Deaf signers’ contributions should be understood, confirmed, and recoverable in everyday collaboration. Do not add healthcare, emergency alerting, broad AI-agent features, or automatic HR task assignment.

**Final champion recommendation:** **SignBack Team Memory** (product name must be checked for trademark/domain availability before public launch). **Tagline:** “Sign it. Confirm it. Find it.” **Pitch:** “SignBack turns a short ASL workplace update into a signer-approved, searchable team memory, then lets the receiver acknowledge it or ask for clarification—with the original signed video always available.”

**High-value, small IRIS-specific addition:** API docs describe sentence-level caption regions with start/stop timecodes, predictions, and a log-confidence value (docs say `EXP(confidence)` maps it to a 0–1 value). Use available regions to mark “please review this phrase” in the signer’s private review screen, then let the signer decide what to correct. Do not label the number a probability of correctness or show “95% accurate” without calibration evidence. If the feature is inconsistent in actual API responses, fall back to manual phrase flagging and source playback.

This sharpens Async Loop’s differentiator: it closes the loop rather than assuming a translation equals understanding. Keep an explicit recipient response as an optional post-approval feature, not a comprehension guarantee. IRIS 5 remains indispensable for converting signed content into the searchable English draft; source video, signer correction, and receiver response make the surrounding workflow useful and safe.

| Priority | Features |
|---|---|
| Must have | ASL clip upload/record; IRIS request/result; visible draft label; signer edit/approve; publish only after approval; source clip; search one team feed; clear deletion; API error handling. |
| High-value | API caption regions/timecodes; private review cue based on low relative log-confidence, clearly not a correctness probability; confirmed decision/next-step card; recipient can acknowledge or ask for clarification; measured retrieval task. |
| Optional | Workspace/channel labels, a user-entered project hint (the API documents a light contextual hint), project filters, export/share link, manual “review needed” mark. |
| Out of scope | Healthcare/ER, emergency, banking eligibility, law enforcement, legal or HR evaluation; universal sign language; auto-publish; confidence percentages presented as correctness probabilities; live whole-meeting capture; automatic action assignment; generated summaries not approved by signer. |

## F. Solo-student execution additions

### Minimal architecture

Browser React/Next.js + camera/upload interface → small Node or FastAPI server (private key only) → documented Sign-Speak recognition route → result polling/error status → review editor → local lightweight database for approved metadata and text → full-text search → source clip playback. Prefer temporary storage and delete raw video after processing unless user explicitly saves. Confirm CORS, limits, input encoding, result schema, timestamps, and API terms from live docs at activation. Do not invent endpoints based on illustrative examples.

### Build order and time/minute budget

1. **API smoke test first** after activation: one short authorized ASL clip; record request, output schema, latency, usage, and errors.
2. **Thin vertical slice:** upload → IRIS → show draft → edit → approve → searchable result.
3. **Only then:** source playback, confirmed action, receiver clarification loop.
4. **Deaf-user review:** test comprehension, camera framing, approval flow, correction effort, deletion; record limitations.
5. **Hardening and demo:** clean-session run, quota-safe caching, link access, screen reader/keyboard/high contrast, captions.

100 minutes (estimated input duration): 8 smoke tests; 18 controlled API/schema/error tests; 20 consenting signer UX trials; 18 integration retests; 16 demo rehearsals; 10 contingency; 10 reserve. Cache results; use short clips; never upload other people without consent. This budget is an estimate and must be reconciled against the actual portal usage meter.

### Submission checks

- Full rules accepted; eligibility verified; one entry; names/team fields correct.
- Working prototype uses Sign-Speak API and remains freely judge-accessible through Jan 5.
- Public/unlisted demo ≤3 minutes, accessible captions, licensed assets only.
- Technical verification method ready; API integration explanation ≤1,000 characters; no keys in client/repo/video.
- Test fresh session, mobile/browser permission path, quota/error path, deletion, and seeded demo path.
- State sample size, measured tasks, ASL-only scope, and limitations honestly.
- Submit with buffer: entry is final and cannot be edited.

### Champion-level argument (honest version)

“The barrier is not only turning signs into words. It is whether a Deaf person’s contribution is heard on their terms, acknowledged, and findable later. SignBack uses IRIS 5 for an ASL draft, gives the signer control before sharing, links the team note to its signed source, and lets recipients ask for clarification. Our prototype measures how quickly a signer can publish an approved update and how quickly a teammate can retrieve it. We are testing this with Deaf ASL users; we are not claiming universal translation or interpreter replacement.”

That is the strongest claim the evidence and a solo prototype can support. It improves the chance of a credible entry, but no research prompt, scorecard, or product idea can ensure first place or 100/100.

## G. Inspiration from comparable accessibility winners and SignBack USP

This review focuses on projects with public winner descriptions. Public reporting can establish what the products did and that they won; it rarely proves why judges selected them. The patterns below are hypotheses to learn from, not guaranteed winning formulas.

| Winner | Verified product/use | Transferable pattern for SignBack | Avoid copying / limitation |
|---|---|---|---|
| **Audire**, 2026 AI Accessibility Hackathon “Silent Specs” track | Browser-based companion for Deaf/HoH group conversations: who spoke, when a remark was directed to the user, optional replies, and signing. The report says the team pivoted away from its initial idea and cut scope; post-event Deaf-user testing was still planned. [Winner write-up](https://openapi.com/blog/audire-wins-the-silent-specs-track-at-the-ai-accessibility-hackathon) | Ask what the user misses beyond raw captions. SignBack can close the missing loop after a signer publishes: receiver can acknowledge or ask a specific clarification; signer can answer and resolve it. | Do not add emotion/tone inference. The report notes limitations and planned testing; a win does not establish reliable comprehension detection. |
| **Heard**, 2026 Edinburgh AccessAIthon | One of five winning teams; provided live transcription, speaker identification, and AI-assisted actions for Deaf/HoH users. [Organizer report](https://blogs.ed.ac.uk/teaching-matters/accessaithon-learning-accessibility-by-building-ai-for-inclusion/) | Tie text to a concrete next step. SignBack can offer a next-step card, but the signer must confirm it before publication. | Avoid duplicating a general meeting transcription app or automatic task assignment. |
| **Kindred**, 2026 Aotearoa AI Hackathon, third place | Helps Deaf users with bills, tenancy notices, and benefit letters by showing the original document with NZSL output and plain-language captions. [Otago Polytechnic report](https://kapehu.op.ac.nz/about-us/news-and-events/item/15459) | Keep source and accessible interpretation side by side. In SignBack, preserve the original signed video beside the edited English draft and link the note to the source moment. | This used NZSL and a document comprehension workflow; its language/model and use case do not transfer directly to ASL workplace messaging. |
| **Signapse**, UK Department for Transport First of a Kind 2023 award winner | Specific rail use case: on-demand BSL station/train information, accessed through mobile dashboards/QR codes. [Innovate UK](https://iuk-business-connect.org.uk/news/first-of-a-kind-2023-winners-announced/), [UK DfT case study](https://assets.publishing.service.gov.uk/media/68c3de7b3519dec072c87640/dft-science-innovation-technology-plan.pdf#page=16) | Choose a precise user, moment, and retrieval path. SignBack should target short team updates, not “accessibility for every workplace interaction.” | Signapse is a mature, institution-backed product in BSL; this is not a direct technical comparison. |
| **SignLingo**, Global AI Hackathon 2024 youth team winner | Public impact report describes an ASL gesture and spoken-language two-way translation app. [Hackathon impact report](https://static1.squarespace.com/static/63125c822016031acb8ce16a/t/684720a60e070166d98529a1/1749491887225/Global-AI-Hackathon-2024-Impact-Report-Final.pdf#page=4) | A visible end-to-end demo of the target interaction can be compelling. | Basic sign translation is a crowded hackathon concept; SignBack needs a downstream workflow and user control to distinguish it. |
| **Deaf Link**, 2026 AI Hackathon for People With Disabilities | Official winners page verifies first place in its company/organization category. [Official page](https://hackathon.kscdr.org/en/winners/) | Treat Deaf-led/community participation as something to investigate and document. | The public winner page names Deaf Link but gives no feature or judging detail; do not make claims about how it won. |

### What these projects suggest for SignBack

1. **Target the information gap after translation.** Audire looked beyond words to context and response; SignBack can identify whether a teammate needs clarification without claiming that a click proves comprehension.
2. **Preserve the original.** Kindred places source material beside an accessible rendering; SignBack should keep the signed video primary and the English draft editable.
3. **Connect meaning to action.** Heard adds action support; SignBack can show one proposed next step, confirmed by the signer.
4. **Keep the product anchored to one moment.** Signapse shows a focused access point; SignBack is for short, asynchronous work updates that otherwise require extra conversion or become hard to retrieve.
5. **Cut aggressively and involve users.** Audire’s team reports pivoting and planned Deaf-user tests; Edinburgh’s organizers say lived-experience engagement informed the teams and judges encouraged research/testing.

### Proposed USP: the SignBack Receipt

Every published contribution creates one concise **SignBack Receipt** containing:

- the signed source clip (and phrase timecode if present in API output);
- the signer-edited, approved English version;
- an optional confirmed decision or next step;
- recipient state: “acknowledged” or “clarification requested”;
- a visible open/answered status for the clarification, resolved by the signer.

This receipt is the product’s signature—not a new AI model. It connects IRIS’s sentence-level prediction/timecode/log-confidence output to signer review, source provenance, and a human clarification path. The API documents caption regions, timecodes, confidence, and optional context hints at [RESTful ASL Recognition](https://app.theneo.io/sign-speak/sign-speak-api/api-specifications/restful-asl-recognition). Confidence may guide review but must not be presented as calibrated probability or as proof of correctness. If a capability is missing from actual responses, retain the manual review and source clip.

**Demo beat that makes the USP memorable:** IRIS produces a phrase the signer edits; signer approves; teammate presses “clarification needed”; the signer answers; status changes to “answered”; a later search returns the approved receipt and original source moment. This one sequence shows community impact, technical integration, innovation, UX, and presentation value. Measure time to publish/retrieve and number of corrections; do not claim that acknowledgment proves comprehension.

### Feature trim for a solo hackathon build

| Priority | Build |
|---|---|
| Core | One short ASL update; actual IRIS request; signer edit/approval; source video; searchable receipt; delete. |
| Signature USP | Recipient clarification request and signer-resolved status. |
| If reliable and time permits | API sentence segments/timecodes and private log-confidence review cue; one signer-confirmed next-step card. |
| Cut | Slack/Teams integrations, full meeting capture, tone/emotion analysis, auto-assigned tasks, AI-generated article/FAQ, multi-sector support. |

The USP is stronger than “ASL-to-English workplace captions” because it tackles the missing handoff: **was the signer’s approved message received, is clarification still open, and can the team find the source later?** Demand for this exact workflow remains a hypothesis; the hackathon demo should show it working and user feedback should test whether Deaf signers want the receipt and clarification states.
