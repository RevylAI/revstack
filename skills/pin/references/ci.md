# Running the pinned test in CI

Once the test is in a workflow, this GitHub Actions job runs the workflow on every pull request. The person adds `REVYL_API_KEY` as a repository secret themselves (Settings → Secrets and variables → Actions).

```yaml
name: Revyl tests
on:
  pull_request:
jobs:
  revyl:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install the Revyl CLI
        run: |
          curl -fsSL https://revyl.com/install.sh | sh
          echo "$HOME/.revyl/bin" >> "$GITHUB_PATH"
      - name: Run the workflow
        env:
          REVYL_API_KEY: ${{ secrets.REVYL_API_KEY }}
        run: revyl workflow run <workflow> --github-actions
```

- `revyl workflow run` exits 0 when every test passes and 1 otherwise.
- Tests saved on the app's default branch try the pull request's source branch when the app's automatic Git branch detection is on, and fall back to the default branch's build otherwise. To test a build made in the same job, pass `--ios-app`/`--android-app` with `--ios-build-id`/`--android-build-id`, or use `--build`.
- Write the file only when the person asks. Otherwise put the job in the report for them to add.
