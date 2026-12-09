# The proof page and the summary

## The page

One page for every skill /proof ran, built, masked, leak-checked and pushed by [revyl-artifact.md](revyl-artifact.md), with [redaction.md](redaction.md) for what to mask. It holds nothing but:

1. **The verdict:** the overall verdict's badge, what was proven in 12 words or fewer as the title, and a sub-line with each skill's verdict and the change: `/proof · /verify ✓ /repro ✓ /chaos ✓ · <pull request>`.
2. **Two to four image cards** across the skills, a finding or failed check first, each with one plain caption line, such as `Closing the tab returned to its opener`.
3. **The footer line:** `Checked with Revyl · sessions <ids> · snapshot <UTC time>`.

Use the frame in [revyl-artifact.md](revyl-artifact.md#build-and-push) as it is.

The plan, every check, the findings and the evidence stay in the report and the summary, not on the page.

## The self-contained page (local file)

When there is no `revyl artifact`, or a push fails for a reason you can't fix, write `$OUT/proof.html`: the same page as one file with no external requests (inline CSS with literal colours, images as `<img src="data:image/jpeg;base64,…">`, the Revyl mark as inline SVG, no scripts or fonts). A short clip, when one helps, may follow the images as a `data:video/mp4` `<video>`. Keep it under about 8 MB: shorten the clip before you drop an image.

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
