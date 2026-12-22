# Supporting Information

**Manuscript:** When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding

**S1. Supplementary note: the three-condition decomposition**

The two-condition comparison of the main text estimates the capsule *package* as a
whole, because the granular condition differs from the token condition in both
annotation and payload. To separate the two ingredients, a third condition was
added and all three were run with everything else held fixed:

- **T (token)** — the record rendered as a CSV header plus row; no types, no units,
  no constraints.
- **TyU (typed, no constraints)** — a typed schema with units and provenance but
  *no* cross-field constraint equations.
- **C (capsule)** — the full granular capsule: typed schema, executable constraint
  equations and provenance.

Only the constraint block separates TyU from C. The record, the question, the
pinned output contract and the decoding settings are byte-identical across the
three conditions, so **C − TyU isolates the executable constraints** and
**TyU − T isolates typing**.

*Design.* Paired design: every record is answered exactly once under each
condition. Six records per domain × three domains = 18 records; 18 × 3 = 54 model
calls. Every one of the 54 answers completed without reaching the completion
ceiling and parsed as a single JSON object.

*Model and decoding.* Qwen3-0.6B, greedy (`do_sample=False`, `num_beams=1`),
non-thinking mode, temperature effectively zero, one call per record.

*Output contract.* Pinned per domain before the run: a single-line JSON object
with a fixed key order, numeric values unquoted, booleans as `true`/`false`,
`null` for undecidable fields. Pinning the contract is essential — otherwise a
schema echo contaminates the comparison.

*Statistics.* Paired bootstrap (10,000 resamples) for 95% intervals, two-sided
sign test, and Holm correction across the three planned comparisons within each
domain (TyU−T, C−TyU, C−T), applied per domain and pooled.

*Data provenance.* Because the source data of the main study cannot be
redistributed, the decomposition ran on a deterministic synthetic generator whose
field structure and constraint semantics match the main study. Its values are
therefore **not** the original distributions, and the run is read as a design
validation of the attribution question rather than a replication of Table 1. The
full sample (24 records per domain) is produced by re-running with
`--records-per-domain 24`; the harness supports resume after interruption.

**Table S1.** Three-condition scores, untruncated. M1 = field exact match; tokens are means per record; ρ = correct fields per 100 output tokens.

| Domain | Condition | M1 (%) | Prompt tok. | Output tok. | ρ |
| --- | --- | --- | --- | --- | --- |
| Transfers | T | 66.7 | 245.5 | 46.7 | 7.14 |
| Transfers | TyU | 60.0 | 362.7 | 45.8 | 6.55 |
| Transfers | C | 73.3 | 452.7 | 46.7 | 7.86 |
| Orders | T | 63.3 | 244.2 | 47.0 | 7.10 |
| Orders | TyU | 80.0 | 343.3 | 52.7 | 7.74 |
| Orders | C | 60.0 | 400.3 | 52.2 | 5.87 |
| Logistics | T | 36.7 | 321.8 | 134.8 | 1.44 |
| Logistics | TyU | 60.0 | 416.8 | 133.5 | 2.40 |
| Logistics | C | 70.0 | 460.8 | 37.8 | 9.40 |
| Overall | T | 55.6 | 270.5 | 76.2 | 5.23 |
| Overall | TyU | 66.7 | 374.3 | 77.3 | 5.56 |
| Overall | C | 67.8 | 437.9 | 45.6 | 7.71 |

**Table S2.** Planned paired comparisons. Δ in percentage points; W/L/T counts paired records improved, worsened, unchanged; sign p is two-sided; Holm p is adjusted within each domain over the three comparisons. No value reaches α = 0.05.

| Domain | Comparison | Δ (pp) | 95% CI | W/L/T | Sign p | Holm p |
| --- | --- | --- | --- | --- | --- | --- |
| Transfers | TyU−T | −6.7 | [−13.3, 0.0] | 0/2/4 | 0.500 | 1.000 |
| Transfers | C−TyU | +13.3 | [+6.7, +20.0] | 4/0/2 | 0.125 | 0.375 |
| Transfers | C−T | +6.7 | [−6.7, +20.0] | 4/2/0 | 0.688 | 1.000 |
| Orders | TyU−T | +16.7 | [0.0, +36.7] | 2/0/4 | 0.500 | 1.000 |
| Orders | C−TyU | −20.0 | [−20.0, −20.0] | 0/6/0 | 0.031 | 0.094 |
| Orders | C−T | −3.3 | [−20.0, +16.7] | 2/4/0 | 0.688 | 1.000 |
| Logistics | TyU−T | +23.3 | [+13.3, +33.3] | 5/0/1 | 0.063 | 0.125 |
| Logistics | C−TyU | +10.0 | [0.0, +23.3] | 2/0/4 | 0.500 | 0.500 |
| Logistics | C−T | +33.3 | [+20.0, +53.3] | 6/0/0 | 0.031 | 0.094 |
| Overall | TyU−T | +11.1 | [+2.2, +21.1] | 7/2/9 | 0.180 | 0.539 |
| Overall | C−TyU | +1.1 | [−6.7, +10.0] | 6/6/6 | 1.000 | 1.000 |
| Overall | C−T | +12.2 | [−0.0, +25.6] | 12/6/0 | 0.238 | 0.539 |

**Table S3.** Budget sensitivity at the logistics domain. Under the 96-token ceiling, T and TyU truncate on 5 of 6 records, which inflates the apparent constraint effect; the main text's Table 3 uses the untruncated 320-token ceiling, at which no answer is cut off.

| Ceiling | T (M1 %) | TyU (M1 %) | C (M1 %) | C−TyU (pp) | T truncation |
| --- | --- | --- | --- | --- | --- |
| 96 tokens | 13.3 | 13.3 | 70.0 | +56.7 | 5/6 |
| 320 tokens | 36.7 | 60.0 | 70.0 | +10.0 | 0/6 |

**Table S4.** Schema-echo diagnostics (mean 4-gram overlap of the answer with the prompt schema).

| Condition | Mean overlap | Max overlap |
| --- | --- | --- |
| T (token) | 0.000 | 0.000 |
| TyU (typed, no constraints) | 0.082 | 0.333 |
| C (capsule) | 0.000 | 0.000 |

**Reproducibility and file inventory**

- `code/` — `data_gen.py` (synthetic record generator), `conditions.py`
  (three-condition rendering), `run_experiment.py` (inference loop, with resume),
  `analyze.py` (scoring and paired statistics), `fig_three_condition.py` and
  `make_figs.py` (figures), `setup_env.sh` (CPU environment).
- `results_primary/` — `summary.csv`, `stats.csv`, `per_record.csv`,
  `records.jsonl`, `raw_outputs.jsonl`, `raw_all_untruncated.jsonl`,
  `paper_insert_EN.md`, `实验结果说明_CN.md`.
- `results_cap96/`, `results_cap320/` — budget-sensitivity runs.
- `figures/` — Figure 4 in vector (`.svg`, `.pdf`) and ≥300 dpi `.png`.

To reproduce: `bash code/setup_env.sh`, then
`python3 code/run_experiment.py --records-per-domain 6 --max-new-tokens 96
--contract pinned --dtype bf16`, then `python3 code/analyze.py`.
