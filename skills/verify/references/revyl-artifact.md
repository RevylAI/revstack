# The result page

<!-- Shared by every revstack skill. Edit docs/revyl-artifact.md, then run node scripts/sync-shared.mjs. -->

After cleanup, return `Page: <link> (your Revyl organization)` under the verdict. Skip for Markdown only or when /proof collects this run. Never post elsewhere.

## Compose

One answer, then the evidence. Keep the exact verdict. Distinguish a pass with a finding from a failed check; name gaps, retries and inconclusive attempts. Use `held`, `broken` or `uncertain` for status, never colour alone. For neutral observations omit the status class.

Show the decisive image in the first 400 px. Follow with only distinct evidence, usually one to three more images. One caption per moment: outcome, then quiet source. No repeated cards. Use `split` for a crop beside its caption, `pair` around two matched figures, or a full-width figure for wide evidence. A command-only result gets the measured value or short output instead.

Take the validation's `actions[].screenshot_reference` from `revyl device report --session-id <id> --json`, resolve with `revyl agent evidence <reference> --json`, fetch its `download_url` immediately and discard the URL. Or use the run's immediate screenshot. Check session and step. Crop to the claim without losing context. Never draw missing evidence.

## Link the reports

For **each** distinct session read `report_url` from the CLI report, never the viewer, a short ID or a share link. Accept only the configured HTTPS Revyl app origin followed by `/sessions/report?sessionId=<full session UUID>` matching this run. No credentials, fragments or extra parameters. Use that exact path and query in a plain anchor: the Revyl host handles navigation. Label one “View session”, several by skill and purpose, including retries and smoke runs. No trustworthy destination? Omit the control and say why. No sessions? Omit the nav.

Use the verified absolute links in local files and alongside the page in the reply. Older hosts may refuse links; remove anchors there, never simulate them. Never make sessions public.

## Mask, then check for leaks

Before **check** or handoff, open every image. Mask emails, credentials, private hosts, signed links and other people's data. Escape text and attributes. Set `PRIVATE_HOST` when applicable. Any hit stops publication.

```bash
ffmpeg -i shot.png -vf "drawbox=x=X:y=Y:w=W:h=H:color=black:t=fill,crop=W:H:X:Y,scale='min(1440,iw)':-2" -q:v 3 masked.jpg
for f in "$OUT"/artifact/manifest.json "$OUT"/artifact/frames/* "$OUT"/artifact/.revyl-artifact-preview.html "$OUT"/{result,proof}.html; do
  [ -f "$f" ] || continue
  sed -E 's#data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+#data:…#g' "$f" | grep -qiE \
    -e '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' -e 'X-Amz-|Signature=|[?&](token|code|sig|Expires|key)=' \
    -e 'eyJ[A-Za-z0-9_-]{8,}\.' -e '(^|[^A-Za-z0-9_])(sk|ghp|gho|rvl|pk)_[A-Za-z0-9]{16,}' \
    -e 's3\.amazonaws\.com|storage\.googleapis\.com|cloudfront\.net' ${PRIVATE_HOST:+-e "$PRIVATE_HOST"} && echo "LEAK in $f"
done
```

## Build and push

In `$OUT/artifact/`, use `manifest.json` with `{"title":"<plain phrase>","frames":[{"id":"<new UUID>","title":"Result"}]}` and `frames/<id>.html` under 1 MiB. Copy the frame; substitute actual dimensions and masked session snapshots. For verified Atlas observations prefer `rv-screen`, `rv-zoom` or `rv-compare`; read `revyl skill show artifacts --reference <element>` first. Follow the kit's query binding rules. Never substitute session IDs for observation IDs or expose an unmasked original.

```html
<style>
.story { max-width: 800px; color: var(--rv-text-body); font: var(--rv-text-md)/1.5 var(--rv-font-sans); overflow-wrap: anywhere }
.story h1 { margin: 0 0 8px; letter-spacing: -.025em; text-wrap: balance }
.held { color: var(--rv-status-complete) }
.broken { color: var(--rv-status-danger) }
.uncertain { color: var(--rv-status-pending) }
.story small, .byline, .sources { color: var(--rv-text-muted); font-size: var(--rv-text-sm) }
.byline, .sources, .sources nav { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px }
.byline { gap: 8px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid var(--rv-border) }
.byline svg { color: var(--rv-brand-strong) }
.story figure { margin: 0; min-width: 0 }
.story figure + figure, .story .pair, .story p, .story .pair + figure { margin-top: 24px }
.story .image { width: 100%; background: var(--rv-surface-muted) center / contain no-repeat; outline: 1px solid var(--rv-border); outline-offset: -1px; border-radius: var(--rv-radius-md) }
.story figcaption { margin-top: 12px }
.story strong, .story small { display: block }
.story strong { color: var(--rv-text); font-weight: 500 }
.story small { margin-top: 4px }
.story .split, .story .pair { display: grid; gap: 24px; align-items: center; grid-template-columns: minmax(0, 55%) minmax(0, 1fr) }
.story .split figcaption > span { display: block; margin-bottom: 4px; font: 500 var(--rv-text-sm)/1.5 var(--rv-font-sans) }
.story .split figcaption, .story .pair figure { margin: 0 }
.story .split + p { border-top: 1px solid var(--rv-border); padding-top: 16px; max-width: none }
.story .split strong, .story .measure { font: 600 var(--rv-text-lg)/1.25 var(--rv-font-display); text-wrap: balance }
.story .pair { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start }
.story .measure { font-variant-numeric: tabular-nums }
.sources { margin-top: 24px; padding-top: 12px; border-top: 1px solid var(--rv-border); justify-content: space-between }
.sources a { color: var(--rv-link); text-decoration: underline; text-underline-offset: 4px; padding-block: 4px }
.sources a:focus-visible { outline: 2px solid var(--rv-link); outline-offset: 2px }
@media (max-width: 680px) {
  .story .split, .story .pair { grid-template-columns: minmax(0, 1fr) }
  .story .split { gap: 12px }
}
</style>
<article class="story">
<h1><span class="held">PASS</span> · {what held}</h1>
<div class="byline"><svg width="20" height="20" viewBox="64 64 384 384" aria-hidden="true" fill="currentColor"><path d="M219 117 80 256l139 139 37-37-102-102 102-102zM293 117l139 139-139 139-37-37 102-102-102-102zM256 191l65 65-65 65-65-65z"/></svg>Revyl /{skill} · {change} · {environment}</div>
<figure class="split">
  <div class="image" role="img" aria-label="{visible evidence}" style="max-width:{width}px;aspect-ratio:{width}/{height};background-image:url(data:image/jpeg;base64,{bytes})"></div>
  <figcaption><span class="uncertain">{finding or check label}</span><strong>{outcome}</strong><small>{source or limitation}</small></figcaption>
</figure>
<footer class="sources"><nav aria-label="Session reports"><a href="{verified report path and query}">View session</a></nav>Checked with Revyl · {UTC time}</footer>
</article>
```

```bash
revyl artifact check "$OUT/artifact" --strict --json --intent "validate result"
revyl artifact preview "$OUT/artifact" --offline --json --intent "inspect result"
```

Fix rejections and warnings. Exit 69 (`validation_unavailable`): use plain HTML without kit elements or queries. Inspect narrow/wide, light/dark and scan again. Offline previews lack host navigation and live captures. Check each link against its report. Only publish when authorized.

```bash
revyl artifact push "$OUT/artifact" --json --intent "publish result"
revyl artifact open <artifact_id> --no-open --json --intent "get page URL"
```

Reuse the folder for revisions. If unavailable, wrap the plain frame in standalone HTML with local colour and type defaults. Return `Page: $OUT/result.html (local: <why>)` instead.
