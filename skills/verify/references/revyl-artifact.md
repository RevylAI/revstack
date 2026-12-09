# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

After the verdict block, hand back one page in Revyl: an artifact only members of the person's organization can open. Skip it when the person asks for Markdown only, or when /proof runs the skill (it builds one page for all). Add one line under the verdict block: `Page: <link> (your Revyl organization)`.

## What the page holds

1. **The verdict:** a PASS, FAIL or INCONCLUSIVE badge, a title saying what was checked in 10 words or fewer, and one muted line naming the skill and the change.
2. **Two to four large images,** findings and failed checks first, each with one plain caption line under it, such as `Reload mid-save kept the step`.
3. **One small footer line:** `Checked with Revyl`, the session id and `snapshot <UTC time>`.

Nothing else: no tables, lists or buttons. A check only a command proves gets one plain line instead of an image.

## Picking and sizing the images

- Take each image at the moment its check is proven: the validation step's screenshot (`revyl device report --session-id <id> --json` gives `steps[].actions[].screenshot_reference`; `revyl agent evidence <reference> --json` resolves it to a `download_url` you fetch at once and never keep), or a `revyl device screenshot --out` taken as the very next command.
- Pick the ones that prove the most; skip setup screens and near-duplicates.
- Each image must read at the page's width (760 pixels): when a full screen's text would be small, crop the region that proves the caption. Never scale a crop up:

```bash
ffmpeg -loglevel error -y -i shot.png -vf "crop=W:H:X:Y,scale='min(960,iw)':-2" -q:v 4 shot.jpg   # drop crop= for a full screen
```

## Mask, then check for leaks

Before anything leaves this machine, open every image and box out emails, tokens, sign-in or signed links, private preview hosts and other people's data: `ffmpeg -vf "drawbox=x=…:y=…:w=…:h=…:color=black:t=fill"`. Then scan the folder; any hit stops the push:

```bash
for f in "$OUT"/artifact/manifest.json "$OUT"/artifact/frames/* "$OUT/result.html"; do [ -f "$f" ] || continue
  sed -E 's#data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+#data:…#g' "$f" | grep -n -E \
    -e '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' -e 'X-Amz-|Signature=|[?&](token|code|sig|Expires)=' \
    -e 'eyJ[A-Za-z0-9_-]{8,}\.' -e '(^|[^A-Za-z0-9_])(sk|ghp|gho|rvl|pk)_[A-Za-z0-9]{16,}' \
    -e 's3\.amazonaws\.com|storage\.googleapis\.com|cloudfront\.net' ${PRIVATE_HOST:+-e "$PRIVATE_HOST"} && echo "LEAK in $f"
done
```

## Build and push

`$OUT/artifact/manifest.json` is `{"title": "<plain phrase>", "frames": [{"id": "<a new UUID>", "title": "Result"}]}`, and `$OUT/artifact/frames/<id>.html` is the page. Revyl refuses `<img>`, scripts, links and outside URLs in a frame, so each image is a `data:` background with its own width and `aspect-ratio`. Copy this frame and fill it in; its style uses only Revyl's `var(--rv-*)` tokens, so it suits light and dark mode. The badge class is `pass`, `fail` or `inconclusive`; a caption's mark is `ok` ✓, `no` ✗ or `unsure` ?, and a finding adds a pill with its id and severity (`fail` for S1 and S2, `inconclusive` for S3 and S4). Keep the frame under 1 MiB.

```html
<style>
.page { max-width: 760px; margin: 0 auto; padding: var(--rv-space-5) 0 var(--rv-space-6); color: var(--rv-text); font-family: var(--rv-font-sans); }
.head { margin: 0 0 var(--rv-space-6); }
.badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: var(--rv-text-xs); font-weight: 600; letter-spacing: 0.06em; }
.pass { color: var(--rv-status-complete); background: var(--rv-status-complete-surface); }
.fail { color: var(--rv-status-danger); background: var(--rv-status-danger-surface); }
.inconclusive { color: var(--rv-status-pending); background: var(--rv-status-pending-surface); }
h1 { margin: var(--rv-space-3) 0 var(--rv-space-1); font-family: var(--rv-font-display); font-size: var(--rv-text-xl); font-weight: 600; line-height: 1.2; }
.sub { margin: 0; color: var(--rv-text-muted); font-size: var(--rv-text-sm); }
.card { margin: 0 0 var(--rv-space-5); overflow: hidden; background: var(--rv-surface-raised); border: 1px solid var(--rv-border); border-radius: var(--rv-radius-lg); box-shadow: 0 1px 2px color-mix(in srgb, var(--rv-text) 6%, transparent), 0 8px 24px color-mix(in srgb, var(--rv-text) 5%, transparent); }
.stage { padding: var(--rv-space-4); background: var(--rv-surface-muted); border-bottom: 1px solid var(--rv-border); }
.shot { margin: 0 auto; background: center / contain no-repeat; border-radius: var(--rv-radius-md); box-shadow: 0 0 0 1px var(--rv-border); }
.card figcaption { display: flex; gap: var(--rv-space-2); align-items: baseline; padding: var(--rv-space-3) var(--rv-space-4); font-size: var(--rv-text-md); line-height: 1.45; }
.ok, .no, .unsure { flex: none; font-weight: 700; } .ok { color: var(--rv-status-complete); } .no { color: var(--rv-status-danger); } .unsure { color: var(--rv-status-pending); }
.pill { flex: none; padding: 1px 8px; border-radius: 999px; font-size: var(--rv-text-xs); font-weight: 600; white-space: nowrap; }
footer { display: flex; justify-content: center; gap: 6px; align-items: center; margin-top: var(--rv-space-6); color: var(--rv-text-muted); font-size: var(--rv-text-xs); }
</style>
<div class="page">
<header class="head"><span class="badge pass">PASS</span><h1><what was checked, 10 words or fewer></h1><p class="sub"><the skill> · <the change> · <the environment></p></header>
<figure class="card"><div class="stage"><div class="shot" role="img" aria-label="<what it shows>" style="max-width: <width>px; aspect-ratio: <width> / <height>; background-image: url(data:image/jpeg;base64,…)"></div></div><figcaption><span class="no">✗</span><span class="pill inconclusive">F1 · S3</span><span><one plain line></span></figcaption></figure>
<figure class="card"><div class="stage"><div class="shot" role="img" aria-label="<what it shows>" style="max-width: <width>px; aspect-ratio: <width> / <height>; background-image: url(data:image/jpeg;base64,…)"></div></div><figcaption><span class="ok">✓</span><span><one plain line></span></figcaption></figure>
<footer><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="14" height="14" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Checked with Revyl · session <session id> · snapshot <UTC time></footer>
</div>
```

```bash
revyl artifact preview "$OUT/artifact" --offline --json --intent "<skill>: preview the page"
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the page"        # prints artifact_id
revyl artifact open <artifact id> --no-open --json --intent "<skill>: print the link"   # the link is its url
```

Look at the preview first: every image readable and masked. A later run pushes a new revision from the same folder. When `revyl artifact check --strict` exits 0, the backend validates pages and the images may be `<rv-screen>` elements instead.

If the CLI has no `revyl artifact`, or a push fails for a reason you can't fix, save the same page as `$OUT/result.html` with literal colours in place of the tokens, and write `Page: <path> (local: <the reason>)`.
