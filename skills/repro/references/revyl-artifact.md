# The result page: a Revyl artifact

<!-- Shared by every revstack skill. The source is docs/revyl-artifact.md in the revstack repository; scripts/sync-shared.mjs copies it into each skill's references/, so edit the source, not a copy. -->

After the verdict block, hand back one page in Revyl: an artifact only members of the person's organization can open. Skip it when the person asks for Markdown only, and when /proof runs the skill: /proof builds one page for every skill it ran. Add one line under the verdict block: `Page: <link> (your Revyl organization)`.

## What the page holds

Nothing but:

1. **The verdict** on one line: `PASS · <what was checked, 10 words or fewer>`.
2. **Two to four large images,** findings and failed checks first, each with one plain caption line under it, such as `Reload mid-save kept the step`.
3. **One small footer line:** the Revyl mark, `Checked with Revyl`, the session id and `snapshot <UTC time>`.

No tables, grids, check lists, buttons or other sections. A check no screen proves, such as a command's output, gets one plain line instead of an image.

## Picking and sizing the images

- Take each image at the moment its check is proven: the validation step's screenshot (`revyl device report --session-id <id> --json` gives `steps[].actions[].screenshot_reference`; `revyl agent evidence <reference> --json` resolves it to a `download_url` you fetch at once and never keep), or a `revyl device screenshot --out` taken as the very next command.
- Pick the ones that prove the most; skip setup screens and near-duplicates.
- Each image must read at full frame width: when a full screen's text would be small, crop the region that proves the caption. Never scale a crop up:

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

`$OUT/artifact/manifest.json` is `{"title": "<plain phrase>", "frames": [{"id": "<a new UUID>", "title": "Result"}]}`, and `$OUT/artifact/frames/<id>.html` is the page. Revyl refuses `<img>`, scripts, links and outside URLs in a frame, so each image is a `data:` background with its own `aspect-ratio`. Style only with `var(--rv-*)` tokens, and keep the frame under 1 MiB.

```html
<style>
.verdict { font-size: var(--rv-text-lg); font-weight: 600; margin: 0 0 var(--rv-space-4); }
.pass { color: var(--rv-status-complete); } .fail { color: var(--rv-status-danger); } .inconclusive { color: var(--rv-status-pending); }
figure { margin: 0 0 var(--rv-space-5); } figcaption { margin-top: var(--rv-space-2); }
.shot { width: 100%; background: center / contain no-repeat; border: 1px solid var(--rv-border); border-radius: var(--rv-radius-md); }
footer { margin-top: var(--rv-space-5); color: var(--rv-text-muted); font-size: var(--rv-text-xs); display: flex; gap: 6px; align-items: center; }
</style>
<p class="verdict"><span class="pass">PASS</span> · <what was checked></p>
<figure style="max-width: <width>px"><div class="shot" role="img" aria-label="<what it shows>" style="aspect-ratio: <width> / <height>; background-image: url(data:image/jpeg;base64,…)"></div><figcaption><one plain line></figcaption></figure>
<footer><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="14" height="14" aria-hidden="true"><rect width="512" height="512" rx="96" fill="#252041"/><g fill="#DDD7FF"><path d="M219 117 80 256l139 139 37-37-102-102 102-102z"/><path d="m293 117 139 139-139 139-37-37 102-102-102-102z"/><path d="m256 191 65 65-65 65-65-65z"/></g></svg>Checked with Revyl · session <session id> · snapshot <UTC time></footer>
```

```bash
revyl artifact preview "$OUT/artifact" --offline --json --intent "<skill>: preview the page"
revyl artifact push "$OUT/artifact" --json --intent "<skill>: publish the page"        # prints artifact_id
revyl artifact open <artifact id> --no-open --json --intent "<skill>: print the link"   # the link is its url
```

Look at the preview first: every image readable and masked. A later run pushes a new revision from the same folder. When `revyl artifact check --strict` exits 0, the backend validates pages and the images may be `<rv-screen>` elements instead.

If the CLI has no `revyl artifact`, or a push fails for a reason you can't fix, save the same page as `$OUT/result.html` with literal colours in place of the tokens, and write `Page: <path> (local: <the reason>)`.
