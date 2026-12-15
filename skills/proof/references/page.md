# The proof page and the summary

## One proof, one frame

Use the [shared decision and folder](revyl-artifact.md#which-form), [frame](revyl-artifact.md#the-frame), [kit bindings](revyl-artifact.md#the-kit-page) and [preview procedure](revyl-artifact.md#preview-and-publish) as written, with `--intent "proof: …"`. Don't create a board of the individual skills' pages.

- State the overall verdict and the behavior supported by the strongest evidence. Keep one important limitation visible. A failed check comes first when it explains the verdict. A setup problem is not a product failure.
- Use one masked crop or a comparison from the same action and state. Give each caption the check and its evidence id (`Saved title after reopening · E1`); include finding id and severity when applicable. Mark identifiers with `inline-reason`. Use a descriptive report link around the evidence, not a separate list of ids. For an assertion proven only by CLI output, cite the observed result and evidence id instead.
- In `Checks and sources`, keep the plan (skill, verdict, why), skipped work and remaining gaps, every check with its skill and step, and each finding (id, severity, what happened, reproduction count, attributable to change or not, evidence ids). Include the evidence index (id, kind, session, step, command), environment, build, CLI version and commit or deploy. Group by session; link reports not already linked in the comparison. Keep videos in their reports.
- Use one reviewed steps pick per eligible session, never an overview. Before any online check, read every retained field and run [redaction.md](redaction.md) on the inputs. For unsafe or unstable rows omit the query entirely and use the masked static alternative. Before publishing, check the captured values against the original selection and repeat the leak check on the finished folder, preview and summary. A later run revises the same folder.

## The self-contained page

For local output use the [static wrapper](revyl-artifact.md#the-local-file) as `$OUT/proof.html`. Keep the same headline, evidence and disclosure with snapshot values. When motion is evidence, put the masked clip after the crops with a short caption and native controls: `<video controls muted playsinline style="max-width:100%" src="data:video/mp4;base64,…"></video>`. Only the standalone file can contain a video. Inline the masked bytes when writing the file, not as a remote source or a command-line argument. Shorten a large clip before cutting evidence. Check offline and in print. Keep the summary unbranded.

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
