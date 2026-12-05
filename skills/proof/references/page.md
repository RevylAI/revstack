# The proof page and the summary

## The page

One HTML file, `$OUT/proof.html`, with no external requests: inline CSS, images and clips as data URIs, the Revyl mark as inline SVG, no scripts, fonts or trackers. It must read well printed, on a phone, and in light and dark mode. Sections, in order:

1. **Header:** the overall verdict badge (PASS green, FAIL red, INCONCLUSIVE amber), the verdict sentence, and a stats row: each skill's verdict, findings by severity, sessions, and device-minutes used against the budget.
2. **The change:** `<base>..<head>` or the pull request and its title.
3. **The plan:** the plan block from [plan.md](plan.md): every skill with its reason or why it wasn't planned, new or reused runs, and minutes planned and used.
4. **Environment and build:** platform, browser or device and OS, screen size, build version or "URL build", the commit or deploy sha the runs confirmed and the evidence for it (`E<n>`), and the CLI version.
5. **One section per skill,** in plan order, each opening with the skill's verdict and one sentence:
   - **Checks:** one card per check, including the false control: the statement, the result, one line on what it proves, its screenshot (`<figure>` with a caption naming the evidence id, the session and the step), and the validator's reasoning, redacted and cut to two sentences (its last paragraph is usually the conclusion).
   - **Findings,** when there are any: id, severity, what happened, repro, reproduced `N of M`, evidence ids, the changed area, and whether it's caused by the change, also on the base, or outside the change.
   - **Clip,** when one helps: `<video controls muted playsinline>` with its caption: what it shows, and its start and end in the session video.
6. **Not covered:** one combined list across skills, each item with what, which skill, and why: skills not planned or not run, checks without evidence, probes that didn't run.
7. **Evidence index:** each `E<n>` with its kind, skill, session, step id and the command it came from.
8. **Sessions:** session ids and `report_url`s (signed-in Revyl members only), per skill, when they ran, and whether each was new or reused.
9. **Footer:** the small Revyl mark and "Proof by Revyl", linking to `https://revyl.ai`, muted and below everything else, exactly as in the skeleton. It never sits beside the verdict or the evidence, and it carries no tracking: a plain link, no query string.

Every sentence in sections 1 to 5 that states a fact cites at least one `E<n>`. A fact with no evidence moves to Not covered.

### Skeleton

```html
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="revstack /proof (Revyl)"><meta name="color-scheme" content="light dark">
<title>Proof: <verdict> - <change></title>
<style>
  body { font: 15px/1.5 system-ui, sans-serif; color: #1a1a1a; max-width: 980px; margin: 0 auto; padding: 24px; }
  .badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-weight: 700; color: #fff; }
  .pass { background: #1f8a4c; } .fail { background: #c62828; } .inconclusive { background: #b26a00; }
  .stats { display: flex; gap: 24px; flex-wrap: wrap; margin: 12px 0 24px; }
  .card { border: 1px solid #ddd; border-radius: 10px; padding: 16px; margin: 16px 0; break-inside: avoid; }
  figure { margin: 12px 0 0; } figure img, video { max-width: 100%; border: 1px solid #ddd; border-radius: 6px; }
  figcaption, .meta { color: #666; font-size: 13px; }
  table { border-collapse: collapse; width: 100%; } td, th { border-bottom: 1px solid #eee; padding: 6px 8px; text-align: left; vertical-align: top; }
  code { font-size: 13px; }
  .revyl { margin: 48px 0 8px; padding-top: 12px; border-top: 1px solid #eee; font-size: 12px; opacity: .6; }
  .revyl a { color: inherit; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; }
  .revyl a:hover { opacity: 1; text-decoration: underline; } .revyl svg { width: 14px; height: 14px; }
  @media (prefers-color-scheme: dark) {
    body { background: #121212; color: #e4e4e4; } a { color: #9db8ff; }
    .card, figure img, video { border-color: #333; } td, th, .revyl { border-color: #2a2a2a; }
    figcaption, .meta { color: #9a9a9a; }
  }
</style></head>
<body>
<header>
  <p class="meta">Proof · <run id> · <date></p>
  <h1><span class="badge pass">PASS</span> <verdict sentence></h1>
  <div class="stats"><div><b>PASS</b><br>/verify</div><div><b>PASS</b><br>/chaos</div><div><b>0</b><br>findings</div><div><b>12 of 45</b><br>device-minutes</div></div>
</header>
<section><h2>The change</h2><p><code>abc1234..def5678</code> · <pull request title> (E1)</p></section>
<section><h2>The plan</h2><table>…</table><p class="meta">Budget 45 device-minutes · used 12</p></section>
<section><h2>Environment and build</h2><table>…</table></section>
<section><h2><span class="badge pass">PASS</span> /verify</h2><p><one sentence></p>
  <div class="card"><h3>✓ <check statement></h3><p><what it proves> (E3)</p>
    <figure><img src="data:image/png;base64,…" alt="<what the screenshot shows>"><figcaption>E3 · session <short id> · step <short id> · validator's screenshot</figcaption></figure>
    <p class="meta">Validator: <reasoning, redacted, two sentences></p></div>
  <h3>Clip</h3><video controls muted playsinline src="data:video/mp4;base64,…"></video><p class="meta">E7 · <what it shows>, 2:41–2:55 of the session video</p>
</section>
<section><h2><span class="badge pass">PASS</span> /chaos</h2>…</section>
<section><h2>Not covered</h2><ul><li><what> - <why></li></ul></section>
<section><h2>Evidence</h2><table>…</table></section>
<section><h2>Sessions</h2><p><code><session id></code> · <a href="<report_url>">session report</a> (Revyl sign-in)</p></section>
<footer class="revyl"><a href="https://revyl.ai"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Proof by Revyl</a></footer>
</body></html>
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

The mark is Revyl's own logo (`revyl-mark.svg`), inlined so the page makes no request; keep its paths and colors as they are. The summary carries no branding.

A page over about 8 MB is too big to share easily: scale the screenshots to 1280 pixels wide (`ffmpeg -vf scale=1280:-2`), and shorten the clip before you drop any evidence.

## The summary

`$OUT/summary.md`, short enough for a pull request comment, with no images or links that need a signature:

```markdown
**Proof: PASS**: <verdict sentence>
- Change: `abc1234..def5678` (<pull request or branch>)
- Environment: <platform, browser or device and OS>, <build or deploy sha>
- /verify PASS: ✓ <check 1> · ✓ <check 2> · ✓ <false control came back false>
- /chaos PASS: <probes run>, <findings, or none>
- /repro PASS: <bug> no longer reproduces on this build (<N of M attempts>)
- Not planned: <skills, and why in a few words>
- Findings: <none, or F1 S2 <what> (reproduced 2 of 2, caused by the change or not)>
- Not covered: <the main items>
- Session: <report_url> (Revyl sign-in) · Full proof page: attached as `proof.html`
```

When the person asks to post it, the summary is the comment. Screenshots in a comment need a public URL, which only `revyl session publish` gives, and publishing makes that session's report public: ask before you do it, and say in the comment which session is public.
