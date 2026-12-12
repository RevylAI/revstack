# The proof page and the summary

## The page

Use the [proof edition](revyl-artifact.md#build-and-push) and [redact](redaction.md) before validation. Use only /proof's paper and illustration. Tell one story about the change, not a stack of skill reports.

1. State the overall verdict and what it covers. Flag a non-blocking exception in the byline, not as a second verdict.
2. Lead with the image that most changes the reviewer's decision. Caption it with the trigger, severity and whether it predates the change. Follow with the decisive check and any counterexample. For a comparison, pair labeled photos of the same moment across builds; stack them if either would be illegible.
3. Account for each skill in a caption or one evidence line. Keep its verdict, including “not reproduced” versus “fixed”. Name the material gap or invalid attempt; leave the complete plan and evidence index in the run folder.
4. [Link each distinct report](revyl-artifact.md#link-the-reports) once, beside the evidence it produced. For paired photos, keep the session tickets in photo order. If the crop came from a rerun, put that ticket first and distinguish the original attempt. Keep smoke checks with their probe, not in a footer. Check every destination against its saved session.

## The self-contained page (local file)

When publication is unavailable, write `$OUT/proof.html`: inline styles and masked images, no scripts or remote assets. Use absolute verified report links; only a reader's click leaves the file. An optional masked clip may follow as a `data:video/mp4` `<video>`. Keep the file under about 8 MB.

## The summary

`$OUT/summary.md`: 6 lines or fewer, no images, no branding, and no links that need a signature:

```markdown
**Proof: PASS**: <title>
Change: `abc1234..def5678` (<pull request>)
Checks: /verify ✓ 4 · /chaos ✓ 4, 1 inconclusive · /repro ✓ 0 of 2 reproduced
Findings: none
Not covered: <the main gaps, in a few words>
Proof: <artifact link> (your Revyl organization) · [Verify](<report_url>) · [Chaos](<report_url>)
```

Adapt the last line to the actual reports, omitting missing links. For a self-contained page, substitute `proof.html` for the artifact.

When the person asks to post it, the summary is the comment. Screenshots in a comment need a public URL, which only `revyl session publish` gives, and publishing makes that session's report public: ask before you do it, and say in the comment which session is public.
