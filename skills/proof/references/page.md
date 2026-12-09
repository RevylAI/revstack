# The proof page and the summary

## Which form

Three forms, picked the way [revyl-artifact.md](revyl-artifact.md#which-form) says:

- **Plain artifact (the default while the backend can't validate):** /proof's layout as a plain frame: photos as `data:image` backgrounds, numbers written from the runs' JSON, the snapshot line in the `<details>`. A clip can't go in: Revyl refuses `<video>` in a frame, so the clip stays in the session's report.
- **Kit page (when `revyl artifact check --strict` exits 0):** the same layout, photos as `<rv-screen>`, numbers bound to queries.
- **Local file (no `revyl artifact`, or a push you can't fix):** the self-contained page below, with the masked photos and clip inlined.

## Photos first, few words

Every form follows [revyl-artifact.md](revyl-artifact.md#photos-first-few-words), across every skill /proof ran:

1. **The verdict line:** the overall verdict and what was proven, 12 words or fewer, then each skill's verdict on the same line: `PASS · Web sessions follow page-opened tabs · /verify ✓ /repro ✓ /chaos ✓`.
2. **The photos:** 3 to 6 for the whole page, picked across the skills as [revyl-artifact.md](revyl-artifact.md#evidence-comes-from-the-cli) says: a FAIL check or a finding first, then one photo per check the change is about. Each caption is the check in 8 words or fewer with its ✓, ✗ or ?, and the evidence id: `✓ New tab is active · E1`. A finding's caption carries its id and severity: `✗ F1 S3 · sixth tab closed silently · E4`.
3. **Checks without a photo:** one short line each under the grid, such as `✓ Help states the close rule (CLI output) · E5`.
4. **One line:** `Not covered: <the main gaps, a few words>`, and the device-minutes used, such as `· 8 of 45 device-min`.
5. **The button** for the reader's next question.
6. **One `<details>`, collapsed:** the plan table (skill, verdict, why in 8 words or fewer) and the `Skipped:` line; every check with its skill, step and result; the findings table (id, severity, what happened, reproduced `N of M`, caused by the change or not, evidence ids); the evidence index (id, kind, session, step, command); the environment (`platform · build · CLI <version>` and the commit or deploy it confirmed); the sessions with their `report_url`s (signed-in Revyl members only); the snapshot line.
7. **The footer:** the Revyl mark, muted, as in the skeletons.

About 40 words of visible text outside captions and the `<details>`; count with the snippet below. Every visible ✓ or ✗ cites an `E<n>`: a fact with no evidence moves to Not covered.

## The artifact

A folder, `$OUT/artifact/`, that the CLI checks, previews and publishes:

```
$OUT/artifact/
  manifest.json                {"title": "<one plain phrase>", "frames": [{"id": "<frame id>", "title": "Proof"}]}
  frames/<frame id>.html          the page: body content and one <style> block, no <html>, <head> or <body>
  frames/<frame id>.queries.json  the read-only queries the page's numbers come from (kit page only)
```

The frame id is a new UUID (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`): `check` accepts any id, but `push` refuses one that isn't a UUID. When the photos don't fit one frame's 1 MiB, the later ones go in a second frame titled `More photos`, as [revyl-artifact.md](revyl-artifact.md#evidence-comes-from-the-cli) says.

The plain page is [revyl-artifact.md](revyl-artifact.md#the-frame)'s frame with the sections above. What a plain frame may hold, the kit page's rules and queries, and check, preview and publish are in [revyl-artifact.md](revyl-artifact.md#the-plain-page); they apply here as written.

### Skeleton of the kit page

`frames/$FRAME.queries.json`, one pair per session (`run2`, `steps2` for the second):

```json
{
  "run": {"tool": "reports.inspect", "arguments": {"reference_id": "<session id>", "id_kind": "session", "section": "overview"}, "pick": "items.0.value"},
  "steps": {"tool": "sessions.report", "arguments": {"session_id": "<session id>"}, "pick": "steps"}
}
```

`frames/$FRAME.html`, with the `<style>` of [revyl-artifact.md](revyl-artifact.md#the-frame):

```html
<p class="verdict"><span class="pass">PASS</span> · <what was proven> · /verify ✓ /chaos ✓</p>
<div class="photos">
  <rv-screen ev="<screenshot_reference of the check's validation step>" size="fill" caption="✓ New tab is active"></rv-screen>
</div>
<p class="line muted">Not covered: <the main gaps>.</p>
<rv-action do="ask_follow_up" variant="primary"><the reader's next question></rv-action>
<details><summary>Plan, checks and sessions</summary>
<rv-table query="steps" where="step_type=validation" columns="execution_order:int,step_description,effective_status" labels="Step,Check,Status"></rv-table>
<p class="muted">Skipped: /matrix, /perf, /explore. Session <rv-value query="run" field="session_id" fmt="text"></rv-value>; video is in its Revyl report.</p>
</details>
```

### Check, preview, publish

By [revyl-artifact.md](revyl-artifact.md#preview-and-publish), with `--intent "proof: …"`, and the leak check in [redaction.md](redaction.md) on the folder and the preview. A later run of the same change pushes a new revision from the same folder.

## The self-contained page (local file)

One HTML file, `$OUT/proof.html`, with no external requests: inline CSS, photos and the clip as data URIs, the Revyl mark as inline SVG, no scripts, fonts or trackers. It must read well printed, on a phone, and in light and dark mode. Same sections as above; the clip, when one helps, goes after the photos with a one-line caption. The footer links to `https://revyl.ai`, a plain link with no query string.

### Skeleton of the self-contained page

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="revstack /proof (Revyl)"><meta name="color-scheme" content="light dark">
<title>Proof: PASS - <title></title>
<style>
  body { font: 15px/1.5 system-ui, sans-serif; color: #1a1a1a; max-width: 1000px; margin: 0 auto; padding: 24px; }
  .verdict { font-size: 18px; font-weight: 600; margin: 0 0 12px; }
  .pass { color: #1f8a4c; } .fail { color: #c62828; } .inconclusive { color: #b26a00; }
  .photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: 12px; }
  figure { margin: 0; } figure img, video { width: 100%; border: 1px solid #ddd; border-radius: 6px; }
  figcaption { margin-top: 4px; font-size: 14px; } .line { margin: 8px 0; font-size: 14px; } .muted, details { color: #666; font-size: 13px; }
  table { border-collapse: collapse; width: 100%; } td, th { border-bottom: 1px solid #eee; padding: 4px 8px; text-align: left; vertical-align: top; }
  code { font-size: 13px; } summary { cursor: pointer; }
  .revyl { margin: 40px 0 8px; padding-top: 12px; border-top: 1px solid #eee; font-size: 12px; opacity: .6; }
  .revyl a { color: inherit; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
  .revyl a:hover { opacity: 1; text-decoration: underline; } .revyl svg { width: 14px; height: 14px; }
  @media (prefers-color-scheme: dark) {
    body { background: #121212; color: #e4e4e4; } a { color: #9db8ff; }
    figure img, video { border-color: #333; } td, th, .revyl { border-color: #2a2a2a; } .muted, details { color: #9a9a9a; }
  }
</style></head>
<body>
<p class="verdict"><span class="pass">PASS</span> · <what was proven, 12 words or fewer> · /verify ✓ /chaos ✓</p>
<div class="photos">
<figure><img src="data:image/jpeg;base64,…" alt="<what the screenshot shows>"><figcaption>✓ <what it proves, 8 words or fewer> · E3</figcaption></figure>
</div>
<p class="line">✓ <a check with no photo> (CLI output) · E5</p>
<figure><video controls muted playsinline src="data:video/mp4;base64,…"></video><figcaption>E12 · <one line></figcaption></figure>
<p class="line muted">Not covered: <the main gaps> · 0 of 45 device-min</p>
<details><summary>Plan, checks and sessions</summary>
<table><tr><th>Skill</th><th>Verdict</th><th>Why</th></tr><tr><td>/verify</td><td>PASS</td><td>Always</td></tr></table>
<p>Skipped: /matrix, /perf, /explore — <why></p>
<table>…every check, the findings, the evidence index…</table>
<p>Web · Chromium 152 · CLI 0.2.159 (E1) · <code><session id></code> · <a href="<report_url>">report</a> (Revyl sign-in)</p>
</details>
<footer class="revyl"><a href="https://revyl.ai"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Proof by Revyl</a></footer>
</body></html>
```

### Counting the words (every form)

```bash
PAGE="$OUT/artifact/frames/$FRAME.html"   # or "$OUT/proof.html" for the self-contained page
python3 - "$PAGE" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
for tag in ("style", "table", "rv-table", "figcaption", "details", "footer", "video", "title"):
    s = re.sub(rf"<{tag}\b.*?</{tag}>", " ", s, flags=re.S)
print(len(re.sub(r"<[^>]+>", " ", s).split()), "words of visible text outside captions and details (budget about 40)")
PY
```

### Inlining

Build the page with the media paths in place, then inline them. `base64` differs between Linux and macOS, so strip newlines instead of passing `-w0`:

```bash
inline() { printf 'data:%s;base64,' "$1"; base64 < "$2" | tr -d '\n'; }
# in the page template, write src="@@E3@@" and src="@@CLIP@@", then:
cp "$OUT/proof.template.html" "$OUT/proof.html"
for id in E3 E4 E5; do
  python3 - "$OUT/proof.html" "@@$id@@" "$(inline image/jpeg "$OUT/media/$id.masked.jpg")" <<'PY'
import sys; p, k, v = sys.argv[1:]; s = open(p).read(); open(p, "w").write(s.replace(k, v))
PY
done
```

The footer mark is Revyl's own logo (`revyl-mark.svg`), inlined so the page makes no request; keep its paths and colors as they are. The summary carries no branding.

Size the photos as [revyl-artifact.md](revyl-artifact.md#evidence-comes-from-the-cli) says. A page over about 8 MB is too big to share easily: shorten the clip before you drop any photo.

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
