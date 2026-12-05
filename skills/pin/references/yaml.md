# Writing the test YAML

`revyl schema` prints the full format under `yaml_test_schema`. This is a complete test that runs as written on an Android app named `my-app-android`; replace the app, the steps and the checks with your flow's:

```yaml
test:
  metadata:
    name: android-settings-then-chrome
    platform: android
  build:
    name: my-app-android          # the Revyl app whose build the test installs
  blocks:
    - type: manual
      step_type: open_app
      step_description: com.android.settings
    - type: validation
      step_description: "The Android Settings app is on screen, showing its list of settings such as Network & internet and Apps"
    - type: manual
      step_type: open_app
      step_description: com.android.chrome
    - type: validation
      step_description: "Google Chrome is on screen (its welcome screen, a new tab or a web page), and the Settings list is no longer showing"
```

## Blocks

| Type | Use it for | Rules |
| --- | --- | --- |
| `instructions` | One user intent ("Tap Sign in") | The words a user would use; one intent per block |
| `validation` | A check: what a user sees | Broad enough to survive copy changes; say what must no longer show when that matters. Each /verify check becomes one |
| `manual` | What a user can't tap | Devices: `open_app`, `kill_app`, `go_home`, `navigate`, `wait`, `set_orientation`, `set_appearance`, `set_location`. Web: only `wait`, `navigate`, `back` and `end` |
| `extraction` | Reading a value into a variable | Set `variable_name`, and use it later as `{{name}}` |
| `module_import` | Shared steps such as sign-in | `module: <name>`; `revyl module list` shows what exists |
| `if`, `while` | Branches the app really has (a one-time prompt) | Keep them rare; a test that branches a lot hides failures |

## Rules that keep a pinned test honest

- The app under test opens on its own at the start, from a fresh install. Don't assume state from an earlier run.
- Sign-in goes in a module or in steps that use `{{global.<name>}}` variables, never a literal password or link.
- Add a `device:` section (`model`, `os_version`, `orientation`) only when the flow was verified on a specific device; `revyl device targets` lists them.
- Avoid `wait` blocks; steps retry on their own. Add one only after a known slow screen.
- Name every record the test creates so a rerun doesn't collide with the last one, or delete it at the end of the test.
