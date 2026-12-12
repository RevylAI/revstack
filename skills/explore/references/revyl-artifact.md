# The Revyl print editions

<!-- Shared by every revstack skill. Edit docs/revyl-artifact.md, then run node scripts/sync-shared.mjs. -->

After cleanup, return `Page: <link> (your Revyl organization)` under the verdict. Skip for Markdown only or when /proof collects this run. Never post elsewhere.

## Compose

Keep `@@VERDICT@@` exact. Say what happened in `@@TITLE@@`; optionally emphasize a few words with `<em>`. In `@@RESULT@@`, explain the action and its consequence in plain language. Lead with what passed, what broke or what blocked the check, not an unrelated finding. No slogans, internal codes or skill-by-skill recap.

Show one decisive observation in the first 400 px. Use a readable photo of the relevant state, or two in `.pair` for a transition or comparison. Label them by action in reading order. Never filter or decorate the capture. Use measured results instead when a screenshot can't prove the claim.

Resolve the validation's `actions[].screenshot_reference` from `revyl device report --session-id <id> --json` with `revyl agent evidence <reference> --json`. Fetch `download_url` immediately and discard the URL. Or use the run's immediate screenshot. Check session and step.

## Link the reports

Use only CLI `report_url`: configured HTTPS Revyl app origin plus `/sessions/report?sessionId=<full session UUID>` matching the source session. No credentials, fragments, extra parameters, viewer or share links. Use the exact path and query in the frame.

Give only the run behind the main evidence a **View session** card. In `@@NOTES@@` state material limits; put separate issues, retries and supporting reports under **More sessions**. Explain each briefly. Link each session once. No sessions? Omit navigation. Unverified destination? Omit that link and say why.

Use verified absolute links locally and in the reply. If a host rejects links, remove the controls. Never make sessions public.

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

Fill `@@EVIDENCE@@`, `@@SESSION@@` and `@@NOTES@@` respectively from these examples. Mount width is crop width plus 14 px. Omit empty sections. Escape dynamic values. For safe, verified Atlas originals use `rv-screen`, `rv-zoom` or `rv-compare`; consult `revyl skill show artifacts --reference <element>` for bindings.

```html
<figure>
  <div class="mount" style="max-width:{mountWidth}px">
    <div class="image" role="img" aria-label="{visible evidence}" style="aspect-ratio:{width}/{height};background-image:url(data:image/jpeg;base64,{bytes})"></div>
  </div>
  <figcaption>{action or state}</figcaption>
</figure>

<a class="session" href="{verified primary path and query}"><span>View session</span></a>

<p>{material limitation}</p>
<details>
  <summary>More sessions ({count})</summary>
  <p><a href="{verified supporting path and query}">{purpose}</a> — {outcome or gap}</p>
</details>
```

Frame template:

```html
<style>
body { margin:0; padding:0; max-width:none }
.edition {
  --paper:url(data:image/webp;base64,@@PAPER@@);
  --art:url(data:image/webp;base64,@@ART@@);
  --ink:color-mix(in srgb,var(--rv-series-2) 62%,var(--rv-text));
  --rule:color-mix(in srgb,var(--rv-text) 32%,transparent);
  --space:clamp(20px,4vw,52px);
  isolation:isolate; max-width:1080px; margin:auto; padding:0 var(--space); color:var(--rv-text); background:var(--paper) repeat;
  font:400 16px/1.45 var(--rv-font-sans); overflow-wrap:anywhere;
}
.edition,.edition * { box-sizing:border-box; min-width:0 }
.edition p,.edition figure { margin:0 }
.edition .mast,.edition .brand,.edition .verdict { display:flex; align-items:center; gap:8px }
.edition .mast { justify-content:space-between; padding:18px 0; border-bottom:1px solid }
.edition .brand { font:600 22px/1 var(--rv-font-display); letter-spacing:-.04em }
.edition .brand i { font:italic 22px/1 Georgia,serif }
.edition .verdict { font:600 var(--rv-text-sm)/1.4 var(--rv-font-mono) }
.edition .verdict:before { content:""; width:8px; height:8px; background:currentColor; transform:rotate(45deg) }
.edition .story {
  display:grid; margin-right:calc(-1 * var(--space)); grid-template-columns:minmax(0,62%) minmax(0,1fr);
  grid-template-areas:"answer art" "evidence art"; column-gap:var(--space);
}
.edition .answer { grid-area:answer; padding:var(--space) 0 24px }
.edition h1 { margin:0; color:inherit; font:600 clamp(40px,5.9vw,64px)/1 var(--rv-font-display); letter-spacing:-.055em; text-wrap:balance }
.edition h1 em { font:italic 1.06em/.96 Georgia,serif; letter-spacing:-.05em }
.edition .answer p { margin-top:16px; font-size:clamp(18px,2.1vw,24px); line-height:1.35; text-wrap:pretty }
.edition .print { grid-area:art; background:var(--art) left center/100% auto no-repeat; mix-blend-mode:multiply }
.edition .evidence { grid-area:evidence; padding-bottom:var(--space) }
.edition .pair { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:24px }
.edition .mount { width:100%; padding:5px 9px 9px 5px; position:relative; isolation:isolate }
.edition .mount:before,.edition .mount:after { content:""; position:absolute }
.edition .mount:before { inset:0 4px 4px 0; background:var(--ink); z-index:-1 }
.edition .mount:after { inset:4px 0 0 4px; border:1px solid var(--ink); z-index:-2 }
.edition .image { width:100%; background:center/contain no-repeat }
.edition figcaption { padding-top:6px; font:500 var(--rv-text-md)/1.4 var(--rv-font-sans) }
.edition .session {
  display:inline-grid; align-items:center; grid-template-columns:1fr 48px;
  margin-top:24px; background:var(--ink); color:var(--rv-bg); text-decoration:none;
  font:600 18px/1.2 var(--rv-font-display);
  clip-path:polygon(0 0,calc(100% - 53px) 0,calc(100% - 48px) 5px,calc(100% - 43px) 0,100% 0,100% 100%,calc(100% - 43px) 100%,calc(100% - 48px) calc(100% - 5px),calc(100% - 53px) 100%,0 100%);
}
.edition .session span { padding:16px 22px }
.edition .session:after { content:"↗" / ""; display:grid; place-items:center; align-self:stretch; margin:6px 0; border-left:1px dashed; font:400 24px/1 Arial,sans-serif }
.edition .session:hover { text-decoration:underline; text-underline-offset:4px }
.edition :is(a,summary):focus-visible { outline:2px solid currentColor; outline-offset:3px }
.edition .session:focus-visible { outline-offset:-5px }
.edition .notes { border-top:1px solid var(--rule); padding:10px 0; font:400 var(--rv-text-md)/1.5 var(--rv-font-sans) }
.edition .notes>p { padding:8px 0 }
.edition .notes p { max-width:78ch }
.edition summary { width:fit-content; cursor:pointer; padding:12px 0; font-weight:600 }
.edition .notes a { color:var(--ink); text-decoration:underline; text-underline-offset:3px; font-weight:600 }
.edition details p { padding:8px 0 }
.edition .measure { font:600 34px/1.1 var(--rv-font-display) }
.edition.chaos,.edition.verify,.edition.explore { --ink:color-mix(in srgb,var(--rv-status-danger) 56%,var(--rv-text)) }
.edition.repro,.edition.matrix { --ink:color-mix(in srgb,var(--rv-link) 58%,var(--rv-text)) }
.edition.perf { --ink:var(--rv-series-5) }
.edition.chaos .print { background-size:cover; background-position:center; clip-path:polygon(26% 0,100% 0,100% 100%,0 100%) }
.edition.verify .print,.edition.explore .print { background-position:center; background-size:cover }
.edition.repro .print { clip-path:circle(45%); aspect-ratio:1; align-self:center; background-size:cover; background-position:center }
.edition.matrix .print,.edition.perf .print { align-self:center; aspect-ratio:1; background-size:cover }
.rv-dark .edition,.dark .edition { background-color:var(--rv-bg); background-blend-mode:multiply }
.rv-dark .edition .print,.dark .edition .print { mix-blend-mode:normal }
:is(.rv-dark,.dark) .edition:is(.proof,.verify) .print { filter:invert(1) hue-rotate(180deg); mix-blend-mode:screen }
@media(max-width:760px) {
  .edition .story { grid-template-columns:minmax(0,70%) minmax(0,1fr); grid-template-areas:"answer art" "evidence evidence"; column-gap:10px }
  .edition .evidence { padding-right:var(--space) }
  .edition .mast { padding:16px 0 }
  .edition .brand,.edition .brand i { font-size:19px }
  .edition .answer { padding:24px 0 20px }
  .edition h1 { font-size:clamp(31px,7.6vw,48px) }
  .edition .answer p { margin-top:12px; font-size:17px }
  .edition .print { margin-block:12px; background-size:cover }
  .edition .pair { gap:16px }
}
@media(max-width:500px) {
  .edition .pair { grid-template-columns:1fr }
  .edition .session { margin-top:20px }
}
</style>
<article class="edition @@SKILL@@">
  <header class="mast">
    <div class="brand"><svg width="28" height="24" viewBox="64 64 384 384" fill="currentColor" aria-hidden="true"><path d="M219 117 80 256l139 139 37-37-102-102 102-102zM293 117l139 139-139 139-37-37 102-102-102-102zM256 191l65 65-65 65-65-65z"/></svg>Revyl <i>/@@SKILL@@</i></div>
    <span class="verdict">@@VERDICT@@</span>
  </header>
  <div class="story">
    <div class="answer"><h1>@@TITLE@@</h1><p>@@RESULT@@</p></div>
    <div class="evidence">@@EVIDENCE@@@@SESSION@@</div>
    <div class="print" aria-hidden="true"></div>
  </div>
  <div class="notes">@@NOTES@@</div>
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
