# Known failures

A check that failed is remembered on this machine, so a later run retests it instead of missing it. The record is one small file per worktree inside the Git folder. It is never committed, pushed or shared, and `.revyl/verify.md` never holds failures.

Run each block below as one command from the repository root, with `jq`.

## Read

```bash
F="$(git rev-parse --git-path revyl/verify-failures.json)"
if [ -s "$F" ]; then jq . "$F"; else echo "no record in this worktree"; fi
```

No record means nothing was recorded here. It doesn't mean that nothing failed: CI, a fresh clone and another worktree start empty. When nobody is there, as in CI, say in one line of the reply that there was no local history to retest.

If the file doesn't parse, rename it to `verify-failures.json.bad` and say that earlier failures may be missing. If `version` isn't 1, leave the file alone, say so and record nothing.

## An entry

```json
{
  "version": 1,
  "failures": [
    {
      "id": "notes-android-count-in-title",
      "app": "Notes (Android)",
      "platform": "android",
      "kind": "main",
      "behavior": "A number in the title is not read as a time",
      "paths": ["app/src/parse/time.ts: parseTime"],
      "check": "After saving 'Look at 5 designs', the note is called 'Look at 5 designs' and has no time",
      "expected": "Look at 5 designs, no time",
      "actual": "Look designs, 5:00 PM",
      "steps": ["Open the app", "Tap New note", "Type Look at 5 designs", "Tap Save"],
      "attribution": "change",
      "evidence": "The change is meant to stop this; parseTime still matches 'at 5'",
      "branch": "fix-times",
      "base": "<commit the change starts from>",
      "tested_tree": "<fingerprint of the code that ran>"
    }
  ]
}
```

- `id` names the app and the behavior, not the run. The same failure found again updates its entry.
- `kind` is `main` or `edge`: the sort of check that failed first (SKILL.md §1, items 4 and 5). With `attribution`, it decides whether the failure can hold up a commit. A retest doesn't change it.
- `check` is the exact wording you validated. A retest uses it as written.
- `paths` are the files, and the functions or hunks in them, that decide the behavior.
- `base` is the commit you compared the change with: `HEAD` for uncommitted work, or the merge base for a branch. Keep the first one when you update an entry.
- `steps` hold what a person needs to repeat it. Leave out passwords, keys, account emails, customer data, private hosts, signed or one-off URLs and screenshots; write "the preview" or "the test account".

`tested_tree` covers staged, unstaged and new files, without touching the index or adding objects to the repository. Take it when you build:

```bash
T="$(mktemp -d)"; O="$(cd "$(git rev-parse --git-path objects)" && pwd)"; mkdir "$T/objects"
cp "$(git rev-parse --git-path index)" "$T/index"
export GIT_INDEX_FILE="$T/index" GIT_OBJECT_DIRECTORY="$T/objects" GIT_ALTERNATE_OBJECT_DIRECTORIES="$O"
git add -A && git write-tree; rm -rf "$T"
```

For a preview or build of a commit, use `git rev-parse <commit>^{tree}` instead. The fingerprint tells you whether the code changed since the failure. It never clears one.

## Record or update

For each failure, write its entry to `.verify/verify/<run-id>/<id>.json`, then:

```bash
E=".verify/verify/<run-id>/<id>.json"
F="$(git rev-parse --git-path revyl/verify-failures.json)"; mkdir -p "$(dirname "$F")"; T="$(mktemp "$F.XXXXXX")"
if [ -s "$F" ]; then cat "$F"; else echo '{"version":1,"failures":[]}'; fi |
  jq --slurpfile e "$E" '.failures |= map(select(.id != $e[0].id)) + $e' > "$T" &&
  jq -e '.version == 1 and (.failures | length > 0)' "$T" > /dev/null && mv "$T" "$F" || { rm -f "$T"; echo "not saved"; }
```

## Clear one

```bash
ID="<id>"
F="$(git rev-parse --git-path revyl/verify-failures.json)"; T="$(mktemp "$F.XXXXXX")"
jq --arg id "$ID" '.failures |= map(select(.id != $id))' "$F" > "$T" &&
  jq -e '.version == 1' "$T" > /dev/null && mv "$T" "$F" || { rm -f "$T"; echo "not saved"; }
```

Clear an entry only when:

- **the same check passed:** its wording, app and platform, with its steps, on a build of the current code; or
- **the change no longer contains the behavior:** the code in `paths` that caused it was taken out again, so `git diff <base> -- <file>` no longer shows it. On a branch that never had that code, leave the entry for the branch that does.

Another check's pass, a retest without a result, an edit to the same code, a new commit, a rebase or a missing `base` clears nothing.

If the host refuses the write, don't look for another way in: say that the failure wasn't recorded, and put the entry in the reply.
