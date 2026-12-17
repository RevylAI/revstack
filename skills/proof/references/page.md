# The proof page and the summary

## One proof, one frame

Use the [shared frame](revyl-artifact.md#the-frame) and [preview procedure](revyl-artifact.md#preview-and-publish). One observation and, when useful, its masked image linked to that session, not a report per skill. A setup problem isn't a product failure. For local output use the [static wrapper](revyl-artifact.md#the-local-file) as `$OUT/proof.html`. Don't add a video player; link the moment to its session.

## The supporting record

Put the following in `$OUT/handoff.md`, outside the artifact, and give it to the requester alongside the summary:

- What the change did and why each skill ran, skipped work, scope and gaps.
- Every check with its skill and step. For each finding include severity, what happened, reproduction count, whether the change caused it and supporting evidence ids.
- An evidence index by session (id, kind, step, redacted command and authenticated report), environment, build, CLI version and commit or deploy. Include other masked evidence as needed. Leave raw logs and signed links out.

Apply [redaction.md](redaction.md) to the frame and both Markdown files. A private handoff is not part of a posted summary.

## The summary

Write `$OUT/summary.md` as a short explanation in at most six lines. For example: “The tab opened in front on both attempts. Safari wasn’t checked because this build only runs in Chromium.” Link the matching finished session and the organization-only page when available. For a local file mention that the evidence is attached privately, not hosted.

Only post the reviewed summary when requested. A public session discloses the whole report and requires separate permission. Don't post private attachments or signed media.
