# The Revyl print editions

<!-- Shared by every revstack skill. Edit docs/revyl-artifact.md, then run node scripts/sync-shared.mjs. -->

After cleanup, return `Page: <link> (your Revyl organization)` under the verdict. Skip for Markdown only or when /proof collects this run. Never post elsewhere.

## Compose

Keep `@@VERDICT@@` exact. Give `@@TITLE@@` a short outcome with one phrase in `<em>`. Name the run and material gaps in `@@SOURCE@@`. Distinguish findings from failures; preserve retries and inconclusive attempts.

Show decisive evidence in the first 400 px. Crop to a complete control or state, not a clipped panel or text strip. Mount each photo with a short step or state label. Pair related moments in `.pair`. Style only the surround and `.print` illustration; never filter, redraw or cover evidence. For text results quote the measured value or output.

Resolve the validation's `actions[].screenshot_reference` from `revyl device report --session-id <id> --json` with `revyl agent evidence <reference> --json`. Fetch `download_url` immediately and discard the URL. Or use the run's immediate screenshot. Check session and step.

## Link the reports

Use only CLI `report_url`: configured HTTPS Revyl app origin plus `/sessions/report?sessionId=<full session UUID>` matching the source session. No credentials, fragments, extra parameters, viewer or share links. Use the exact path and query in the frame.

Make each distinct session one clickable ticket beside its evidence. First the pictured run, then related attempts or smoke checks. Name the purpose; use `total_steps` when available. Link shared sessions once. No sessions? Omit navigation. Unverified destination? Omit its ticket and say why.

Use verified absolute links locally and in the reply. If a host rejects links, remove the tickets. Never simulate controls or make sessions public.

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

In `$OUT/artifact/` use `manifest.json` with `{"title":"<plain phrase>","frames":[{"id":"<new UUID>","title":"Result"}]}` and `frames/<id>.html` under 1 MiB. Copy the frame template below. Set `@@SKILL@@` to this skill's folder name. Base64-encode its `references/edition.webp` and `references/paper.webp` without newlines into `@@ART@@` and `@@PAPER@@`. Never use README images or fetch art. Missing assets? Use plain single-column HTML without the print stylesheet.

Fill `@@TIME@@` with UTC snapshot time and `@@LEAD@@` and `@@MORE@@` with figures. Mount width is crop width plus 22 px. Omit empty sections. Escape dynamic values. For verified, safe Atlas originals use `rv-screen`, `rv-zoom` or `rv-compare`; consult `revyl skill show artifacts --reference <element>` for bindings.

```html
<figure>
  <div class="mount" style="max-width:{mountWidth}px">
    <div class="image" role="img" aria-label="{visible evidence}" style="aspect-ratio:{width}/{height};background-image:url(data:image/jpeg;base64,{bytes})"></div>
    <b>{observed state}</b>
  </div>
  <figcaption>
    <strong>{outcome}</strong><small>{limitation}</small>
    <nav aria-label="{check} sessions">
      <a href="{verified path and query}"><span>{purpose}<small>Session · {total_steps} steps</small></span></a>
    </nav>
  </figcaption>
</figure>
```

Frame template:

```html
<style>
body { margin:0; padding:0; max-width:none }
.edition {
  --rule:color-mix(in srgb,var(--rv-text) 38%,transparent);
  --ink:color-mix(in srgb,var(--rv-series-2) 64%,var(--rv-text));
  --paper:url(data:image/webp;base64,@@PAPER@@);
  --art:url(data:image/webp;base64,@@ART@@);
  --space:clamp(20px,4vw,52px);
  box-sizing:border-box; position:relative; isolation:isolate;
  background:var(--paper) repeat; color:var(--rv-text);
  display:grid; grid-template-columns:55% minmax(0,1fr);
  grid-template-areas:"mast mast" "title art" "lead art" "body body" "foot foot";
  align-content:start; padding:0 var(--space); overflow-wrap:anywhere;
  font:400 var(--rv-text-md)/1.45 var(--rv-font-sans);
}
.edition * { box-sizing:border-box; min-width:0 }
.edition .mast,.edition footer,.edition nav,.edition .brand { display:flex; align-items:center; flex-wrap:wrap; gap:8px 16px }
.edition .mast,.edition footer { justify-content:space-between; font:500 var(--rv-text-sm)/1.4 var(--rv-font-mono) }
.edition .mast { grid-area:mast; padding:20px 0 16px; border-bottom:1px solid }
.edition .brand { gap:8px; font:600 24px/1 var(--rv-font-display); letter-spacing:-.04em }
.edition .brand i { font:italic 24px/1 Georgia,serif }
.edition .verdict { display:inline-flex; align-items:center; gap:8px; font-weight:600 }
.edition .verdict:before { content:""; display:block; width:10px; height:10px; background:currentColor; transform:rotate(45deg) }
.edition .title { grid-area:title; padding:var(--space) 20px 24px 0 }
.edition h1 { margin:0; color:inherit; font:600 clamp(44px,7.4vw,92px)/.95 var(--rv-font-display); letter-spacing:-.065em; text-wrap:balance }
.edition h1 em { font:italic 1.06em/.94 "Times New Roman",Times,serif; letter-spacing:-.06em }
.edition .deck { margin:16px 0 0; font:500 var(--rv-text-sm)/1.5 var(--rv-font-mono) }
.edition .print { grid-area:art; background:var(--art) center/cover no-repeat; margin-right:calc(-1 * var(--space)); min-height:clamp(290px,48vw,640px); mix-blend-mode:multiply }
.edition .lead { grid-area:lead; padding:0 32px 28px 0; align-self:start }
.edition .more { grid-area:body; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:var(--space); border-top:1px solid var(--rule); padding:24px 0 }
.edition .more>:only-child { grid-column:1/-1 }
.edition figure,.edition p { margin:0 }
.edition .image { width:100%; background:center/contain no-repeat }
.edition .mount {
  position:relative; isolation:isolate; display:grid; gap:8px; width:100%;
  color:var(--rv-bg); padding:8px 14px 14px 8px;
}
.edition .mount:before,.edition .mount:after { content:""; position:absolute; z-index:-1 }
.edition .mount:before { inset:0 6px 6px 0; background:var(--ink) }
.edition .mount:after { inset:6px 0 0 6px; border:1px solid var(--ink); z-index:-2 }
.edition .mount .image { outline:1px solid var(--rule) }
.edition .mount b { display:flex; justify-content:space-between; gap:4px; font:500 var(--rv-text-sm)/1.2 var(--rv-font-mono) }
.edition .mount b:after { content:""; width:6px; border-inline:1px solid; margin:2px 0 }
.edition .pair { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr)); gap:12px; align-items:start }
.edition figcaption { margin-top:20px }
.edition strong { display:block; font:600 var(--rv-text-lg)/1.15 var(--rv-font-display); letter-spacing:-.025em }
.edition small { display:block; margin-top:6px; font:400 var(--rv-text-md)/1.4 var(--rv-font-sans) }
.edition footer { grid-area:foot; border-top:1px solid; padding:12px 0 20px }
.edition time { margin-left:auto }
.edition nav { margin-top:14px; gap:10px }
.edition nav a {
  --stub:38px;
  display:grid; grid-template-columns:1fr var(--stub); flex:1 1 160px; max-width:260px;
  color:var(--rv-bg); background:var(--ink); text-decoration:none;
  clip-path:polygon(0 0,calc(100% - var(--stub) - 5px) 0,calc(100% - var(--stub)) 5px,calc(100% - var(--stub) + 5px) 0,100% 0,100% 100%,calc(100% - var(--stub) + 5px) 100%,calc(100% - var(--stub)) calc(100% - 5px),calc(100% - var(--stub) - 5px) 100%,0 100%);
}
.edition nav a+a { color:var(--ink); background:color-mix(in srgb,var(--ink) 8%,var(--rv-bg)); outline:1px solid; outline-offset:-1px }
.edition nav span { padding:10px 8px 10px 14px; font:italic 22px/1.1 Georgia,serif; letter-spacing:-.025em }
.edition nav small { font:500 var(--rv-text-sm)/1.3 var(--rv-font-mono); letter-spacing:0; margin-top:4px }
.edition nav a:after {
  content:"↗" / ""; display:grid; place-items:center; align-self:stretch;
  margin:6px 0; border-left:1px dashed; font:400 24px/1 Arial,sans-serif
}
.edition nav a:hover { background:var(--rv-text); color:var(--rv-bg); text-decoration:underline }
.edition nav a:focus-visible { outline:2px solid currentColor; outline-offset:-4px; text-decoration:underline }
.edition.chaos { --ink:color-mix(in srgb,var(--rv-status-danger) 38%,var(--rv-text)) }
.edition.verify,.edition.explore { --ink:color-mix(in srgb,var(--rv-status-danger) 65%,var(--rv-text)) }
.edition.repro,.edition.matrix { --ink:color-mix(in srgb,var(--rv-link) 58%,var(--rv-text)) }
.edition.perf { --ink:var(--rv-series-5) }
.edition .measure { font:600 clamp(36px,5vw,72px)/1 var(--rv-font-display); letter-spacing:-.04em }
.edition.proof .print { background-position:left 50%; background-size:100% auto }
.edition.proof .more,.edition.repro .more { grid-column:1; grid-row:4; grid-template-columns:1fr; margin-right:32px; gap:20px }
.edition.proof .print,.edition.repro .print { grid-row:2/5 }
.edition.verify,.edition.explore { grid-template-columns:41% minmax(0,1fr); grid-template-areas:"mast mast" "art title" "art lead" "body body" "foot foot" }
.edition.verify .print,.edition.explore .print { margin:0 28px 0 calc(-1 * var(--space)); background-position:68% 30% }
.edition.verify .title,.edition.explore .title { padding-right:0 }
.edition.verify .lead,.edition.explore .lead { padding-right:0 }
.edition.verify .more>:only-child { display:grid; grid-template-columns:minmax(0,2.6fr) minmax(0,1fr); gap:24px; align-items:center }
.edition.chaos .print { margin-left:calc(-.35 * var(--space)); clip-path:polygon(23% 0,100% 0,100% 100%,0 100%); background-position:45% 52% }
.edition.chaos .title { transform:rotate(-4deg); transform-origin:0 60%; padding:calc(1.45 * var(--space)) 0 32px }
.edition.chaos h1 { font-weight:760 }
.edition.repro .print { clip-path:ellipse(48% 46% at 49% 50%); margin:0; background-position:center }
.edition.repro h1,.edition.explore h1 { font-family:Georgia,serif; font-weight:400 }
.edition.explore .print { margin-right:var(--space); mix-blend-mode:normal; background-position:62% center }
.edition.explore .title { padding-bottom:20px }
.edition.matrix { grid-template-columns:58% minmax(0,1fr); grid-template-areas:"mast mast" "title art" "lead lead" "body body" "foot foot" }
.edition.matrix .print { min-height:0; margin:20px 0; mix-blend-mode:normal }
.edition.matrix .lead { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4vw; padding:12px 0 28px }
.edition.matrix figure { display:flex; gap:16px; flex-direction:column-reverse; align-items:start; justify-content:end }
.edition.matrix figure { width:100%; max-width:280px }
.edition.matrix figure:first-child { justify-self:end }
.edition.perf { grid-template-columns:46% minmax(0,1fr) }
.edition.perf .print { background-position:12% center; min-height:clamp(240px,32vw,460px) }
.edition.perf h1 { font-style:italic; font-weight:750 }
.edition.perf .more { grid-template-columns:3fr 1fr }
.rv-dark .edition,.dark .edition { background-color:var(--rv-bg); background-blend-mode:multiply }
.rv-dark .edition .print,.dark .edition .print { mix-blend-mode:normal }
:is(.rv-dark,.dark) .edition:is(.proof,.verify) .print { filter:invert(1) hue-rotate(180deg); mix-blend-mode:screen }
@media(max-width:720px) {
  .edition { --space:20px }
  .edition .mast { padding-top:16px }
  .edition .brand,.edition .brand i { font-size:20px }
  .edition .lead { padding-right:16px }
  .edition .more,.edition.verify .more>:only-child { grid-template-columns:minmax(0,1fr); gap:20px }
  .edition .title { padding-right:8px }
  .edition.proof .more,.edition.repro .more { grid-column:1/-1; margin:0 }
  .edition.proof .print,.edition.repro .print { grid-row:2/4 }
  .edition.proof .print { background-size:cover; background-position:38% center }
}
@media(max-width:560px) {
  .edition:is(.proof,.verify,.chaos,.explore,.repro,.perf,.matrix) { grid-template-columns:56% minmax(0,1fr); grid-template-areas:"mast mast" "title art" "lead lead" "body body" "foot foot" }
  .edition h1 { font-size:clamp(34px,9vw,48px) }
  .edition .title { padding-block:24px }
  .edition .deck { margin-top:12px }
  .edition .lead { padding:16px 0 24px }
  .edition .more { gap:20px }
  .edition:is(.proof,.verify,.chaos,.explore,.repro,.perf,.matrix) .print { grid-row:2; margin:0 -20px 0 0; min-height:190px }
  .edition .mast,.edition footer { gap:8px 12px }
  .edition nav a { --stub:30px; flex-basis:148px }
  .edition nav span { font-size:19px; padding:10px 6px 10px 10px }
  .edition nav small { font:500 12px/1.35 var(--rv-font-sans) }
  .edition nav a:after { font-size:20px }
  .edition.matrix .lead { grid-template-columns:1fr }
  .edition.matrix figure:first-child { justify-self:stretch }
  .edition.perf .more { grid-template-columns:1fr }
}
</style>
<article class="edition @@SKILL@@">
  <header class="mast">
    <div class="brand"><svg width="28" height="24" viewBox="64 64 384 384" fill="currentColor" aria-hidden="true"><path d="M219 117 80 256l139 139 37-37-102-102 102-102zM293 117l139 139-139 139-37-37 102-102-102-102zM256 191l65 65-65 65-65-65z"/></svg>Revyl <i>/@@SKILL@@</i></div>
    <span class="verdict">@@VERDICT@@</span>
  </header>
  <div class="title"><h1>@@TITLE@@</h1><p class="deck">@@SOURCE@@</p></div>
  <div class="print" aria-hidden="true"></div>
  <div class="lead">@@LEAD@@</div>
  <div class="more">@@MORE@@</div>
  <footer><time>@@TIME@@</time></footer>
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
