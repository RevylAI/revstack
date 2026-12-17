# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

After the verdict block, the skill hands back its result as one page a reviewer can open in Revyl: an artifact in the person's organization, built from what the `revyl` CLI returned. The verdict block in the reply stays exactly as the skill writes it; the page adds one line under it.

## When

- **By default,** once the run has a verdict and every session it started has ended. Skip the page when the person asks for the Markdown only, and when /proof runs the skill: /proof builds one page for every skill it ran.
- **It publishes inside the person's organization.** Every member can open the link, nobody outside it can, and there is no public link. Publishing is the only write: the page never posts anywhere, and a later run pushes a new revision of the same folder rather than a new artifact.

## Which form

Start with one readable HTML frame. Keep a static copy with reviewed values and real crops; never send a local-only page to `check`, online `preview` or `push`. See [the local file](#the-local-file) for that route. For an authorized Revyl artifact, read `revyl skill show artifacts` and the references for just the elements you need (`revyl skill show artifacts --reference rv-value`, for example). Use `revyl artifact check "$OUT/artifact" --strict --json` after the privacy review below.

| Result | What to hand back |
| --- | --- |
| Exit 0, `pass` or `repaired` | Use [the kit](#the-kit-page) where it improves the evidence. Check the final frame again, inspect any repairs and preview the bindings. `Page: <artifact link> (your Revyl organization)` |
| Exit 69, `validation_unavailable` | Use the reviewed snapshot without `rv-*` elements or query files. Preview offline. `Page: <artifact link> (your Revyl organization; a snapshot)` |
| No artifact command, unfixable push, or local requested | `Page: <path> (local: <reason>)` |

Fix rejected or degraded frames (exits 1 and 2); don't publish a broken binding or bypass a security check. If a particular feature isn't supported, replace just that part with its safe static equivalent and check again. Never promote a verdict to fill a gap.

## Compose the answer

Design the first 400 px for someone who didn't see the chat. Prefer one page. A second frame makes a board: use one only for an independent question, never for another rendering of the same answer.

1. **Lead with what changed.** Keep the skill's verdict visible, then a short headline in the reader's words. Add one sentence only if it changes the interpretation. “The draft survived reopening” beats “Draft validation results”. Say when a run was blocked or a gain didn't repeat.
2. **Show the difference at reading size.** One decisive crop or a matched pair is usually enough. Put the same control at the same scale and position; label the states, not the filenames. Don't hide the comparison behind tabs. A whole screen is useful for layout, a grid for a device matrix, a compact output line for CLI evidence. Don't fill a photo quota. Keep other checks and their evidence in the details.
3. **Give each session one obvious way in.** Make the crop and its short descriptive caption one native link to its report. Put the most relevant session by the finding; group other sessions by outcome inside the disclosure. Several crops from one session share one link. No UUID wall, tiny link list, repeated CTA or chat-only button.
4. **State the limit.** One short line for what remains untested. Put per-pass rows, scoped checks, reasons, evidence IDs, skipped work and provenance under a collapsed `<details>`. Keep the visible copy around 40 words outside captions. Keep the skill's full Markdown verdict in the reply.

## The folder

Under the run's own folder (`$OUT`, such as `.verify/<skill>/<run-id>`):

```
$OUT/artifact/
  manifest.json            {"title": "<one plain phrase>", "frames": [{"id": "<frame id>", "title": "Result"}]}
  frames/<frame id>.html   body content and one style block, no html, head or body tags
```

Generate a UUID per new frame (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`). Keep each HTML file under 1 MiB. Crop before downscaling; compress again rather than splitting a comparison.

### Evidence comes from the CLI

- Work from the saved report, run measurements and verdict, never guesses. A validation's `actions[].screenshot_reference`, when present, can be resolved by `revyl agent evidence <reference> --json`; fetch its `download_url` privately and discard the URL. Otherwise use the run's saved screenshot immediately after the action. Missing pixels are a gap, not permission to redraw the UI or rerun it.
- Review and mask the originals, then crop to the relevant bounds in screenshot pixels. Inspect each final crop. Leave the control and enough context to identify the state. Never embed a sensitive original and hide it with CSS. For a CLI screenshot use the actual crop as a `data:image` background with its own aspect ratio and accessible label, **also on a kit page**. A session, step or screenshot reference isn't an Atlas ID.

```bash
ffmpeg -loglevel error -y -i "$OUT/check.masked.png" \
  -vf "crop=$W:$H:$X:$Y,scale='min(960,iw)':-1" -q:v 3 "$OUT/check.jpg"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT/check.jpg"
printf 'data:image/jpeg;base64,'; base64 < "$OUT/check.jpg" | tr -d '\n'
```

- Use only the authenticated `report_url` returned for that session. Verify its origin against the target Revyl app, its report path and its sole `sessionId` against the source; no credentials, fragments, redirects, signed or viewer links. HTML-escape text and attributes. For a host that forwards report clicks use the verified path and query (`/sessions/report?sessionId=…`). For a local file use the full verified HTTPS URL. If the host can't follow links, keep the caption without an anchor and give the destination in the reply. If the report is missing, say so; don't construct a link.

### The frame

Adapt this snapshot, not the example facts. Use the host's flat surface, display type and spacing, one emphasized phrase and hairline separators. Repeat the link inside `.pair` only for a real comparison. Change the verdict and tone together. The host switches themes; use its tokens. Avoid fixed heights, forced one-line text, scripts, external assets, `img`, `video` and event handlers. Use no buttons unless the reader can actually run the action; `ask_follow_up` is for Atlas Chat, not a standalone page.

```html
<style>
.result { max-width: 840px; margin: 0 auto; color: var(--rv-text); overflow-wrap: anywhere; }
.result > header, .caption { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.result > header { padding-bottom: 12px; border-bottom: 1px solid var(--rv-border); font-size: var(--rv-text-sm); }
.result .pending { color: var(--rv-status-pending); }
.result .good { color: var(--rv-status-complete); }
.result .bad { color: var(--rv-status-danger); }
.result h1 { margin: 24px 0 8px; font: 650 clamp(30px, 5vw, 46px)/1.08 var(--rv-font-display); letter-spacing: -.04em; text-wrap: balance; }
.result h1 em { color: var(--rv-brand-strong); font-family: Georgia, serif; font-weight: 400; }
.result p { max-width: none; margin: 8px 0; color: var(--rv-text-body); line-height: 1.5; }
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 16px; margin: 24px 0; }
.pair > *, .result details { min-width: 0; }
.pair > :only-child { max-width: 480px; }
.result .session { display: block; color: inherit; text-decoration: none; border: 1px solid var(--rv-border); }
.result .session:hover, .result .session:focus-visible { border-color: var(--rv-link); }
.shot { display: block; background: center / contain no-repeat var(--rv-surface-muted); }
.caption { padding: 12px 16px; font-size: var(--rv-text-sm); }
.caption b { color: var(--rv-link); font-weight: 600; }
.result details { border-top: 1px solid var(--rv-border); margin-top: 20px; font-size: var(--rv-text-sm); }
.result summary { cursor: pointer; padding: 14px 0; font-weight: 600; }
.result .rows { overflow-x: auto; }
.result table { border-collapse: collapse; width: 100%; }
.result th, .result td { padding: 8px; text-align: left; border-bottom: 1px solid var(--rv-border); }
</style>
<article class="result">
  <header><span><strong>Revyl</strong> <em>/verify</em></span><strong class="pending">INCONCLUSIVE</strong></header>
  <h1>The draft survived <em>reopening.</em></h1>
  <p>Offline recovery is still untested.</p>
  <div class="pair">
    <a class="session" href="REPORT_PATH">
      <span class="shot" role="img" aria-label="Saved title after reopening" style="aspect-ratio: 780 / 284; background-image: url(data:image/jpeg;base64,…)"></span>
      <span class="caption"><strong>After reopening</strong> <b>View session ↗</b></span>
    </a>
  </div>
  <details><summary>Checks and sources</summary>
    <h3>Reopening the draft</h3>
    <div class="rows"><table><tr><th>Check</th><th>Result</th></tr>
      <tr><td>Saved title visible</td><td>Passed</td></tr></table></div>
    <p>Snapshot taken at UTC_TIME.</p>
  </details>
</article>
```

### The kit page

Keep the layout, report anchors and real inline crops. Only use `rv-zoom` for a detail or `rv-screen` for a whole screen when you have the actual verified Atlas observation. If a capture isn't accepted, use its safe saved crop instead; don't discard unrelated bindings. Never nest an interactive kit element in a link.

**Review the pick before any online checks.** Revyl runs a query at check, preview and publish, and freezes **every field of every selected row**, not just visible columns or `where` matches. Never bind a whole report or overview: these can include stream and signed media links. Use only finished, stable sources. For a session with checks, review the exact selection privately with the same arguments:

```bash
umask 077
set -eo pipefail
jq -n --arg session_id "$SID" '{session_id:$session_id,no_actions:true}' |
  revyl tools call sessions.report - --intent "Review the session steps for the page" |
  jq -e '.steps | arrays' > "$OUT/query-steps.json"
```

Run [the leak check](#the-leak-check) and read every selected field, including hidden rows, descriptions, typed text, nested data and reasons. Filtering a table doesn't redact its source. If private, changing, unavailable or not fully reviewed, **omit that query and its bindings**. Use only reviewed, masked static text and counts with `inline-reason="masked snapshot of session checks"` and snapshot time. Discard private scratch files; never upload them. If you cannot safely show the evidence, say what was omitted.

For approved rows, add `frames/$FRAME.queries.json`. Give each session its own key and review file (`steps2`, `query-steps2.json`, …); never combine sessions in a single total by default.

```json
{
  "steps": {"tool": "sessions.report", "arguments": {"session_id": "<session id>", "no_actions": true}, "pick": "steps"}
}
```

Replace that session's snapshot rows in the disclosure. Use only observed top-level fields. Show a count where it helps, with the denominator and the unit:

```html
<p>Validations passed: <rv-value query="steps" agg="count" where="step_type=validation,effective_status=passed"></rv-value> of <rv-value query="steps" agg="count" where="step_type=validation"></rv-value></p>
<div class="rows"><rv-table query="steps" where="step_type=validation" columns="execution_order:int,step_description,effective_status" labels="Step,Check,Status"></rv-table></div>
```

Count **passes** only from the loop record, or filter both counts to one exact outcome check verified to occur once per attempted pass. Never count setup or cleanup validations as passes. A stopped repeat isn't a complete sample. Bind kit numbers; reserve `inline-reason` on the containing element for identifiers, quoted text or measurements only the run recorded. Keep unbound numbers out of the headline and lede. Keep timestamps on static evidence only.

### Preview and publish

After the leak check, on an authorized target:

```bash
export REVYL_AGENT="<your agent's name>"
revyl artifact check "$OUT/artifact" --strict --json --intent "<skill>: validate final frame" > "$OUT/check.json"
revyl artifact preview "$OUT/artifact" --json --intent "<skill>: verify captured values"
```

Keep `check.json` private: it can include the entire selection. With queries require `bound: true` and verify the actual captured data against the reviewed selection. If the preview is unbound, changed or unsafe, stop and fix or remove the affected query before handoff. For a plain snapshot use `--offline`. Open `.revyl-artifact-preview.html`: check narrow (390 px) and wide, light and dark, collapsed and expanded. Inspect original captures separately if preview shows placeholders. Check numbers against the source, session destinations against their reports, and each click on a supporting host; a sandboxed CLI preview alone doesn't prove navigation. Scan the folder and preview again.

Only when publication is authorized:

```bash
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the page"
revyl artifact open <artifact-id> --no-open --json --intent "<skill>: print the page link"
```

Use the returned organization link. Keep the manifest and base marker to update this page; don't overwrite a conflicting revision.

## The local file

Wrap the **static** frame in `$OUT/result.html`. Use actual masked images, absolute verified report links (`target="_blank" rel="noopener noreferrer"`) and reviewed snapshot values, not `rv-*` placeholders or remote requests. Check that the evidence and disclosures work offline.

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Result</title>
<style>
:root { color-scheme: light dark; --rv-text: light-dark(#09090b,#f3f4f6); --rv-text-body: light-dark(#374151,#d1d5db); --rv-border: light-dark(#e5e7eb,#37373b); --rv-surface-muted: light-dark(#f3f4f6,#202024); --rv-link: light-dark(#0369a1,#7dd3fc); --rv-brand-strong: light-dark(#7b3ff2,#c4b5fd); --rv-status-complete: light-dark(#6c2bd9,#c4b5fd); --rv-status-danger: light-dark(#b91c1c,#fca5a5); --rv-status-pending: light-dark(#b45309,#fcd34d); --rv-text-sm: 14px; --rv-font-display: system-ui,sans-serif; }
body { background: light-dark(white,#161618); font: 16px/1.5 system-ui,sans-serif; margin: 0; padding: clamp(16px,4vw,40px); }
</style></head><body>
<!-- static frame including its style -->
</body></html>
```


## The leak check

A page gets forwarded. Before anything leaves this machine, mask what doesn't belong on it: emails, tokens and keys, sign-in or signed links (any `download_url`, any URL with `token=`, `code=`, `sig=`, `Signature=` or `Expires=`), private preview hosts, and customer data that isn't the run's own prefixed test data. The session's `report_url` stays: only members of its organization can open it. Open every screenshot you embed, and box out an email, a URL bar with a private host, or a token, with `ffmpeg -vf "drawbox=x=…:y=…:w=…:h=…:color=black:t=fill"`.

Then run this on the folder and the local file. Any hit stops the push and the hand-off until it's fixed:

```bash
python3 - "$OUT" "${PRIVATE_HOST:-}" <<'PY'
import html, pathlib, re, sys
root = pathlib.Path(sys.argv[1])
host = sys.argv[2].lower()
patterns = ("result.html", "proof.html", "summary.md", "query-*.json", "check.json",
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
