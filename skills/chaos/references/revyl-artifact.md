# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

After the verdict block, the skill hands back its result as one page a reviewer can open: a Revyl artifact in the person's organization, or, when the artifact can't be made, one self-contained HTML file. The verdict block in the reply stays exactly as the skill writes it; the page adds one line under it.

## When

- **By default,** once the run has a verdict and every session it started has ended. Skip the page when the person asks for the Markdown only, and when /proof runs the skill: /proof builds one page for every skill it ran.
- **It publishes inside the person's organization.** Every member can open the link, nobody outside it can, and there is no public link. Publishing is the only write: the page never posts anywhere, and a later run pushes a new revision of the same folder rather than a new artifact.

## Which form

| What you find | Form | Line under the verdict |
| --- | --- | --- |
| `revyl artifact --help` works, `check` passes, `push` succeeds | Artifact | `Page: <artifact link> (your Revyl organization)` |
| `revyl artifact --help` fails | Self-contained page | `Page: <path> (self-contained: this revyl CLI has no artifact command)` |
| `check` exits 69, `error_code` `validation_unavailable` | Self-contained page | `… (self-contained: this Revyl backend can't check artifacts yet)` |
| `push` refuses with `kit_writes_disabled` | Self-contained page | `… (self-contained: this Revyl backend doesn't store artifact queries yet)` |

A rejected `check` is never a reason to fall back: fix every error it names and check again.

## Terse by rule

- **Order:** a title; one line that starts with the verdict and says what was checked; one line per check (a bound table is fine); evidence collapsed in `<details>`; one `Not covered:` line; the session line; one action.
- **At most about 120 words of visible prose** outside tables, `<details>` and captions. Every line is a verdict, a check, a reason or a gap. Cut words, never evidence: a check keeps its evidence, and every gap stays in Not covered.

```bash
python3 - "$PAGE" <<'PY'
import re, sys
s = open(sys.argv[1]).read()
for tag in ("style", "table", "rv-table", "details", "figcaption", "footer", "title"):
    s = re.sub(rf"<{tag}\b.*?</{tag}>", " ", s, flags=re.S)
print(len(re.sub(r"<[^>]+>", " ", s).split()), "words of visible prose (budget about 120)")
PY
```

## The artifact

A folder the CLI checks, previews and publishes, under the run's own folder (`$OUT`, such as `.verify/<skill>/<run-id>`):

```
$OUT/artifact/
  manifest.json                    {"title": "<one plain phrase>", "frames": [{"id": "<frame id>", "title": "Result"}]}
  frames/<frame id>.html           the page: body content and one <style> block, no <html>, <head> or <body>
  frames/<frame id>.queries.json   the read-only queries the page's numbers come from
```

The frame id is a new UUID (`FRAME=$(python3 -c 'import uuid; print(uuid.uuid4())')`): `push` refuses one that isn't.

### The kit's rules a result page meets

`revyl artifact check` returns every problem with a code and a fix. The ones a result page meets:

- **Every number comes from a query.** Bind it with `<rv-value>` or `<rv-table>`; a typed digit is an error. Revyl runs the queries itself, as the person, and freezes the results into the page. A number only this machine measured (a timing from a local script) goes in an element with `inline-reason="<where it was measured>"`, never in the title or the first line.
- **Identifiers that contain digits** (a pull request number, a finding id such as F1, a severity such as S2, step numbers) go in an element that carries `inline-reason="…"`.
- **Pick narrowly.** The picked result is stored with the page, so never pick a field that holds a media link (`video_url`, `hardware_metrics_url`).
- **Table columns are top-level fields** of each row. A dotted column such as `value.status` passes the check but doesn't render, so look at the preview.
- **No images, video, scripts, external links or literal colours.** Style with `var(--rv-*)` tokens only; the host brands the page and switches light and dark. A session's screenshots and video stay in its Revyl report, and the page names the session.
- **End with an action:** an `<rv-action do="ask_follow_up">` whose label is the reader's next question, usually the biggest gap.

### Queries for a device session

`frames/$FRAME.queries.json`, with the session id the skill started (one pair per session; name the second pair `run2`, `steps2`):

```json
{
  "run": {"tool": "reports.inspect", "arguments": {"reference_id": "<session id>", "id_kind": "session", "section": "overview"}, "pick": "items.0.value"},
  "steps": {"tool": "sessions.report", "arguments": {"session_id": "<session id>"}, "pick": "steps"}
}
```

`run` gives `validations_passed`, `total_validations`, `duration_seconds`, `platform`, `os_version`, `session_id` (and `device_model` on a simulator or emulator); `steps` gives one row per step with `execution_order`, `step_type`, `step_description` and `effective_status`. For anything else, learn the result's shape first with `revyl tools describe <tool> --json` and `revyl tools call <tool> -`, and bind only fields you saw.

### The frame

`frames/$FRAME.html`, the shape every skill starts from:

```html
<style>
.muted { color: var(--rv-text-muted); font-size: var(--rv-text-sm); }
</style>
<h1><what was checked, 12 words or fewer></h1>
<p><strong>PASS.</strong> <what was checked>: <rv-value query="run" field="validations_passed"></rv-value> of <rv-value query="run" field="total_validations"></rv-value> checks passed in <rv-value query="run" field="duration_seconds" fmt="duration"></rv-value> on <rv-value query="run" field="platform" fmt="text"></rv-value>.</p>
<rv-table query="steps" where="step_type=validation" columns="execution_order:int,step_description,effective_status" labels="Step,Check,Status"></rv-table>
<details><summary>Evidence</summary>
<rv-table query="steps" columns="execution_order:int,step_type,step_description,effective_status" labels="Step,Kind,What,Status"></rv-table>
</details>
<p class="muted">Not covered: <the main gaps, in a few words>.</p>
<p class="muted">Session <rv-value query="run" field="session_id" fmt="text"></rv-value>; screenshots and video are in its Revyl report.</p>
<rv-action do="ask_follow_up" variant="primary"><the reader's next question></rv-action>
```

Write the verdict word in the first line as the skill gave it (PASS, FAIL, INCONCLUSIVE, REPRODUCED, NOT REPRODUCED). Each skill's own rows, such as findings or cells, go where its SKILL.md says.

### Check, preview, publish

```bash
export REVYL_AGENT="<your agent's name>"   # attributes the revision
revyl artifact check "$OUT/artifact" --json --intent "<skill>: check the result page"      # fix every error, then check again
revyl artifact preview "$OUT/artifact" --json --intent "<skill>: preview the result page"  # writes .revyl-artifact-preview.html
```

Open the preview and look at it: every value bound, every table rendered, nothing cut off. Run the leak check below on the folder and the preview, which holds the captured values. Then publish and print the link:

```bash
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the result page"   # prints artifact_id
revyl artifact link <artifact id> --json
```

`push` runs the same check and changes nothing when it fails. The page's action button shows only where the Revyl app can run it, so the page must read complete without it.

## The self-contained page (fallback)

One file, `$OUT/result.html`, with no external requests: inline CSS, no scripts, fonts or trackers, screenshots as data URIs scaled to 1280 pixels wide (`ffmpeg -vf scale=1280:-2`). The same order and word budget as the artifact; numbers are typed here, from the JSON the run saved.

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title><title></title>
<style>
  body { font: 15px/1.5 system-ui, sans-serif; max-width: 760px; margin: 2rem auto; padding: 0 1rem; color: #1a1a1a; }
  .pass { color: #0a7d3b; } .fail { color: #b42318; } .inconclusive { color: #8a6100; }
  table { border-collapse: collapse; width: 100%; } td, th { border-bottom: 1px solid #ddd; padding: .3rem .5rem; text-align: left; }
  img { max-width: 100%; } .muted { color: #666; font-size: .9em; }
  @media (prefers-color-scheme: dark) { body { background: #111; color: #eee; } td, th { border-color: #333; } .muted { color: #9a9a9a; } }
</style></head><body>
<h1><title></h1>
<p><strong class="pass">PASS.</strong> <what was checked>: 3 of 3 checks passed in 2m 10s on web.</p>
<table><tr><th>Check</th><th></th></tr><tr><td><what it proves></td><td>✓</td></tr></table>
<details><summary>Evidence</summary>
  <figure><img src="data:image/png;base64,…" alt="<what the screenshot shows>"><figcaption>step 6</figcaption></figure>
</details>
<p class="muted">Not covered: <the main gaps>.</p>
<p class="muted">Session <session id> · <a href="<report_url>">report</a> (Revyl sign-in)</p>
</body></html>
```

Inline a screenshot without `base64 -w0`, which macOS lacks: `printf 'data:image/png;base64,'; base64 < shot.png | tr -d '\n'`.

## The leak check

A page gets forwarded. Before anything leaves this machine, mask what doesn't belong on it: emails, tokens and keys, sign-in or signed links (any `download_url`, any URL with `token=`, `code=`, `sig=`, `Signature=` or `Expires=`), private preview hosts, and customer data that isn't the run's own prefixed test data. The session's `report_url` stays: only members of its organization can open it. Open every screenshot you inline, and box out an email, a URL bar with a private host or a token with `ffmpeg -vf "drawbox=x=…:y=…:w=…:h=…:color=black:t=fill"`.

Then run this on the page, the artifact folder and its preview. Any hit stops the push and the hand-off until it's fixed:

```bash
for f in "$OUT/result.html" "$OUT"/artifact/manifest.json "$OUT"/artifact/frames/* "$OUT/artifact/.revyl-artifact-preview.html"; do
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
