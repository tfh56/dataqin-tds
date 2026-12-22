### Three-condition decomposition: typed schema vs executable constraints

Table R1 reports the three conditions. Only the constraint block separates TyU from C; the record, the question and the pinned output contract are identical, so the C-TyU delta isolates the contribution of executable constraints while TyU-T isolates typing alone.

**Table R1** Three-condition scorecard (Qwen3-0.6B, greedy, pinned contract)

| Domain | Condition | M1 exact match | M2 non-null wrong | input tok | output tok | rho | constraint coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| logistics | CSV-token | 36.7% | 63.3% | 322 | 135 | 1.44 | 0.0% |
| logistics | typed-no-constraint | 60.0% | 40.0% | 417 | 134 | 2.40 | 0.0% |
| logistics | granular-capsule | 70.0% | 30.0% | 461 | 38 | 9.40 | 100.0% |
| overall | CSV-token | 36.7% | 63.3% | 322 | 135 | 1.44 | 0.0% |
| overall | typed-no-constraint | 60.0% | 40.0% | 417 | 134 | 2.40 | 0.0% |
| overall | granular-capsule | 70.0% | 30.0% | 461 | 38 | 9.40 | 100.0% |

**Table R2** Planned paired comparisons (paired bootstrap 10 000 resamples, sign test, Holm-corrected within domain)

| Domain | Comparison | delta (pp) | 95% CI | wins/losses/ties | sign p | Holm p |
| --- | --- | --- | --- | --- | --- | --- |
| logistics | TyU-T | +23.3 | [+13.3, +33.3] | 5/0/1 | 0.0625 | 0.125 |
| logistics | C-TyU | +10.0 | [+0.0, +23.3] | 2/0/4 | 0.5 | 0.5 |
| logistics | C-T | +33.3 | [+20.0, +53.3] | 6/0/0 | 0.03125 | 0.09375 |
| overall | TyU-T | +23.3 | [+13.3, +33.3] | 5/0/1 | 0.0625 | 0.125 |
| overall | C-TyU | +10.0 | [+0.0, +23.3] | 2/0/4 | 0.5 | 0.5 |
| overall | C-T | +33.3 | [+20.0, +53.3] | 6/0/0 | 0.03125 | 0.09375 |

Reading of the three planned comparisons:

- **logistics**: neither typing nor constraints separate from the token baseline (C-TyU +10.0 pp, TyU-T +23.3 pp).
- **overall**: neither typing nor constraints separate from the token baseline (C-TyU +10.0 pp, TyU-T +23.3 pp).
