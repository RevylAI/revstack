# The proof page and the summary

## Which form

- **A Revyl artifact,** by default. It needs a `revyl` CLI that has `revyl artifact` (no release up to v0.2.173 has it; `revyl artifact --help` tells you) and a Revyl backend that checks artifacts. It publishes to the person's Revyl organization: everyone in it can open the link, nobody outside it can, and there is no public link. Don't copy its contents anywhere else unless the person asks.
- **One self-contained HTML file** when the artifact can't be made: the CLI has no `revyl artifact`, `revyl artifact check` exits 69 (`validation_unavailable`), or push is refused (`kit_writes_disabled`). Say which in one line when you hand it back, such as "Self-contained page: this Revyl backend can't check artifacts yet."

Both are terse by rule: at most about 150 words of visible prose outside tables and captions, no explanatory paragraphs, every line a verdict, a check, a reason or a gap. Count before you hand it back (the snippet below). Brevity never drops evidence: every check keeps its evidence, and every gap stays in Not covered.

## The artifact

A folder, `$OUT/artifact/`, that the CLI checks, previews and publishes:

```
$OUT/artifact/
  manifest.json                {"title": "<one plain phrase>", "frames": [{"id": "<frame id>", "title": "Proof"}]}
  frames/<frame id>.html          the page: body content and one <style> block, no <html>, <head> or <body>
  frames/<frame id>.queries.json  the read-only queries the page's numbers come from
```

The frame id is a new UUID (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`): `check` accepts any id, but `push` refuses one that isn't a UUID.

`revyl artifact --help` and its subcommands document the folder; the kit's rules come back from `revyl artifact check`, each problem with a code and a fix. The ones a proof page meets:

- **Every number comes from a query.** Bind it with `<rv-value>`, `<rv-stat>` or `<rv-table>`; a typed digit is an error. Revyl runs the queries itself, as the person, and freezes the results into the page. For a device session: `reports.inspect` with `section: overview` and `pick: items.0.value` gives `validations_passed`, `total_validations`, `duration_seconds`, `device_model`, `platform` and `session_id`; `sessions.report` with `pick: steps` gives one row per step with `execution_order`, `step_type`, `step_description` and `effective_status`. Learn any other result's shape with `revyl tools describe <capability>` and `revyl tools call <capability> -` first.
- **Pick narrowly.** The picked result is stored with the page, so never pick a field that holds a media link (`video_url`, `hardware_metrics_url`).
- **Identifiers that contain digits** (a pull request number, step numbers, an issue key) go in an element that carries `inline-reason="…"`.
- **Table columns are top-level fields** of each row. A dotted column such as `value.status` passes the check but doesn't render, so look at the preview.
- **No raw images, video, scripts, external links or literal colours.** Style with `var(--rv-*)` tokens only; the host switches light and dark and brands the page, so it has no footer of its own. Screens and video come only through kit elements (session media below; an Atlas capture is `<rv-screen ev="<observation id>">`).
- **Session media,** when the kit has them:
  - `<rv-session-image report-action="<id>" caption="<what it proves>">` under each check that has a screenshot. The id is the check's `screenshot_reference` without its `revyl:report_action/` prefix ([collect.md](collect.md)).
  - `<rv-session-clip session="<session id>" start="<seconds>" end="<seconds>" caption="<one line>">` for a check about motion or timing (a popup coming to the front, a transition, a loading state), at most 20 seconds of the session's recording. Take the times from the action's `video_timestamp_start` and `video_timestamp_end` in the report, or from `timeline.json`, with a second or two either side. One clip, two at most.
  - **A cloud Mac** keeps no step screenshots, so show a moment of its recording instead: `<rv-session-image session="<computer_session_id>" at="<seconds>">`, and the clip takes the `computer_session_id` as its session. Count seconds from the computer's `execution_started_at` (`revyl computer get <id> --json`), which is within about a second of the recording's start, so pick moments a second or more after the step that made them. Keep each check's local screenshot in `$OUT/media/` to compare against.
  - Revyl fetches both from the session's report when someone opens the page, as that person: nothing is uploaded, no link is stored, and only people who can open the session's report see them. They are the unmasked originals, so use one only for a screenshot that needed no mask and a span of the recording that shows nothing to mask ([redaction.md](redaction.md)); a check whose screen needed masking keeps its table row and nothing more.
  - `push` refuses an id that isn't a report action or a recorded session of the organization (`missing_evidence`).
  - **Fallback:** when `revyl artifact check` reports `unknown_element` for `rv-session-image` or `rv-session-clip`, this Revyl's kit doesn't have them yet. Remove them, keep the table, and end the session line with "screenshots and video are in its Revyl report".
- **End with an action:** an `<rv-action do="ask_follow_up">` whose label is the reader's next question, usually the biggest gap.

Sections, in order: a title; one line that starts with the overall verdict, then `<what changed> → <what was proven>` and the bound check count; one line per skill that ran (its verdict and the steps behind it); a table of the checks; the checks' screenshots and the clip; one line `Skipped: …`; one line `Not covered: …`; the session line; the action.

### Skeleton of the artifact

`frames/$FRAME.queries.json`:

```json
{
  "run": {"tool": "reports.inspect", "arguments": {"reference_id": "<session id>", "id_kind": "session", "section": "overview"}, "pick": "items.0.value"},
  "steps": {"tool": "sessions.report", "arguments": {"session_id": "<session id>"}, "pick": "steps"}
}
```

`frames/$FRAME.html`:

```html
<style>
.skills { display: grid; gap: var(--rv-space-2); margin: var(--rv-space-4) 0; }
.skill { display: flex; gap: var(--rv-space-3); align-items: baseline; }
.pass { color: var(--rv-status-complete); font-weight: 600; min-width: 6em; }
.fail { color: var(--rv-status-danger); font-weight: 600; min-width: 6em; }
.muted { color: var(--rv-text-muted); font-size: var(--rv-text-sm); }
.shots { display: flex; flex-wrap: wrap; gap: var(--rv-space-3); margin: var(--rv-space-4) 0; }
</style>
<h1><title></h1>
<p inline-reason="pull request identifier"><strong>PASS.</strong> <pull request>: <what changed> → <what was proven>. <rv-value query="run" field="validations_passed"></rv-value> of <rv-value query="run" field="total_validations"></rv-value> checks passed in <rv-value query="run" field="duration_seconds" fmt="duration"></rv-value>.</p>
<div class="skills">
  <div class="skill" inline-reason="step numbers from the session report"><span class="pass">/verify PASS</span><span>steps 6, 10, 13</span></div>
</div>
<rv-table query="steps" where="step_type=validation" columns="execution_order:int,step_description,effective_status" labels="Step,Check,Status"></rv-table>
<div class="shots">
  <rv-session-image report-action="<report action id>" size="m" caption="<what check 1 proves>"></rv-session-image>
  <rv-session-image report-action="<report action id>" size="m" caption="<what check 2 proves>"></rv-session-image>
</div>
<rv-session-clip session="<session id>" start="<seconds>" end="<seconds>" size="fill" caption="<the moment, in one line>"></rv-session-clip>
<p class="muted">Skipped: /matrix, /perf, /explore. Not covered: <the main gaps>.</p>
<p class="muted">Session <rv-value query="run" field="session_id" fmt="text"></rv-value>; its full recording is in its Revyl report.</p>
<rv-action do="ask_follow_up" variant="primary"><the reader's next question></rv-action>
```

With several sessions, give each its own pair of queries (`run2`, `steps2`).

### Check, preview, publish

```bash
export REVYL_AGENT="<your agent's name>"   # attributes the revision
revyl artifact check "$OUT/artifact" --json --intent "proof: check the page"     # fix every error, check again
revyl artifact preview "$OUT/artifact" --json --intent "proof: preview the page" # writes .revyl-artifact-preview.html
```

Open the preview and look at it: every value bound, the table rendered, nothing cut off. The preview can't fetch session media, so each one shows as a "could not render … not verified" box; look at them in the app once the page is published. Run the leak check ([redaction.md](redaction.md)) on the folder and the preview, which holds the captured values. Then publish, and print the link:

```bash
revyl artifact push "$OUT/artifact" --json --intent "proof: publish the page"   # prints artifact_id
revyl artifact link <artifact id> --json
```

The page's action buttons show only where the Revyl app can run them, so the page must read complete without them.

Push runs the same check and changes nothing when it fails. A later run of the same change pushes a new revision from the same folder.

## The self-contained page (fallback)

One HTML file, `$OUT/proof.html`, with no external requests: inline CSS, images and clips as data URIs, the Revyl mark as inline SVG, no scripts, fonts or trackers. It must read well printed, on a phone, and in light and dark mode.

Sections, in order:

1. **Top:** the overall verdict badge, a title of 12 words or fewer, and one line: `<what changed> → <what was proven>`.
2. **Stats:** one short row: each skill's verdict, findings, device-minutes used of the budget.
3. **Plan:** a table of skill, verdict and a reason of 8 words or fewer, one row per skill that ran (new or reused), then one line for the rest: `Skipped: /matrix, /perf, /explore — <why, in a few words>`.
4. **Environment:** one line: `platform · build · session <short id> · CLI <version>`, with the evidence id for the commit or deploy it confirmed.
5. **One section per skill** that ran, headed by its verdict badge and name:
   - **Checks:** one line each, `✓` or `✗` and what it proves, then its screenshot, with the evidence id in the caption (`E3 · step 6 · 0:53`). The false control is a check like the others. An inconclusive check says so in its line.
   - **Findings:** a table of id, severity, what happened (8 words or fewer), reproduced `N of M`, caused by the change or not, evidence ids.
   - **Clip,** when one helps: the video and a caption of one line.
6. **Not covered:** bullets of one line each: what, and why in a few words.
7. **Evidence** and **Sessions,** each folded in a `<details>`: the evidence index (id, kind, session, step, command) and the session ids with their `report_url`s (signed-in Revyl members only).
8. **Footer:** the small Revyl mark and "Proof by Revyl", linking to `https://revyl.ai`, muted, exactly as in the skeleton. A plain link, no query string.

Every check, finding and environment line cites an `E<n>`. A fact with no evidence moves to Not covered.

### Skeleton of the self-contained page

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="revstack /proof (Revyl)"><meta name="color-scheme" content="light dark">
<title>Proof: PASS - <title></title>
<style>
  body { font: 15px/1.5 system-ui, sans-serif; color: #1a1a1a; max-width: 900px; margin: 0 auto; padding: 24px; }
  .badge { display: inline-block; padding: 1px 9px; border-radius: 999px; font-weight: 700; color: #fff; font-size: .75em; vertical-align: middle; }
  .pass { background: #1f8a4c; } .fail { background: #c62828; } .inconclusive { background: #b26a00; }
  h1 { font-size: 24px; margin: 8px 0 4px; } h2 { font-size: 18px; margin: 28px 0 8px; }
  .stats { display: flex; gap: 20px; flex-wrap: wrap; color: #555; font-size: 14px; }
  .check { margin: 14px 0; } .check p { margin: 0 0 6px; }
  figure { margin: 0; } figure img { max-width: 100%; max-height: 240px; border: 1px solid #ddd; border-radius: 6px; } video { max-width: 100%; border: 1px solid #ddd; border-radius: 6px; }
  figcaption, .meta, details { color: #666; font-size: 13px; }
  table { border-collapse: collapse; width: 100%; } td, th { border-bottom: 1px solid #eee; padding: 4px 8px; text-align: left; vertical-align: top; }
  code { font-size: 13px; } summary { cursor: pointer; }
  .revyl { margin: 40px 0 8px; padding-top: 12px; border-top: 1px solid #eee; font-size: 12px; opacity: .6; }
  .revyl a { color: inherit; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
  .revyl a:hover { opacity: 1; text-decoration: underline; } .revyl svg { width: 14px; height: 14px; }
  @media (prefers-color-scheme: dark) {
    body { background: #121212; color: #e4e4e4; } a { color: #9db8ff; } .stats { color: #aaa; }
    figure img, video { border-color: #333; } td, th, .revyl { border-color: #2a2a2a; }
    figcaption, .meta, details { color: #9a9a9a; }
  }
</style></head>
<body>
<h1><span class="badge pass">PASS</span> <title, 12 words or fewer></h1>
<p><what changed> → <what was proven></p>
<div class="stats"><span>/verify PASS</span><span>/chaos PASS</span><span>0 findings</span><span>0 of 45 device-min</span></div>
<h2>Plan</h2>
<table><tr><th>Skill</th><th>Verdict</th><th>Why</th></tr><tr><td>/verify</td><td>PASS</td><td>Always</td></tr></table>
<p class="meta">Skipped: /matrix, /perf, /explore — <why></p>
<p class="meta">Web · Chromium 152 · session 297ae2ba · CLI 0.2.159 (E1)</p>
<h2><span class="badge pass">PASS</span> /verify</h2>
<div class="check"><p>✓ <what it proves></p>
  <figure><img src="data:image/png;base64,…" alt="<what the screenshot shows>"><figcaption>E3 · step 6 · 0:53</figcaption></figure></div>
<figure><video controls muted playsinline src="data:video/mp4;base64,…"></video><figcaption>E12 · 1:05–1:25 · <one line></figcaption></figure>
<h2>Not covered</h2><ul><li><what> — <why></li></ul>
<details><summary>Evidence</summary><table>…</table></details>
<details><summary>Sessions</summary><p><code><session id></code> · <a href="<report_url>">report</a> (Revyl sign-in)</p></details>
<footer class="revyl"><a href="https://revyl.ai"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Proof by Revyl</a></footer>
</body></html>
```

### Counting the prose (both forms)

```bash
PAGE="$OUT/artifact/frames/$FRAME.html"   # or "$OUT/proof.html" for the self-contained page
python3 - "$PAGE" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
for tag in ("style", "table", "rv-table", "figcaption", "details", "footer", "video", "title"):
    s = re.sub(rf"<{tag}\b.*?</{tag}>", " ", s, flags=re.S)
print(len(re.sub(r"<[^>]+>", " ", s).split()), "words of visible prose (budget about 150)")
PY
```

### Inlining

Build the page with the media paths in place, then inline them. `base64` differs between Linux and macOS, so strip newlines instead of passing `-w0`:

```bash
inline() { printf 'data:%s;base64,' "$1"; base64 < "$2" | tr -d '\n'; }
# in the page template, write src="@@E3@@" and src="@@CLIP@@", then:
cp "$OUT/proof.template.html" "$OUT/proof.html"
for id in E3 E4 E5; do
  python3 - "$OUT/proof.html" "@@$id@@" "$(inline image/png "$OUT/media/$id.masked.png")" <<'PY'
import sys; p, k, v = sys.argv[1:]; s = open(p).read(); open(p, "w").write(s.replace(k, v))
PY
done
```

The footer mark is Revyl's own logo (`revyl-mark.svg`), inlined so the page makes no request; keep its paths and colors as they are. The summary carries no branding.

A page over about 8 MB is too big to share easily: scale the screenshots to 1280 pixels wide (`ffmpeg -vf scale=1280:-2`), and shorten the clip before you drop any evidence.

## The summary

`$OUT/summary.md`: 6 lines or fewer, no images, no branding, and no links that need a signature:

```markdown
**Proof: PASS**: <title>
Change: `abc1234..def5678` (<pull request>)
Checks: /verify ✓ 4 · /chaos ✓ 4, 1 inconclusive · /repro ✓ 0 of 2 reproduced
Findings: none
Not covered: <the main gaps, in a few words>
Proof: <artifact link> (your Revyl organization) · session <report_url>
```

With the self-contained page, the last line is `Session: <report_url> (Revyl sign-in) · full page: proof.html`.

When the person asks to post it, the summary is the comment. Screenshots in a comment need a public URL, which only `revyl session publish` gives, and publishing makes that session's report public: ask before you do it, and say in the comment which session is public.
