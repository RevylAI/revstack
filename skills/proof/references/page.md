# The proof page and the summary

## The page

Use the [proof edition](revyl-artifact.md#build-and-push) and [redact](redaction.md) before validation. Use only /proof's paper and illustration. Tell one story about the change, not a stack of skill reports.

1. State the verdict on the change in the reader’s terms. A failure or blocker leads when it determines that verdict. A pass leads with what the user could do, not a separate issue.
2. Pick the one observation that demonstrates the result. For a transition, show the two states in order from the same session. Never infer timing, counts or persistence from a still image alone.
3. Give [View session](revyl-artifact.md#link-the-reports) to the report behind that observation. Check the destination against the saved capture. Put every other distinct session under **More sessions**, named by what it tested.
4. Keep material limits visible. Explain inconclusive attempts, reruns and separate findings in short secondary notes. Say when an issue predates the change. “Not reproduced” isn’t “fixed”. Keep the full plan, severity and evidence index in the run folder.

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
