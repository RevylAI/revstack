# The /perf report

```markdown
**Verdict: PASS | FAIL | INCONCLUSIVE**: <one sentence>
- Flow: <the flow>, <app>, candidate <build_version> (<id>, commit <commit_sha>) vs baseline <build_version> (<id>, commit <commit_sha>), on <Model> <Runtime>
- Session: candidate <viewer_url>, baseline <viewer_url>
- Artifact: <revyl artifact link> (your Revyl organization)
- Checked: <each gated metric ✓, or ✗ with its delta>
- Not covered: <metrics not measured, and why>

| Metric | Baseline | Candidate | Δ | Threshold | |
| --- | --- | --- | --- | --- | --- |
| Relaunch, median of 5, net of round trip (process start) | 412 ms | 455 ms | +43 ms (+10%) | 20% and 300 ms | ✓ |
| Peak RSS | 182 MiB | 241 MiB | +59 MiB (+32%) | 15% and 25 MiB | ✗ 2 of 2 |
| CPU average | 2.1% | 3.4% | +1.3 points (+62%) | 25% and 5 points | ✓ |
| CPU p95 (not gated) | 7.0% | 12.6% | +5.6 points | none | info |
| Requests | 14 | 14 | 0 | 25% and 5 | ✓ |

Network: <request counts, new or removed hosts and paths, new failures, or "not measured: nothing captured">
Sessions: <n started, n ended (completed or failed), none left running>
```

Artifacts under `.verify/perf/<run-id>/`: one folder per build with `start.json`, `launch-N.ms`, `perf.jsonl`, `perf-final.json`, `requests.csv`, step JSON and screenshots, and `stop.json`, plus `compare.json` with the table's numbers.

## The artifact

The comparison is a Revyl artifact in the person's organization: everyone in it can open the link, nobody outside it can. It needs a `revyl` CLI with `revyl artifact` and `revyl run perf-compare` (`revyl tools describe sessions.performance_compare` answers), and a backend that checks artifacts. Otherwise build the self-contained page below and say why in one line.

### Revisions while it runs

Every revision comes from the same folder, so the link never changes, and each one passes `check` and the leak check before `push`. Push at most one a minute.

| When | The query's arguments | The page |
| --- | --- | --- |
| The baseline session has stopped | `baseline`, `planned_candidates: 1` | `running` badge, the baseline's numbers, "0 of 1 candidate runs measured" |
| After each candidate run, or each batch of samples on a long one | add its session to `candidate`; raise `planned_candidates` when you add a rerun to confirm a regression | `running` badge, the candidate's numbers with deltas, "n of N candidate runs measured" |
| The last session has stopped and the verdict is reached | as it stands | the verdict badge instead of `running`, one line on the deciding metric, the recordings of a slow and a normal relaunch |

A revision while a session still runs shows what it has captured so far: `partial: true`, and `progress.state` stays `running` until the baseline and `planned_candidates` candidates have finished capturing. The page reads Revyl's numbers when it is pushed and keeps them: it doesn't update between revisions.

### The folder

```
$OUT/artifact/
  manifest.json                   {"title": "Perf: candidate vs baseline relaunch, CPU, memory and FPS", "frames": [{"id": "<frame id>", "title": "Perf"}]}
  frames/<frame id>.html          the page: body content and one <style> block
  frames/<frame id>.queries.json  the one read-only query its numbers come from
```

The frame id is a new UUID (`python3 -c 'import uuid; print(uuid.uuid4())'`). `frames/$FRAME.queries.json`:

```json
{"cmp": {"tool": "sessions.performance_compare", "arguments": {"baseline": "<baseline session id>", "candidate": ["<candidate session id>", "<rerun session id>"], "planned_candidates": 2, "timeline": true}}}
```

It returns `baseline`, `candidates[]` (series `candidate`, `candidate 2`, …), `candidate` (every candidate session pooled), `delta` (pooled candidate minus baseline; `*_relative` are fractions, so bind them with `fmt="pct"`), `relaunches[]` (`series`, `run`, `relaunch_ms`), `timeline[]` (`series`, `t_s`, `cpu_percent`, `memory_mib`) and `progress` (`candidates_measured`, `candidates_planned`, `state`). It holds no media links.

### The page

The rules are `revyl artifact check`'s: every number bound to the query, digits only inside an element with `inline-reason`, `var(--rv-*)` tokens only, about 150 words of visible prose.

```html
<style>
.verdict { display: flex; gap: var(--rv-space-3); align-items: baseline; flex-wrap: wrap; margin: var(--rv-space-2) 0 var(--rv-space-4); }
.badge { font-weight: 600; padding: 2px 8px; border-radius: var(--rv-radius-sm); border: 1px solid currentColor; }
.running { color: var(--rv-text-muted); }
.fail { color: var(--rv-status-danger); }
.pass { color: var(--rv-status-complete); }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: var(--rv-space-4); margin: var(--rv-space-4) 0; }
.clips { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--rv-space-3); }
.muted { color: var(--rv-text-muted); font-size: var(--rv-text-sm); }
</style>
<h1><what the numbers say, in a few words></h1>
<div class="verdict"><span class="badge running"><rv-value query="cmp" field="progress.state" fmt="text"></rv-value></span><span><rv-value query="cmp" field="progress.candidates_measured"></rv-value> of <rv-value query="cmp" field="progress.candidates_planned"></rv-value> candidate runs measured. Relaunch median is <rv-value query="cmp" field="delta.relaunch_median_relative" fmt="pct"></rv-value> slower than baseline.</span></div>
<div class="stats">
  <rv-stat label="Relaunch median, ms" query="cmp" field="candidate.relaunch_median_ms" delta-field="delta.relaunch_median_ms" delta-good="down"></rv-stat>
  <rv-stat label="CPU average, %" query="cmp" field="candidate.cpu_avg_percent" fmt="num1" delta-field="delta.cpu_avg_points" delta-good="down"></rv-stat>
  <rv-stat label="CPU p95, %" query="cmp" field="candidate.cpu_p95_percent" fmt="num1" delta-field="delta.cpu_p95_points" delta-good="down"></rv-stat>
  <rv-stat label="Peak memory, MiB" query="cmp" field="candidate.memory_max_mib" fmt="num1" delta-field="delta.memory_max_mib" delta-good="down"></rv-stat>
  <rv-stat label="FPS average" query="cmp" field="candidate.fps_avg" fmt="num1" delta-field="delta.fps_avg" delta-good="up"></rv-stat>
  <rv-stat label="FPS minimum" query="cmp" field="candidate.fps_min" delta-field="delta.fps_min" delta-good="up"></rv-stat>
</div>
<p class="muted">Baseline: relaunch <rv-value query="cmp" field="baseline.relaunch_median_ms"></rv-value> ms, CPU <rv-value query="cmp" field="baseline.cpu_avg_percent" fmt="num1"></rv-value>%, peak memory <rv-value query="cmp" field="baseline.memory_max_mib" fmt="num1"></rv-value> MiB, FPS <rv-value query="cmp" field="baseline.fps_avg" fmt="num1"></rv-value>.</p>
<rv-chart type="line" query="cmp" rows="relaunches" x="run" y="relaunch_ms" series="series" sort="x" title="Relaunch time per run, ms"></rv-chart>
<rv-chart type="line" query="cmp" rows="timeline" x="t_s" y="cpu_percent" series="series" fmt="num1" sort="x" title="App CPU over each session, % (seconds from first sample)"></rv-chart>
<p class="muted" inline-reason="regression thresholds from metrics.md">Fails past both floors: relaunch +20% and +300 ms; CPU average +25% and +5 points; peak memory +15% and +25 MiB; FPS average -10% and -5.</p>
<p class="muted">Not covered: <metrics not measured, and why>.</p>
<rv-action do="ask_follow_up" variant="primary"><the reader's next question></rv-action>
```

- **Before any candidate,** bind the stats to `baseline.*` without `delta-field`, and say "Deltas appear here after the first candidate run".
- **The final revision** replaces the `running` badge with `<span class="badge fail">FAIL</span>` (or `pass`, or `INCONCLUSIVE` in `running`'s style) and one line on the deciding metric, such as "Relaunch median is <rv-value … fmt="pct"> slower than baseline, on both candidate runs".
- **The moment the regression shows:** two `<rv-session-clip session="<session id>" start="<seconds>" end="<seconds>" size="fill" caption="…">` in `<div class="clips">`, one relaunch of each build, each running from the kill-app to the app's first frame. A clip of the home screen alone proves nothing, so pick the windows from the recording, not from the timestamps alone:
  - **Candidates:** the kill-app and launch actions' `video_timestamp_start` (`revyl tools call reports.inspect` with `section: actions` and the session as `reference_id`) bound each relaunch, but the screen can trail them by a second or more.
  - **Look at the frames.** Read the recording's link from the session's report into the run folder, never into the artifact, and pull frames across the span: `ffmpeg -ss <kill - 1> -t <launch - kill + 4> -i recording.mp4 -vf fps=4,tile=8x4 frames.png`. Start each clip just before the app disappears and end it about half a second after the app's first frame, so both clips run kill to first frame.
  - **Same relaunch on both sides:** the same run number, or each session's last relaunch when an earlier one was killed before its first frame. Say so in one line: a relaunch killed before its first frame is itself a finding.
  - **No span shows the app:** leave the clip out.
  - When check reports `unknown_element` for `rv-session-clip`, this Revyl doesn't have session media yet: leave them out.

### Check, preview, publish

```bash
export REVYL_AGENT="<your agent's name>"
revyl artifact check "$OUT/artifact" --json --intent "perf: check revision $N"     # fix every error, check again
revyl artifact preview "$OUT/artifact" --json --intent "perf: preview revision $N" # writes .revyl-artifact-preview.html
# leak check: the folder and .revyl-artifact-preview.html hold no email, token, signed link or private host
revyl artifact push "$OUT/artifact" --json --intent "perf: publish revision $N"    # the first prints artifact_id
revyl artifact link <artifact id> --json
```

### The self-contained page (fallback)

When the CLI has no `revyl artifact` or no `revyl run perf-compare`, `check` exits 69 (`validation_unavailable`), or `push` is refused (`kit_writes_disabled`): write `.verify/perf/<run-id>/perf.html` once, after the last run, with the verdict block and the table above as plain HTML, inline CSS that reads in light and dark mode, no scripts, images or external requests, and the numbers from `compare.json`. Hand it back with one line saying why it isn't an artifact.
