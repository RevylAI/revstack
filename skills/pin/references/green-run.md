# Proving the run is green, and fixing a red one

## Read the frames

The JSON can say every validation passed while the screen showed something else. Download the run's video and timeline, then take one frame inside each validation's span:

```bash
revyl session download "$TASK" --include-full-video --no-clips --output-directory ".verify/pin/$RUN/session" --json --intent "pin: the green run's video"
jq -r '.actions[] | select(.step_type == "validation") | "\(.timeline_index) \(.video_timestamp_start) \(.video_timestamp_end)"' ".verify/pin/$RUN/session/timeline.json" |
while read -r i start end; do
  ffmpeg -nostdin -v error -y -i ".verify/pin/$RUN/session/video.mp4" -vf "select='gte(t,$start)'" -frames:v 1 -fps_mode vfr ".verify/pin/$RUN/check-$i.png"
done
```

Read each frame against its validation's sentence. Take the frame at the span's start, with `-vf select` rather than `-ss`: the video stream can end seconds before the step's `video_timestamp_end`, and `-ss` past the last frame writes nothing. When a validation passed on the wrong screen, tighten its wording (name what must show and what must not), save it with `revyl test push "$NAME"`, and rerun.

Leave `video_url` from `revyl test report` out of anything you publish; share the `report_link` instead.

## A red run

Read why first: the failing step in `revyl test report "$TASK" --json` (`status`, `validation_result`, `validation_reasoning`), and what the app said with `revyl run logs "$TASK" --level warn,error`.

| What failed | Next |
| --- | --- |
| The test: a step too vague, a validation too exact, a missing wait after a slow screen | Fix `.revyl/tests/$NAME.yaml` and save it with `revyl test push "$NAME"`. The file is linked to the test /pin made, so `--force` is never needed or allowed. Rerun. At most two fixes |
| A step that ended `uncertain` | It may have worked: read its frame. Reword the step so its outcome is checkable, or follow it with a validation |
| The app: the flow that passed before fails now | Stop. That's a regression, not a pinning problem: report it and suggest /repro |
| Revyl couldn't run it: no device, a build that won't install, a timeout | Rerun once. If it fails the same way, the outcome is INCONCLUSIVE |

A test that isn't green after the second fix is deleted unless the person asks to keep it.
