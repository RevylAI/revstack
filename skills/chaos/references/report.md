# Severity and the report

## Severity

| Severity | Means | Examples |
| --- | --- | --- |
| S1 critical | Data loss, a security or privacy leak, money moved twice, a user locked out | Another account's data shows; markup runs as script; a double charge |
| S2 high | Duplicate or corrupted records, a silent failure, paid work that isn't released, a state only a reload or support can fix | Two records from one double click; a device still held after the app was killed; "saved" but the server has nothing |
| S3 medium | The user loses work or is misled, but can recover | Input lost after a rotation; a stale screen that hides a newer change |
| S4 low | Cosmetic or confusing, with no harm | A stale label until reload; an unbounded name breaking a notification |

## Evidence behind the observation

For “One double-click created two projects,” compare the two server records with the expected single write. A duplicate-looking list alone can't establish that. Link the masked state to the exact device session.

Keep probe, severity, minimal trigger, affected invariant, record evidence, reproduction count and cleanup together. Tie a finding to changed code only when supported. Note the baseline, build and skipped probes. Unconfirmed server state means explain the gap.
