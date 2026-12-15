# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

After the verdict block, the skill hands back its result as one page a reviewer can open in Revyl: an artifact in the person's organization, built from what the `revyl` CLI returned. The verdict block in the reply stays exactly as the skill writes it; the page adds one line under it.

## When

- **By default,** once the run has a verdict and every session it started has ended. Skip the page when the person asks for the Markdown only, and when /proof runs the skill: /proof builds one page for every skill it ran.
- **It publishes inside the person's organization.** Every member can open the link, nobody outside it can, and there is no public link. Publishing is the only write: the page never posts anywhere, and a later run pushes a new revision of the same folder rather than a new artifact.

## Which form

Build the plain page first, then run `revyl artifact check --strict` on its folder. The result picks the form:

| What you find | Form | Line under the verdict |
| --- | --- | --- |
| `check --strict` exits 0 (`pass` or `repaired`): this backend validates pages | **Kit page**: the same page with bound queries ([below](#the-kit-page-when-the-backend-validates)) | `Page: <artifact link> (your Revyl organization)` |
| `check` exits 69, `error_code` `validation_unavailable` | **Plain page**, pushed as it is | `Page: <artifact link> (your Revyl organization; a snapshot)` |
| `revyl artifact --help` fails, or `push` fails for a reason you can't fix | **Local file**: the plain page saved as `$OUT/result.html` | `Page: <path> (local: <the reason, in a few words>)` |

A `check` that rejects a kit page (exit 1) or degrades it (exit 2 with `--strict`) is never a reason to fall back, except when the kit can't show the page's photos ([below](#the-kit-page-when-the-backend-validates)): fix every problem it names and check again. Always pass `--strict`: without it a degraded page also exits 0, and its kit elements render with a visible marker.

## Photos first, few words

A reviewer sees what happened before reading anything.

- **Order:** the verdict on one line; straight under it, a grid of the 3 to 6 most telling screenshots, each captioned with the check it proves; one short line for each check that has no photo; at most one short `Not covered:` line; the follow-up button. Everything else goes in one collapsed `<details>` at the end: the checks table with step numbers, the skill's own rows, skipped work, the session ids, their live reports and the snapshot line. The Revyl footer closes the page.
- **Captions are the checks:** 8 words or fewer, starting with ✓ (held), ✗ (failed) or ? (inconclusive), such as `✓ New tab is active` or `✗ F1 S2 · two rows from one click`. A check proven by CLI output rather than a screen (an exit code, a help string, a request count) gets a short line under the grid: `✓ Help states the close rule (CLI output)`.
- **About 40 words of visible text** outside captions and `<details>`. No paragraphs. Cut words, never evidence: every visible ✓ or ✗ has a photo or CLI output behind it, and every gap is in the `Not covered:` line or the `<details>`.

```bash
python3 - "$PAGE" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
for tag in ("style", "table", "rv-table", "details", "figcaption", "footer", "title"):
    s = re.sub(rf"<{tag}\b.*?</{tag}>", " ", s, flags=re.S)
print(len(re.sub(r"<[^>]+>", " ", s).split()), "words of visible text outside captions and details (budget about 40)")
PY
```

## The folder

Under the run's own folder (`$OUT`, such as `.verify/<skill>/<run-id>`):

```
$OUT/artifact/
  manifest.json            {"title": "<one plain phrase>", "frames": [{"id": "<frame id>", "title": "Result"}]}
  frames/<frame id>.html   the page: body content and one <style> block, no <html>, <head> or <body>
```

The frame id is a new UUID (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`): `push` refuses one that isn't.

## The plain page

Revyl renders every frame inside its own page shell, so a plain page already gets Revyl's fonts, colours and light and dark mode. Style with the shell's `var(--rv-*)` tokens, never literal colours, and the page reads as Revyl's own.

### Evidence comes from the CLI

- **Numbers are a snapshot.** Write them from the JSON the run saved: `revyl device report --session-id <id> --json` gives `validations_passed`, `total_validations`, `duration_seconds`, `platform`, `session_status`, `report_url` and `steps[]` (`execution_order`, `step_type`, `step_description`, `effective_status`, `status_reason`); each `revyl device validation` JSON gives its verdict and reason. Never type a number you didn't read from a file the run saved.
- **Say it's a snapshot:** `Snapshot taken <UTC time> from session <session id>.` The session's live report stays in Revyl: write its `report_url` as text in `<code>`.
- **Pick 3 to 6 photos.** For each check about the change, take the screen at the moment it is proven: after the action, before anything else changes it. That is its validation step's screenshot (`revyl device report --session-id <id> --json` gives each step's `actions[].screenshot_reference`, taken before the validation runs; `revyl agent evidence <reference> --json` resolves it to a `download_url` to fetch at once, and the link itself is never kept), or a `revyl device screenshot --out` (`revyl computer screenshot`) taken as the very next command after the action. Put a failed check or a finding first, then the passing checks the change is about. Skip setup screens and near-duplicates. Mask every photo (see the leak check).
- **Size them for a frame about 1000 pixels wide,** two photos to a row: fit each inside 960 by 960 pixels and compress it as JPEG (WebP is smaller where your `ffmpeg` has `libwebp`). Set each photo's `aspect-ratio` to its own width and height.

```bash
ffmpeg -loglevel error -y -i "$OUT/check-1.masked.png" \
  -vf "scale='min(960,iw)':'min(960,ih)':force_original_aspect_ratio=decrease" -q:v 5 "$OUT/check-1.jpg"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT/check-1.jpg"   # its aspect-ratio
printf 'data:image/jpeg;base64,'; base64 < "$OUT/check-1.jpg" | tr -d '\n'
```

- **Each frame stays under 1 MiB** (`wc -c < "$OUT/artifact/frames/$FRAME.html"`). Over it, scale the photos to 720 pixels or use `-q:v 8` first. If they still don't fit, move the later photos into a second frame (a second entry in `manifest.json`, titled `More photos`, with the same grid and captions), never drop a check's photo.

### What a plain frame may hold

Revyl checks every frame on push, validator or not, and refuses the whole push (`unsafe_html`, `frame_too_large`) when one breaks a rule:

| Allowed | Refused |
| --- | --- |
| Text, headings, lists, tables, `<details>`, `<code>`, inline `<svg>` | `<img>`, `<picture>`, `<video>`, `<audio>`, `<script>`, `<iframe>`, `<form>`, `<link>`, `<meta>` |
| One `<style>` block and `style` attributes with `var(--rv-*)` tokens | `@import`, and any `url()` that isn't a `data:image` URI |
| `url(data:image/…)` backgrounds | `src` or `href` other than `#fragment` or `data:image`, so no links out |
| `<button data-rv-action="ask_follow_up">`: Revyl shows it where it can run it | `on…` event handlers; frames over 1 MiB |

While the backend can't validate, the CLI also refuses kit elements (`<rv-…>`) and `queries.json` files: those belong to the kit page.

### The frame

`frames/$FRAME.html`, the shape every skill starts from:

```html
<style>
.verdict { font-size: var(--rv-text-lg); font-weight: 600; margin: 0 0 var(--rv-space-3); }
.pass { color: var(--rv-status-complete); } .fail { color: var(--rv-status-danger); } .inconclusive { color: var(--rv-status-pending); }
.photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: var(--rv-space-3); }
figure { margin: 0; } figcaption { margin-top: var(--rv-space-1); font-size: var(--rv-text-sm); }
.shot { width: 100%; background: center / contain no-repeat var(--rv-surface-muted); border: 1px solid var(--rv-border); border-radius: var(--rv-radius-md); }
.line { margin: var(--rv-space-2) 0; font-size: var(--rv-text-sm); } .muted { color: var(--rv-text-muted); }
table { border-collapse: collapse; width: 100%; margin: var(--rv-space-3) 0; font-size: var(--rv-text-sm); }
th, td { text-align: left; padding: var(--rv-space-2) var(--rv-space-3); border-bottom: 1px solid var(--rv-border); vertical-align: top; }
th { color: var(--rv-text-muted); font-weight: 500; }
details { margin: var(--rv-space-3) 0; } summary { cursor: pointer; color: var(--rv-text-muted); font-size: var(--rv-text-sm); }
button[data-rv-action] { margin-top: var(--rv-space-3); padding: 6px 12px; font: inherit; color: var(--rv-text); background: var(--rv-surface-muted); border: 1px solid var(--rv-border); border-radius: 999px; cursor: pointer; }
footer { margin-top: var(--rv-space-5); color: var(--rv-text-muted); font-size: var(--rv-text-xs); display: flex; gap: 6px; align-items: center; }
</style>
<p class="verdict"><span class="pass">PASS</span> · <what was checked, 10 words or fewer></p>
<div class="photos">
<figure><div class="shot" role="img" aria-label="<what the screenshot shows>" style="aspect-ratio: 960 / 600; background-image: url(data:image/jpeg;base64,…)"></div><figcaption>✓ <what it proves, 8 words or fewer></figcaption></figure>
</div>
<p class="line">✓ <a check with no photo> (CLI output)</p>
<p class="line muted">Not covered: <the main gaps, a few words></p>
<button data-rv-action="ask_follow_up"><the reader's next question></button>
<details><summary>Checks and sessions</summary>
<table><tr><th>Step</th><th>Check</th><th>Status</th></tr>
<tr><td>6</td><td><the validation's text></td><td>passed</td></tr></table>
<p class="muted">Session <code><session id></code> · live report <code><report_url></code></p>
<p class="muted">Snapshot taken <UTC time> from session <session id>.</p>
</details>
<footer><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="14" height="14" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Checked with Revyl</footer>
```

Write the verdict word as the skill gave it (PASS, FAIL, INCONCLUSIVE, REPRODUCED, NOT REPRODUCED) with its class. Each skill's SKILL.md says which photos it leads with and which of its own rows, such as findings or cells, go in the `<details>`. The footer mark is Revyl's logo; keep its paths and colours as they are.

### Preview and publish

```bash
export REVYL_AGENT="<your agent's name>"   # attributes the revision
revyl artifact check "$OUT/artifact" --strict --json --intent "<skill>: can this backend validate"  # exit 0 or 69 picks the form; 1 or 2: fix and check again
revyl artifact preview "$OUT/artifact" --offline --json --intent "<skill>: preview the page"  # writes .revyl-artifact-preview.html
```

Open the preview and look at it: the photos lead, each caption matches its photo, every screenshot is masked, nothing is cut off. Run the leak check below on the folder. Then publish and print the link:

```bash
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the page"   # prints artifact_id
revyl artifact open <artifact id> --no-open --json --intent "<skill>: print the page link"   # the link is its url
```

Push changes nothing when Revyl refuses the frame; fix what it names and push again.

## The kit page (when the backend validates)

When `check --strict` exits 0, upgrade the same page: numbers bind to read-only queries Revyl runs as the person and freezes into the page, so they are its own record rather than a snapshot. Add `frames/$FRAME.queries.json`:

```json
{
  "steps": {"tool": "sessions.report", "arguments": {"session_id": "<session id>", "no_actions": true}, "pick": "steps"}
}
```

One query per session; name the second `steps2`. Revyl freezes everything a query's `pick` returns into the revision, every field of every row and not only the columns the page shows, so never bind a report's top level (`reports.inspect` `overview`, or `sessions.report` without `"pick": "steps"`): it carries stream and signed media links. A step row holds no links, but its description, typed text and validation reasoning can hold whatever the run typed or read off the screen. For anything else, learn the shape with `revyl tools describe <tool> --json` and `revyl tools call <tool> -`, and bind only fields you saw.

**Review what each query keeps before you publish.** Save it, `echo '{"session_id": "<session id>", "no_actions": true}' | revyl tools call sessions.report - | jq '.steps' > "$OUT/query-steps.json"` (`query-steps2.json` for the second), run the leak check on it, and read its step descriptions, typed text and reasons for credentials, personal data or customer content. When anything in it shouldn't be kept, drop that query: write its table and counts as static text from the saved JSON, masked, in an element with `inline-reason="masked copy of the session's steps"`.

Then change the frame:

- **Every number binds:** checks passed is `<rv-value query="steps" agg="count" where="step_type=validation,effective_status=passed"></rv-value>` of `<rv-value query="steps" agg="count" where="step_type=validation"></rv-value>`; the checks table in the `<details>` becomes `<rv-table query="steps" where="step_type=validation" columns="execution_order:int,step_description,effective_status" labels="Step,Check,Status"></rv-table>`. A number only this machine measured, such as a duration, goes in an element with `inline-reason="<where it was measured>"`, never in the verdict line.
- **Identifiers with digits** (a pull request number, a finding id such as F1, a severity such as S2) go in an element with `inline-reason="…"`.
- **Pick narrowly:** never a field that holds a link (`video_url`, `whep_url`, `report_url`, `hardware_metrics_url`). Table columns are top-level fields; a dotted column passes the check but doesn't render.
- **Photos still lead:** the same verdict line, then the same grid with an `<rv-screen ev="<evidence id>" size="fill" caption="✓ New tab is active"></rv-screen>` per photo, using the validation step's `screenshot_reference` as its evidence id, and the checks table inside the `<details>`. When `check --strict` refuses those ids (`invalid_evidence_id`, `missing_evidence`) and no evidence id it accepts shows the same screens, publish the plain page instead: a page without its photos is no upgrade, and this is the one refusal that falls back.
- **No snapshot line, no literal colours:** the session line in the `<details>` keeps its `report_url` in `<code>`, inside an element with `inline-reason="session report link"`, and the button becomes `<rv-action do="ask_follow_up" variant="primary">…</rv-action>`.

Run `check --strict` until it exits 0, `preview` without `--offline` (it binds the captured values), the leak check, then `push`, which checks again but refuses only a rejected page.

## The local file (last resort)

`$OUT/result.html`: the plain frame, photos first as written, without its follow-up button, inside a page that defines the tokens it uses, so it opens anywhere with no requests:

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title><title></title>
<style>
:root { --rv-text: #17151f; --rv-text-muted: #6b6878; --rv-border: #e4e2ea; --rv-surface-muted: #f4f3f7; --rv-status-complete: #0a7d3b; --rv-status-danger: #b42318; --rv-status-pending: #8a6100;
  --rv-space-1: 4px; --rv-space-2: 8px; --rv-space-3: 12px; --rv-space-5: 24px; --rv-radius-md: 8px; --rv-text-xs: 12px; --rv-text-sm: 13px; --rv-text-lg: 18px; }
@media (prefers-color-scheme: dark) { :root { --rv-text: #eeedf2; --rv-text-muted: #9c99a8; --rv-border: #2c2a35; --rv-surface-muted: #1d1c23; } body { background: #111015; } }
body { font: 15px/1.5 system-ui, sans-serif; color: var(--rv-text); max-width: 1000px; margin: 2rem auto; padding: 0 1rem; }
</style></head><body>
<!-- the frame's HTML, unchanged -->
</body></html>
```

## The leak check

A page gets forwarded. Before anything leaves this machine, mask what doesn't belong on it: emails, tokens and keys, sign-in or signed links (any `download_url`, any URL with `token=`, `code=`, `sig=`, `Signature=` or `Expires=`), private preview hosts, and customer data that isn't the run's own prefixed test data. The session's `report_url` stays: only members of its organization can open it. Open every screenshot you embed, and box out an email, a URL bar with a private host, or a token, with `ffmpeg -vf "drawbox=x=…:y=…:w=…:h=…:color=black:t=fill"`.

Then run this on the folder and the local file. Any hit stops the push and the hand-off until it's fixed:

```bash
for f in "$OUT/result.html" "$OUT"/artifact/manifest.json "$OUT"/artifact/frames/* "$OUT/artifact/.revyl-artifact-preview.html" "$OUT"/query-*.json; do
  [ -f "$f" ] || continue
  sed -E 's#data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+#data:…#g' "$f" | grep -n -E \
    -e '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' \
    -e 'X-Amz-|Signature=|[?&](token|code|sig|Expires)=' \
    -e 'eyJ[A-Za-z0-9_-]{8,}\.' -e '(^|[^A-Za-z0-9_])(sk|ghp|gho|rvl|pk)_[A-Za-z0-9]{16,}' \
    -e 's3\.amazonaws\.com|storage\.googleapis\.com|cloudfront\.net' \
    ${PRIVATE_HOST:+-e "$PRIVATE_HOST"} && echo "LEAK in $f"
done
```

Set `PRIVATE_HOST` to the target's hostname when it isn't public.
