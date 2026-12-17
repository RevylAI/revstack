# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

Show the one moment that answers the question. Use the exact observation and its evidence, not a scorecard. The same principle applies to a private reply when the request does not allow a page.

## When

- **By default,** when the skill permits a page and every session it started has ended. Never build or publish as part of `/monitor` or production `/prove`. Skip the page for Markdown-only or read-only requests, and when /proof runs the skill: /proof builds one frame for the whole change. Local-only requests never authorize hosted writes.
- **It publishes inside the person's organization.** Every member can open the link, nobody outside it can, and there is no public link. Publishing is the only write: the page never posts anywhere, and a later run pushes a new revision of the same folder rather than a new artifact.

## The canvas

One frame, one clear sentence. Add one real image linked to its session only when the image helps. A metric can stand alone. The viewer already supplies the title, frame navigation, zoom and download controls, even for one frame. Don't design a report inside it.

- State what the reader can see, in their words: “Retry appeared instead of Save.” A mismatch doesn't by itself prove a product bug. For an inconclusive result show the uncertainty, not an implied win or failure.
- Pick the single state that changes the decision. Crop to the relevant control, message or layout, at reading size. No decorative heading, brand, status badge, recap, metric strip, gallery, cards, table, extra tab or disclosure. Don't repeat the caption as the title. Use a short subject as the artifact title.
- Make the image itself one keyboard-accessible link. A quiet “View session” inside the same anchor is enough when an image alone wouldn't look clickable. No second CTA or chat action. With no safe target, omit the anchor and cue. With no safe image, use just the observation backed by saved output; never fabricate pixels or fetch more evidence to fill space.

## The handoff

Use ordinary prose. Explain the observation, its scope and any gap that could change the conclusion. Link each distinct verified finished report by what it demonstrates. Without a safe link, keep an authorized source identifier privately, not a live viewer. No required labels, badges, tables or checklist. If the record is long, attach a reviewed `handoff.md` alongside the page, outside `artifact/`. Keep the remaining evidence there by source, with session, step, result and reason. Reference the appropriate masked file or report, not raw payloads. Preserve the differences between passes and validations, attempts and repeats, rollout and execution.

## The folder

Use the run's folder (`$OUT`, such as `.verify/<skill>/<run-id>`). Generate a new frame UUID (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`). A fresh artifact has no `artifact_id`.

```
$OUT/artifact/
  manifest.json            {"title":"Saving a draft","frames":[{"id":"<frame UUID>","title":"Save action"}]}
  frames/<frame UUID>.html    body content and one style block only
```

### Evidence comes from the CLI

Use the run's saved screenshot at the decisive step. When necessary and authorized, resolve that validation's `actions[].screenshot_reference` with `revyl agent evidence <reference> --json`, verify the session, fetch the signed `download_url` privately and discard it. A device screenshot is not an Atlas ID. Use the actual masked crop inline, not a remote image, redrawn UI or placeholder.

Review and mask the original, crop in screenshot pixels and inspect the final image. Never embed a sensitive original behind a CSS crop. Preserve the aspect ratio, use the actual width and height and keep the frame under 1 MiB.

```bash
ffmpeg -loglevel error -y -i "$OUT/check.masked.png" \
  -vf "crop=$W:$H:$X:$Y,scale='min(960,iw)':-1" -q:v 3 "$OUT/check.jpg"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT/check.jpg"
printf 'data:image/jpeg;base64,'; base64 < "$OUT/check.jpg" | tr -d '\n'
```

Use only the matching authenticated `report_url` from the saved report. Verify its HTTPS origin against the target Revyl app, its report path and its sole `sessionId` against the session that produced the image. No credentials, fragments, redirects, signed URLs or live viewers. Escape text and attributes. For hosts that forward report clicks, use the verified path and query (`/sessions/report?sessionId=…`). Otherwise leave the image unlinked and use the handoff. Never guess a missing URL.

### The frame

Replace the example sentence, URL, label, dimensions and bytes. The plain opening `h2` lets the canvas identify the finding without another frame heading. Use native text size and theme tokens, not a hero treatment. Avoid `p.note` and `p.lede`: the viewer may move them out of the frame. Fit the content, not the viewport.

```html
<style>
.moment { max-width: 460px; margin: 0 auto; }
.moment h2 { margin: 0 0 12px; font: 500 var(--rv-text-md)/1.45 var(--rv-font-sans); color: var(--rv-text); overflow-wrap: anywhere; }
.moment a { display: block; color: var(--rv-text-muted); text-decoration: none; }
.moment a:focus-visible { outline: 2px solid var(--rv-link); outline-offset: 4px; }
.moment a:hover { color: var(--rv-link); }
.crop { display: block; background: center / contain no-repeat; }
.cue { display: block; margin-top: 8px; font-size: var(--rv-text-xs); }
</style>
<div class="moment">
  <h2>Retry appeared instead of Save.</h2>
  <a href="REPORT_PATH" aria-label="View the session showing Retry">
    <span class="crop" role="img" aria-label="Retry in place of Save" style="aspect-ratio: 780 / 284; background-image: url(data:image/jpeg;base64,…)"></span>
    <span class="cue">View session ↗</span>
  </a>
</div>
```

### Privacy before preview

The canvas needs no query file. Don't attach report data for provenance, even hidden. Revyl freezes every selected field and row; filters and visible columns don't redact them. Never bind a report overview or a whole session. If revising a folder, review carried frames too. Remove stale `.queries.json` files and dependent elements from this frame and confirm the new revision won't carry the old selection forward.

For checks in the handoff use only the saved fields needed. If a session lookup is required and authorized, limit it to `sessions.report` with `no_actions: true`, selecting only `steps`. Read **every** retained field before use, including descriptions, typed values, nested data and reasons. Don't keep or bind unsafe, unstable or unreviewed data. Use a masked static observation or omit the claim. Run [the leak check](#the-leak-check) and inspect the actual pixels before any online operation.

### Preview and publish

For local-only work skip all hosted calls, including checks and online previews. For an authorized publication use `revyl skill show artifacts` and the current CLI. Keep validation output private.

```bash
export REVYL_AGENT="<your agent's name>"
umask 077
revyl artifact check "$OUT/artifact" --strict --json --intent "<skill>: validate the frame" > "$OUT/check.json"
revyl artifact preview "$OUT/artifact" --offline --json --intent "<skill>: preview the frame"
```

Require `pass` or `repaired` and inspect repairs. Fix rejected or degraded frames, don't bypass a security check. For exit 69 `validation_unavailable`, only the reviewed plain snapshot with no kit elements or queries is eligible. If the CLI lacks artifacts or a push can't be fixed, use the local file and say why.

Open `.revyl-artifact-preview.html` at phone and desktop widths in light and dark. Verify the observation and, when present, the image, focus and exact destination. An offline preview alone doesn't prove hosted navigation. Scan the frame, preview and handoff again. Only when authorized:

```bash
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the frame"
revyl artifact open <artifact-id> --no-open --json --intent "<skill>: print the page link"
```

Link the page naturally and say who can open it, or give the local file and explain the fallback. Keep the manifest and base marker for revisions; don't overwrite a conflicting revision.

## The local file

For `$OUT/result.html`, wrap the same static frame. Use the full verified HTTPS report URL with `target="_blank" rel="noopener noreferrer"`. The file must show its evidence offline and contact nothing until the reader chooses the link.

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Saving a draft</title>
<style>
:root { color-scheme: light dark; --rv-text: CanvasText; --rv-text-muted: light-dark(#555b64,#b8bbc2); --rv-link: LinkText; --rv-text-md: 16px; --rv-text-xs: 13px; --rv-font-sans: system-ui,sans-serif; }
body { margin: 0; padding: clamp(16px, 4vw, 40px); font-family: var(--rv-font-sans); }
</style></head><body>
<!-- static frame including its style -->
</body></html>
```

## The leak check

A page gets forwarded. Before anything leaves this machine, mask what doesn't belong on it: emails, tokens and keys, sign-in or signed links (any `download_url`, any URL with `token=`, `code=`, `sig=`, `Signature=` or `Expires=`), private preview hosts, and customer data that isn't the run's own prefixed test data. Only a verified organization-only `report_url` may stay. Open every screenshot you embed, and box out an email, a URL bar with a private host, or a token, with `ffmpeg -vf "drawbox=x=…:y=…:w=…:h=…:color=black:t=fill"`.

Then run this on the folder, handoff and local file. Any hit stops the push and the hand-off until it's fixed:

```bash
python3 - "$OUT" "${PRIVATE_HOST:-}" <<'PY'
import html, pathlib, re, sys
root = pathlib.Path(sys.argv[1])
host = sys.argv[2].lower()
patterns = ("result.html", "proof.html", "handoff.md", "summary.md", "query-*.json", "check.json",
            "artifact/manifest.json", "artifact/frames/*", "artifact/.revyl-artifact-preview.html")
blocked = re.compile(
    r"[\w.%+-]+@[\w.-]+\.[a-z]{2,}|X-Amz-|Signature=|[?&](token|code|sig|Expires)="
    r"|whep_url|realtime-bridge|eyJ[\w-]{8,}\.|(?<!\w)(sk|ghp|gho|rvl|pk)_[a-z0-9]{16,}"
    r"|s3\.amazonaws\.com|storage\.googleapis\.com|cloudfront\.net", re.I)
files = [f for pattern in patterns for f in root.glob(pattern)]
if not files:
    sys.exit("Nothing to scan")
for f in files:
    text = html.unescape(f.read_text())
    text = re.sub(r"data:[a-z]+/[\w.+-]+;base64,[A-Za-z0-9+/=]+", "", text)
    if blocked.search(text) or (host and host in text.lower()):
        sys.exit(f"Review {f.name} before sharing")
PY
```

Set `PRIVATE_HOST` to the target's hostname when it isn't public.
