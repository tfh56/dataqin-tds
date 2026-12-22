### Three-condition decomposition: typed schema vs executable constraints

Table R1 reports the three conditions. Only the constraint block separates TyU from C; the record, the question and the pinned output contract are identical, so the C-TyU delta isolates the contribution of executable constraints while TyU-T isolates typing alone.

**Table R1** Three-condition scorecard (Qwen3-0.6B, greedy, pinned contract)

| Domain | Condition | M1 exact match | M2 non-null wrong | input tok | output tok | rho | constraint coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| transfers | CSV-token | 66.7% | 33.3% | 246 | 47 | 7.14 | 0.0% |
| transfers | typed-no-constraint | 60.0% | 20.0% | 363 | 46 | 6.55 | 0.0% |
| transfers | granular-capsule | 73.3% | 26.7% | 453 | 47 | 7.86 | 100.0% |
| orders | CSV-token | 63.3% | 23.3% | 244 | 47 | 7.10 | 0.0% |
| orders | typed-no-constraint | 80.0% | 20.0% | 343 | 53 | 7.74 | 0.0% |
| orders | granular-capsule | 60.0% | 40.0% | 400 | 52 | 5.87 | 100.0% |
| logistics | CSV-token | 13.3% | 6.7% | 322 | 96 | 0.70 | 0.0% |
| logistics | typed-no-constraint | 13.3% | 6.7% | 417 | 94 | 0.78 | 0.0% |
| logistics | granular-capsule | 70.0% | 30.0% | 461 | 38 | 9.40 | 100.0% |
| overall | CSV-token | 47.8% | 21.1% | 270 | 63 | 4.98 | 0.0% |
| overall | typed-no-constraint | 51.1% | 15.6% | 374 | 64 | 5.02 | 0.0% |
| overall | granular-capsule | 67.8% | 32.2% | 438 | 46 | 7.71 | 100.0% |

**Table R2** Planned paired comparisons (paired bootstrap 10 000 resamples, sign test, Holm-corrected within domain)

| Domain | Comparison | delta (pp) | 95% CI | wins/losses/ties | sign p | Holm p |
| --- | --- | --- | --- | --- | --- | --- |
| transfers | TyU-T | -6.7 | [-13.3, +0.0] | 0/2/4 | 0.5 | 1 |
| transfers | C-TyU | +13.3 | [+6.7, +20.0] | 4/0/2 | 0.125 | 0.375 |
| transfers | C-T | +6.7 | [-6.7, +20.0] | 4/2/0 | 0.6875 | 1 |
| orders | TyU-T | +16.7 | [+0.0, +36.7] | 2/0/4 | 0.5 | 1 |
| orders | C-TyU | -20.0 | [-20.0, -20.0] | 0/6/0 | 0.03125 | 0.09375 |
| orders | C-T | -3.3 | [-20.0, +16.7] | 2/4/0 | 0.6875 | 1 |
| logistics | TyU-T | +0.0 | [+0.0, +0.0] | 0/0/6 | 1 | 1 |
| logistics | C-TyU | +56.7 | [+40.0, +70.0] | 6/0/0 | 0.03125 | 0.09375 |
| logistics | C-T | +56.7 | [+40.0, +70.0] | 6/0/0 | 0.03125 | 0.09375 |
| overall | TyU-T | +3.3 | [-3.3, +12.2] | 2/2/14 | 1 | 1 |
| overall | C-TyU | +16.7 | [+1.1, +32.2] | 10/6/2 | 0.4545 | 0.909 |
| overall | C-T | +20.0 | [+5.6, +35.6] | 12/6/0 | 0.2379 | 0.7137 |

Reading of the three planned comparisons:

- **transfers**: neither typing nor constraints separate from the token baseline (C-TyU +13.3 pp, TyU-T -6.7 pp).
- **orders**: neither typing nor constraints separate from the token baseline (C-TyU -20.0 pp, TyU-T +16.7 pp).
- **logistics**: neither typing nor constraints separate from the token baseline (C-TyU +56.7 pp, TyU-T +0.0 pp).
- **overall**: neither typing nor constraints separate from the token baseline (C-TyU +16.7 pp, TyU-T +3.3 pp).
