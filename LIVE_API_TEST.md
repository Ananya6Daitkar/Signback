# Live IRIS integration test · December 17, 2026

Test input: licensed 45-second ASL demonstration at `samples/asl-demo-travis-dougherty.mov` (see attribution there).

Observed through SignBack's local `POST /api/translations` flow:

1. The browser/server upload route accepted the MOV and returned a queued local job.
2. The server uploaded and prepared the file through Sign-Speak.
3. The Sign-Speak translation request returned HTTP 402: `No credits left (0.000 available, counting queued and running jobs). Buy credits in the dashboard.`
4. No translation text was produced. A full live IRIS result remains unverified until complimentary hackathon credit is active.

## Retest · December 19, 2026

The updated key successfully created an IRIS 5 Glance translation of the same licensed sample. The first end-to-end SignBack test exposed a polling bug: SignBack appended the API version twice when following the returned `Location`, so the UI showed a 404 even though Sign-Speak completed the job. We corrected polling to use the returned translation ID. A second full upload through `POST /api/translations` then finished with `status: completed`, English text, and seven timed segments in SignBack's response. The sample demonstrates integration, but it is an ASL alphabet explainer rather than the intended workplace update scenario.

The SignBack server was also updated to use the installed CA certificate bundle for verified HTTPS requests. It does not disable certificate validation.

## Hosted judge build · December 19, 2026

The Render Free deployment at https://signback-iris5.onrender.com/ was checked end to end. The health endpoint returned 200, `/api/status` reported the API configured, and `.env` was not served. A licensed MP4 transcode of the sample was uploaded through the hosted `/api/translations` endpoint. The job completed with 259 characters of IRIS text and eight timed segments. No API key was supplied by the test client; it remains in Render's private environment settings.
