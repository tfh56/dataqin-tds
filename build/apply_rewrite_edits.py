# -*- coding: utf-8 -*-
"""Apply the paper-rewrite edits deterministically to build_paper_v3.js.

Rebuild from the pristine build_paper.js first (cp), then run this script.
Every old string must occur exactly once; the script reports any miss.
"""
import io
import sys

SRC = "/home/user/workspace/8419287737383276045/11333415705306453716/work/build_paper_v3.js"

BLOCK_36 = '''push(H2("3.6", "Three-condition decomposition design"));
push(P("The two-condition comparison of Sect. 3.4 estimates the capsule package as a whole, because the granular condition differs from the token condition in both annotation and payload. A supplementary run therefore splits the package into its ingredients and adds a third condition. T (token) renders the record as a CSV header plus row; TyU (typed, no constraints) renders a typed schema with units and provenance but no constraint equations; C (capsule) renders the full capsule of Sect. 3.1. Only the constraint block separates TyU from C\u2014the record, the question, the pinned output contract and the decoding settings are identical across the three\u2014so C \u2212 TyU isolates the executable constraints and TyU \u2212 T isolates typing."));
push(P("Every record is answered once under each condition (paired design); with six records per domain the decomposition comprises 18 records and 54 model calls, and every answer in Tables 3 and 4 completed without reaching the completion ceiling and parsed as a single JSON object. Because the source data of the main study cannot be redistributed, the decomposition ran on a deterministic synthetic generator whose field structure and constraint semantics match the main study; its values are therefore not the original distributions, and we read the run as a design validation of the attribution question rather than as a replication of Table 1. Differences are assessed with the paired bootstrap, sign test and Holm correction of Sect. 3.5, applied within each domain."));'''

BLOCK_45 = '''push(H2("4.5", "Three-condition decomposition: typing versus executable constraints"));
push(P("Table 3 reports the three conditions and Figure 4 visualizes the exact-match panel. Pooled exact match is 55.6% under T, 66.7% under TyU and 67.8% under C, which attributes +11.1 pp to typing and only +1.1 pp to the constraint block; the domain panel shows why that aggregate is misleading, because the two ingredients trade places across regimes."));
push(P("Transfers. Typing alone does not help (TyU \u2212 T = \u22126.7 pp), while the executable constraints lift the score above the token baseline (C \u2212 TyU = +13.3 pp, 95% CI [+6.7, +20.0], four wins and no losses). The transfers gain, and with it the fabrication-to-abstention trade of Sect. 4.2, therefore comes from the constraint block rather than from typing."));
push(P("Orders. Typing is the effective ingredient (TyU \u2212 T = +16.7 pp against the token baseline), and adding the executable constraints costs 20.0 pp more (C \u2212 TyU = \u221220.0 pp, 95% CI [\u221220.0, \u221220.0], all six paired records worse, sign p = 0.031)\u2014the strongest single effect in the decomposition. Constraints that are decisive in the transfer regime are counter-productive here, and C ends slightly below T (C \u2212 T = \u22123.3 pp). The order-regime gain of Table 1 is thus a typing effect rather than a constraint effect."));
push(P("Logistics. Typing contributes +23.3 pp (five wins against one tie) and the constraints add a further +10.0 pp, so C \u2212 T reaches +33.3 pp with six wins and no losses; the capsule answers in 38 output tokens against 135 for the token baseline, and its answer density \u03c1 is 6.5 times higher (9.40 against 1.44). The density chain of Sect. 3.2 therefore survives in the regime with the longest records once the output contract is pinned, and the echo collapse of Sect. 4.4 is what happens when it is not."));
push(P("Two mechanism-level facts are independent of the significance threshold. First, in the long-record domain the capsule answers are shorter while scoring higher (38 against 135 output tokens). Second, the typed-without-constraint condition is the only one that echoes the schema: its mean 4-gram overlap with the prompt schema is 0.082 with a maximum of 0.333, against 0.000 for both the token baseline and the full capsule."));
push(P("The statistical caveat is deliberate. With six records per domain none of the twelve planned comparisons of Table 4 survives Holm correction at \u03b1 = 0.05 (smallest adjusted p = 0.094), so the per-domain signs are directions of effect from one seed rather than confirmatory estimates. One budget sensitivity must also be reported: at the initial 96-token completion ceiling the logistic answers of T and TyU are truncated on five of six records, which inflates C \u2212 TyU to an apparent +56.7 pp. Re-running those two conditions at a 320-token ceiling gives T = 36.7%, TyU = 60.0% and C = 70.0%\u2014the true logistic C \u2212 TyU of +10.0 pp, with the capsule unchanged because it never truncates. Table 3 is scored under that untruncated convention and contains no truncated answer."));'''

BLOCK_T3 = '''push(PB());
push(new Paragraph({ children: [R("Table 3.  ", { size: 16, bold: true }), R("Three-condition decomposition: exact match (M1), fabrication rate (M2), token cost and answer density by domain and condition.", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([1250, 1100, 1050, 1050, 1100, 1100, 850, 1526], ["Domain", "Cond.", "M1 (%)", "M2 (%)", "In tok", "Out tok", "\u03c1", "Coverage"], [
  ["Transfers", "T", "66.7", "33.3", "246", "47", "7.14", "0.0%"],
  ["Transfers", "TyU", "60.0", "25.0", "363", "46", "6.55", "0.0%"],
  ["Transfers", "C", "73.3", "26.7", "453", "47", "7.86", "100.0%"],
  ["Orders", "T", "63.3", "35.0", "244", "47", "7.10", "0.0%"],
  ["Orders", "TyU", "80.0", "25.0", "343", "53", "7.74", "0.0%"],
  ["Orders", "C", "60.0", "40.0", "400", "52", "5.87", "100.0%"],
  ["Logistics", "T", "36.7", "63.3", "322", "135", "1.44", "0.0%"],
  ["Logistics", "TyU", "60.0", "40.0", "417", "134", "2.40", "0.0%"],
  ["Logistics", "C", "70.0", "30.8", "461", "38", "9.40", "100.0%"],
  ["Overall", "T", "55.6", "44.4", "270", "76", "5.23", "0.0%"],
  ["Overall", "TyU", "66.7", "30.0", "374", "77", "5.56", "0.0%"],
  ["Overall", "C", "67.8", "32.5", "438", "46", "7.71", "100.0%"],
]));
push(new Paragraph({ children: [R("Note: T, CSV token; TyU, typed schema without constraints; C, full capsule. M1, field exact match (%), the mean over records of correctly answered fields out of five; M2, fabrication rate (% of non-null answers that are wrong, fields the model abstains on being excluded from that denominator); \u03c1, correct fields per 100 output tokens; coverage, the share of records answered non-null, which follows the constraint coverage of the condition. Token counts are means per record. Six records per domain, 18 records and 54 calls in total, with no truncated answer. Overall rows are the simple mean over the 18 paired records and are therefore not on the field-weighted basis of Table 1.", { size: 16 })], spacing: { before: 80, after: 240 } }));'''

BLOCK_T4 = '''push(PB());
push(new Paragraph({ children: [R("Table 4.  ", { size: 16, bold: true }), R("Planned paired comparisons in the three-condition decomposition (paired bootstrap with 10,000 resamples, sign test, Holm correction within each domain).", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([1300, 1300, 1050, 1900, 1100, 1200, 1176], ["Domain", "Comparison", "\u0394 (pp)", "95% CI", "W/L/T", "Sign p", "Holm p"], [
  ["Transfers", "TyU \u2212 T", "\u22126.7", "[\u221213.3, 0.0]", "0/2/4", "0.500", "1.000"],
  ["Transfers", "C \u2212 TyU", "+13.3", "[+6.7, +20.0]", "4/0/2", "0.125", "0.375"],
  ["Transfers", "C \u2212 T", "+6.7", "[\u22126.7, +20.0]", "4/2/0", "0.688", "1.000"],
  ["Orders", "TyU \u2212 T", "+16.7", "[0.0, +36.7]", "2/0/4", "0.500", "1.000"],
  ["Orders", "C \u2212 TyU", "\u221220.0", "[\u221220.0, \u221220.0]", "0/6/0", "0.031", "0.094"],
  ["Orders", "C \u2212 T", "\u22123.3", "[\u221220.0, +16.7]", "2/4/0", "0.688", "1.000"],
  ["Logistics", "TyU \u2212 T", "+23.3", "[+13.3, +33.3]", "5/0/1", "0.063", "0.125"],
  ["Logistics", "C \u2212 TyU", "+10.0", "[0.0, +23.3]", "2/0/4", "0.500", "0.500"],
  ["Logistics", "C \u2212 T", "+33.3", "[+20.0, +53.3]", "6/0/0", "0.031", "0.094"],
  ["Overall", "TyU \u2212 T", "+11.1", "[+2.2, +21.1]", "7/2/9", "0.180", "0.539"],
  ["Overall", "C \u2212 TyU", "+1.1", "[\u22126.7, +10.0]", "6/6/6", "1.000", "1.000"],
  ["Overall", "C \u2212 T", "+12.2", "[0.0, +25.6]", "12/6/0", "0.238", "0.539"],
]));
push(new Paragraph({ children: [R("Note: \u0394 is the difference in M1 exact match in percentage points; W/L/T counts paired records improved, worsened and unchanged; Holm p is adjusted within each domain over the three planned comparisons. No value reaches \u03b1 = 0.05.", { size: 16 })], spacing: { before: 80, after: 120 } }));'''

E = []

# 1 abstract methods
E.append((
    "Outcomes were field-level exact match, fabrication rate, coverage and token cost, tested by paired bootstrap and a sign test over the 72 paired records.",
    "Outcomes were field-level exact match, fabrication rate, coverage and token cost, tested by paired bootstrap and a sign test over the 72 paired records. A supplementary three-condition decomposition (CSV token; typed schema without constraints; full capsule) was then run on 18 records, six per domain, to separate the contribution of typing from that of executable constraints.",
))

# 2 abstract results
E.append((
    "and capsule inputs cost 84.6% more input tokens, with total tokens up 58.0%.",
    "and capsule inputs cost 84.6% more input tokens, with total tokens up 58.0%. The decomposition shows the capsule's benefit to be domain-specific in its ingredients: in transfers the executable constraints lift exact match by 13.3 pp over the typed-only condition, in logistics typing contributes 23.3 pp and the constraints a further 10.0 pp, whereas in orders typing alone is the effective ingredient and the constraints cost 20.0 pp on every paired record. Pooled, typing contributes +11.1 pp and the constraint block only +1.1 pp; with six records per domain no comparison survives Holm correction, so the decomposition indicates directions of effect rather than confirmed ones.",
))

# 3 abstract limitations
E.append((
    'R("One model family at one scale, one decoding setting and no seed replication; PaySim is synthetic; the transfer sample is fraud-enriched; and because the capsule condition changes both semantic annotation and payload compactness, the measured differences belong to the capsule package, not to semantic completeness in isolation. Arithmetic-heavy fields remain weak in both conditions.")',
    'R("One model family at one scale, one decoding setting and no seed replication. The supplementary three-condition decomposition separates typing from executable constraints, but with six records per domain and a single seed none of its twelve comparisons survives Holm correction, so its attribution is directional; PaySim is synthetic and the transfer sample is fraud-enriched; and arithmetic-heavy fields remain weak in both conditions.")',
))

# 4 abstract conclusions
E.append((
    "and actively harmful under loose output contracts. Because schema completeness,",
    "and actively harmful under loose output contracts. The decomposition adds that the two ingredients of a capsule are themselves domain-specific\u2014typing carries the orders and logistics gains, while executable constraints carry the transfers gain and are counter-productive in orders. Because schema completeness,",
))

# 5 intro caveat
E.append((
    "the measured differences are attributable to the capsule package as a whole rather than to semantic completeness in isolation (Sect. 5.3).",
    "the two-condition comparison measures the capsule package as a whole rather than semantic completeness in isolation, so we add a supplementary three-condition decomposition that separates typing from executable constraints and report it with its power limits stated (Sect. 4.5).",
))

# 6 contributions
E.append((
    "includes the negative logistic regime in full (Sect. 4);",
    "includes the negative logistic regime in full, together with a supplementary three-condition decomposition that separates typing from executable constraints (Sect. 4.5);",
))

# 7 section 2.3
E.append((
    'not of the input packaging.")]));',
    'not of the input packaging. Whether typing and executable constraints contribute separately, or only as an inseparable package, is an empirical question that our three-condition decomposition addresses directly (Sect. 4.5).")]));',
))

# 8 section 3.4 add pointer
E.append((
    'The production configuration discussed in Sect. 5.1\u2014a 27B-class model served by vLLM\u2014inherits the same capsule contract; those 27B claims are architectural and are not benchmarked here."));',
    'The production configuration discussed in Sect. 5.1\u2014a 27B-class model served by vLLM\u2014inherits the same capsule contract; those 27B claims are architectural and are not benchmarked here."));\npush(P("This two-condition comparison measures the capsule package, not its ingredients. Sect. 3.6 therefore adds a decomposition design that holds the record, the question, the output contract and the decoding fixed and varies only the constraint block."));',
))

# 9 section 3.6 insert
E.append((
    'Pooled figures are field-weighted rather than simple domain means; this matters because M2 and M3 have different denominators across domains."));',
    'Pooled figures are field-weighted rather than simple domain means; this matters because M2 and M3 have different denominators across domains."));\n\n' + BLOCK_36,
))

# 10 section 4.4 echo sentence
E.append((
    "And fraud flags retain residual misses on ambiguous rows, a limitation aggravated by the enriched transfer sample (Sect. 5.3).",
    "And fraud flags retain residual misses on ambiguous rows, a limitation aggravated by the enriched transfer sample (Sect. 5.3). The decomposition of Sect. 4.5 reproduces the echo mechanism in controlled form: the typed-without-constraint condition is the only one whose answers overlap the prompt schema (mean 4-gram overlap 0.082, maximum 0.333), against 0.000 for both the CSV token baseline and the full capsule.",
))

# 11 section 4.5 insert
E.append((
    "// ---------------- 5 Discussion ----------------",
    BLOCK_45 + "\n\n// ---------------- 5 Discussion ----------------",
))

# 12 section 5.3 attribution
E.append((
    'push(P("Four limitations bound this study. (i) Attribution. The two conditions differ in both semantic annotation and payload compactness, so the measured differences belong to the capsule package as a whole. The attribution to semantic completeness in isolation requires a third condition\u2014a typed, constraint-free compact serialization\u2014which we did not run; the order-regime gain is therefore capsules-as-implemented rather than semantics-alone. We state this as the principal open question rather than as a result."));',
    'push(P("Four limitations bound this study. (i) Attribution. The two main conditions differ in both semantic annotation and payload compactness, so Table 1 measures the capsule package. The supplementary decomposition of Sect. 4.5 splits that package into typing and executable constraints and finds the two ingredients domain-specific, but it rests on six records per domain and a single seed, none of its twelve comparisons survives Holm correction, and its records are synthetic; we therefore report it as a direction of effect and keep the package-level reading of Table 1 as the confirmatory result."));',
))

# 13 section 5.3 scale and power
E.append((
    "no seed replication and 24 records per domain. Paired tests over 72 pairs reach significance,",
    "no seed replication and 24 records per domain in the main study (six in the decomposition). Paired tests over 72 pairs reach significance,",
))

# 14 conclusion paragraph 1
E.append((
    "The pooled comparison (63.1% \u2192 46.4%) therefore estimates the capsule package, not semantics alone; isolating the semantic contribution needs the additional condition of Sect. 5.3.",
    "The pooled comparison (63.1% \u2192 46.4%) therefore estimates the capsule package, not semantics alone; the decomposition of Sect. 4.5 splits that package into typing and executable constraints, locates the transfers gain (+13.3 pp) in the constraint block and the logistics gain (+23.3 pp) in typing, and shows the constraints to be counter-productive in orders (\u221220.0 pp on every paired record), with the caveat that these per-domain signs rest on six records.",
))

# 15 future work
E.append((
    "Future work: a constraint-free compact baseline to separate format from semantics,",
    "Future work: re-running the three-condition decomposition on the full 24-record samples and on real rather than synthetic records, a compact-format control (ONTO, TOON) to separate compactness from semantics,",
))

# 16 author contribution statement
E.append((
    "LIU Chang and YU Xuemai: implemented the serialization harness and ran the experiments.",
    "LIU Chang and YU Xuemai: implemented the serialization harness, ran the main experiments and ran the supplementary three-condition decomposition.",
))

# 17 acknowledgements
E.append((
    "Computations reported here were run on CPU-only hardware to establish the edge configuration.",
    "Computations reported here, including the supplementary three-condition decomposition, were run on CPU-only hardware to establish the edge configuration.",
))

# 18 supporting information
E.append((
    'push(P("Supporting Information S1: the released harness (serialization, prompting, scoring and analysis scripts) together with the raw per-record outputs and the exact per-domain coverage values reported qualitatively in Table 1."));',
    'push(P("Supporting Information S1: the released harness (serialization, prompting, scoring and analysis scripts) together with the raw per-record outputs, the exact per-domain coverage values reported qualitatively in Table 1, and the three-condition decomposition of Sect. 4.5 (condition definitions, prompts, per-record outputs, paired statistics and the synthetic record generator)."));',
))

# 19 figure legend for Fig. 4
E.append((
    'push(legend("Governance-to-circulation pipeline: capsules are scored before inference, serve LLM calls, anchor evidence chains and carry pre-inference quality disclosures into data-element pricing."));',
    'push(legend("Governance-to-circulation pipeline: capsules are scored before inference, serve LLM calls, anchor evidence chains and carry pre-inference quality disclosures into data-element pricing."));\npush(legend("Three-condition decomposition: field exact match by domain for the CSV token (T), typed-without-constraint (TyU) and full capsule (C) conditions (Qwen3-0.6B, greedy, pinned contract, six records per domain)."));',
))

# 20 figures list
E.append((
    '  ["Fig. 3", "/home/user/workspace/8419287737383276045/11333415705306453716/work/media/word/media/image3.png", 500, 167, "Governance-to-circulation pipeline"],\n];',
    '  ["Fig. 3", "/home/user/workspace/8419287737383276045/11333415705306453716/work/media/word/media/image3.png", 500, 167, "Governance-to-circulation pipeline"],\n  ["Fig. 4", "/home/user/workspace/8419287737383276045/11333415705306453716/work/exp/results/fig_three_condition.png", 600, 320, "Three-condition decomposition"],\n];',
))

# 21 tables 3 and 4
E.append((
    'push(new Paragraph({ children: [R("Note: values are means per record. \u03c1 is the answer density of Eq. (2), i.e. correctly answered fields per 100 output tokens. Input tokens rise by 84.6%, output tokens fall by 14.3% and total tokens rise by 58.0%.", { size: 16 })], spacing: { before: 80, after: 120 } }));',
    'push(new Paragraph({ children: [R("Note: values are means per record. \u03c1 is the answer density of Eq. (2), i.e. correctly answered fields per 100 output tokens. Input tokens rise by 84.6%, output tokens fall by 14.3% and total tokens rise by 58.0%.", { size: 16 })], spacing: { before: 80, after: 120 } }));\n\n' + BLOCK_T3 + "\n\n" + BLOCK_T4,
))

# 22 output file name
E.append((
    "work/out/\u8bba\u6587_\u82f1\u6587\u6392\u7248_\u5b9a\u7a3f.docx', b)",
    "work/out/\u8bba\u6587_\u6539\u5199\u7a3f_\u6574\u5408\u4e09\u6761\u4ef6\u5206\u89e3\u5b9e\u9a8c.docx', b)",
))

with io.open(SRC, "r", encoding="utf-8") as fh:
    text = fh.read()

problems = []
for i, (old, new) in enumerate(E, 1):
    n = text.count(old)
    if n != 1:
        problems.append((i, n, old[:70]))
        continue
    text = text.replace(old, new, 1)

if problems:
    print("FAILED replacements:")
    for i, n, head in problems:
        print("  edit %d: found %d occurrence(s): %r" % (i, n, head))
    sys.exit(1)

with io.open(SRC, "w", encoding="utf-8") as fh:
    fh.write(text)

print("applied %d replacements" % len(E))
