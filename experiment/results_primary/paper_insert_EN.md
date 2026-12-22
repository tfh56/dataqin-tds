### Three-condition decomposition: typed schema versus executable constraints

Table R1 reports the three conditions. Only the constraint block separates TyU from C; the record, the question, the pinned output contract and the decoding settings are identical, so the C-TyU delta isolates the contribution of executable constraints while TyU-T isolates typing alone. Every record is answered under all three conditions, and every answer in the table was generated without hitting the completion ceiling and parsed as a single JSON object, so the scores below are not length artefacts.

**Table R1** Three-condition scorecard (Qwen3-0.6B, greedy, pinned contract, 6 records per domain per condition)

| Domain | Condition | M1 exact match | M2 non-null wrong | input tok | output tok | rho | constraint coverage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| transfers | CSV-token | 66.7% | 33.3% | 246 | 47 | 7.14 | 0.0% |
| transfers | typed-no-constraint | 60.0% | 20.0% | 363 | 46 | 6.55 | 0.0% |
| transfers | granular-capsule | 73.3% | 26.7% | 453 | 47 | 7.86 | 100.0% |
| orders | CSV-token | 63.3% | 23.3% | 244 | 47 | 7.10 | 0.0% |
| orders | typed-no-constraint | 80.0% | 20.0% | 343 | 53 | 7.74 | 0.0% |
| orders | granular-capsule | 60.0% | 40.0% | 400 | 52 | 5.87 | 100.0% |
| logistics | CSV-token | 36.7% | 63.3% | 322 | 135 | 1.44 | 0.0% |
| logistics | typed-no-constraint | 60.0% | 40.0% | 417 | 134 | 2.40 | 0.0% |
| logistics | granular-capsule | 70.0% | 30.0% | 461 | 38 | 9.40 | 100.0% |
| overall | CSV-token | 55.6% | 40.0% | 270 | 76 | 5.23 | 0.0% |
| overall | typed-no-constraint | 66.7% | 26.7% | 374 | 77 | 5.56 | 0.0% |
| overall | granular-capsule | 67.8% | 32.2% | 438 | 46 | 7.71 | 100.0% |

rho is correct fields per 100 output tokens, averaged over records; M2 is the share of answered fields that are wrong.

**Table R2** Planned paired comparisons (paired bootstrap 10 000 resamples, sign test, Holm-corrected within each domain)

| Domain | Comparison | delta (pp) | 95% CI | wins/losses/ties | sign p | Holm p |
| --- | --- | --- | --- | --- | --- | --- |
| transfers | TyU-T | -6.7 | [-13.3, +0.0] | 0/2/4 | 0.5 | 1 |
| transfers | C-TyU | +13.3 | [+6.7, +20.0] | 4/0/2 | 0.125 | 0.375 |
| transfers | C-T | +6.7 | [-6.7, +20.0] | 4/2/0 | 0.6875 | 1 |
| orders | TyU-T | +16.7 | [+0.0, +36.7] | 2/0/4 | 0.5 | 1 |
| orders | C-TyU | -20.0 | [-20.0, -20.0] | 0/6/0 | 0.03125 | 0.09375 |
| orders | C-T | -3.3 | [-20.0, +16.7] | 2/4/0 | 0.6875 | 1 |
| logistics | TyU-T | +23.3 | [+13.3, +33.3] | 5/0/1 | 0.0625 | 0.125 |
| logistics | C-TyU | +10.0 | [+0.0, +23.3] | 2/0/4 | 0.5 | 0.5 |
| logistics | C-T | +33.3 | [+20.0, +53.3] | 6/0/0 | 0.03125 | 0.09375 |
| overall | TyU-T | +11.1 | [+2.2, +21.1] | 7/2/9 | 0.1797 | 0.5391 |
| overall | C-TyU | +1.1 | [-6.7, +10.0] | 6/6/6 | 1 | 1 |
| overall | C-T | +12.2 | [-0.0, +25.6] | 12/6/0 | 0.2379 | 0.5391 |

Reading of the three comparisons:

- **transfers**: typing alone does not help (TyU-T -6.7 pp); the executable constraints are what lifts the score above the token baseline (C-TyU +13.3 pp, CI [+6.7, +20.0], four wins and no losses), and C-T +6.7 pp. The gain in this domain comes from the constraint block, not from typing.
- **orders**: typing is the effective ingredient (TyU-T +16.7 pp against the token baseline), while adding the executable constraints costs 20.0 pp (C-TyU -20.0 pp on every one of the six records, sign p = 0.031). Here the constraints are counter-productive and C ends slightly *below* T. This is the clearest domain-specific failure of the capsule.
- **logistics**: typing helps (+23.3 pp, five wins against one tie) and the constraints add a further +10.0 pp on top; C-T reaches +33.3 pp with six wins and no losses, and the capsule answers in 38 output tokens against 135 for the token baseline, so its score density (rho) is 6.5x higher (9.40 against 1.44).
- **overall**: typing contributes +11.1 pp (CI [+2.2, +21.1]); the constraints add only +1.1 pp (6 wins, 6 losses, 6 ties) because the orders loss cancels the transfers and logistics gains. C-T is +12.2 pp.

With six records per domain no comparison survives Holm correction at alpha = 0.05 (the smallest adjusted p is 0.094), so these deltas are directions of effect from a single seed rather than confirmatory estimates. Two mechanism-level facts nevertheless replicate cleanly: the capsule answer is *shorter* while scoring higher in the long-record domain, and the typed-without-constraint condition is the only one that echoes the schema (mean 4-gram overlap with the prompt schema 0.082, maximum 0.333, against 0.000 for both the token baseline and the full capsule).
