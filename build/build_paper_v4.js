const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType,
  BorderStyle, WidthType, HeadingLevel, PageBreak, Footer, PageNumber } = require('docx');

const F = "Times New Roman";
const R = (text, o) => new TextRun({ text, font: F, size: 24, ...(o || {}) });
const S = (n) => new TextRun({ text: n, font: F, size: 24, superScript: true });
const P = (runs, o) => { if (typeof runs === 'string') runs = [R(runs)]; return new Paragraph({ children: runs, spacing: { line: 240, lineRule: 'auto', after: 60 }, ...(o || {}) }); };
const H1 = (num, t) => new Paragraph({ children: [R((num ? num + "  " : "") + t, { bold: true, size: 28 })], spacing: { before: 300, after: 140 }, heading: HeadingLevel.HEADING_1 });
const H2 = (num, t) => new Paragraph({ children: [R(num + "  " + t, { bold: true, size: 25 })], spacing: { before: 220, after: 100 }, heading: HeadingLevel.HEADING_2 });
const B = (t) => P([R(t, { bold: true, size: 26 })]);
const PB = () => new Paragraph({ children: [new PageBreak()] });

const legend = (txt) => new Paragraph({ children: [R("Fig. ", { size: 18, bold: true }), R(txt, { size: 18 })], spacing: { line: 240, lineRule: 'auto', after: 120 } });

const L = [];
const push = (...x) => x.forEach(e => L.push(e));

// ---------------- front matter ----------------
push(new Paragraph({ children: [R("When Semantic Capsules Help Small Language Models: A Controlled Three-Domain Study of Business-Event Understanding", { bold: true, size: 36 })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }));

push(new Paragraph({ children: [
  R("LIU Chang", { size: 21 }), S("2"), R(", ", { size: 21 }),
  R("YU Xuemai", { size: 21 }), S("3,*"), R(", ", { size: 21 }),
  R("ZHAO Pingsheng", { size: 21 }), S("1"), R(", ", { size: 21 }),
  R("TANG Ziqi", { size: 21 }), S("4"), R(", ", { size: 21 }),
  R("TANG Fuhua", { size: 21 }), S("5,9"), R(", ", { size: 21 }),
  R("QI Lihong", { size: 21 }), S("6,2,*"), R(", ", { size: 21 }),
  R("TANG Yuhan", { size: 21 }), S("2"), R(", ", { size: 21 }),
  R("TIAN Yonghong", { size: 21 }), S("5,7,*"), R(", ", { size: 21 }),
  R("WENG Jian", { size: 21 }), S("8"), R(" & ", { size: 21 }),
  R("CHEN Zuoning", { size: 21 }), S("9"),
], alignment: AlignmentType.CENTER, spacing: { after: 120 } }));

push(new Paragraph({ children: [R("* Co-corresponding authors: YU Xuemai, QI Lihong, TIAN Yonghong.", { size: 18 })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }));

[
  "1  Research Center for Data Science and Intelligent Governance, Beijing 100089, China",
  "2  Wuxi OneTech Science Co., Ltd., Wuxi 214121, China",
  "3  Zhejiang DataQin Technology Co., Ltd., Hangzhou 311100, China",
  "4  Box Inc., Redwood City 94063, CA, USA",
  "5  PengCheng Laboratory, Shenzhen 518108, China",
  "6  Wuxi Taihu University, Wuxi 214064, China",
  "7  Peking University, Beijing 100871, China",
  "8  Guangzhou University, Guangzhou 510006, China",
  "9  National Research Center for Parallel Computer Engineering and Technology, Beijing 100190, China",
].forEach(a => push(new Paragraph({ children: [R(a, { size: 18 })], spacing: { line: 240, lineRule: 'auto', after: 0 } })));
push(new Paragraph({ children: [R("", { size: 18 })], spacing: { after: 200 } }));

push(H1("", "Abstract"));
push(P([R("Objective: ", { bold: true }), R("Token serialization is the de-facto interface between enterprise data and large language models (LLMs), yet it strips the types, units and constraints that make business records semantically self-contained. This study asks whether repackaging a business event as a schema-typed, constraint-explicit semantic capsule changes how a small language model answers questions about the very same record.")]));
push(P([R("Methods: ", { bold: true }), R("Both conditions serialize the identical record: a CSV header plus row (token condition) or a capsule carrying types, executable constraints and provenance (granular condition). Three open business-event domains were used—mobile-money transfers (PaySim), e-commerce orders (Olist) and shipment tracking—with 24 records per domain (72 records and 360 answerable fields per condition). The model was a single open-weight small model (Qwen3-0.6B, Apache-2.0), non-thinking mode, greedy decoding, temperature 0, one call per record. Outcomes were field-level exact match, fabrication rate, coverage and token cost, tested by paired bootstrap and a sign test over the 72 paired records. A supplementary three-condition decomposition (CSV token; typed schema without constraints; full capsule) was then run on 18 records, six per domain, to separate the contribution of typing from that of executable constraints.")]));
push(P([R("Results: ", { bold: true }), R("The result is deliberately mixed. Orders (relational sums over typed item lists) rise from 60.0% to 85.0% exact match and fabrication falls from 24.2% to 15.0%. Transfers change failure mode rather than score (75.8% to 52.5%): fabricated answers fall from 21.6% to 0.0% while coverage falls, i.e. abstention replaces guessing. Logistics collapses under capsules (53.3% to 1.7%), a schema-echo negative result reported in full. The pooled exact match falls from 63.1% to 46.4% (−16.7 percentage points, field-weighted), and capsule inputs cost 84.6% more input tokens, with total tokens up 58.0%. The decomposition shows the capsule's benefit to be domain-specific in its ingredients: in transfers the executable constraints lift exact match by 13.3 pp over the typed-only condition, in logistics typing contributes 23.3 pp and the constraints a further 10.0 pp, whereas in orders typing alone is the effective ingredient and the constraints cost 20.0 pp on every paired record. Pooled, typing contributes +11.1 pp and the constraint block only +1.1 pp; with six records per domain no comparison survives Holm correction, so the decomposition indicates directions of effect rather than confirmed ones.")]));
push(P([R("Limitations: ", { bold: true }), R("One model family at one scale, one decoding setting and no seed replication. The supplementary three-condition decomposition separates typing from executable constraints, but with six records per domain and a single seed none of its twelve comparisons survives Holm correction, so its attribution is directional; PaySim is synthetic and the transfer sample is fraud-enriched; and arithmetic-heavy fields remain weak in both conditions.")]));
push(P([R("Conclusions: ", { bold: true }), R("Semantic completeness at the input layer is conditional rather than universal: a clear net win for relational events, a calibration trade for flat numeric bindings, and actively harmful under loose output contracts. The decomposition adds that the two ingredients of a capsule are themselves domain-specific—typing carries the orders and logistics gains, while executable constraints carry the transfers gain and are counter-productive in orders. Because schema completeness, constraint coverage and input-side density are computable without inference, the pre-inference part of the capsule scorecard remains usable as a model-independent data-quality disclosure for data-element pricing and provenance anchoring.")]));
push(P([R("Keywords: ", { bold: true }), R("granular data; semantic capsule; token economy; small language models; hallucination")], { spacing: { before: 120, line: 240, lineRule: 'auto', after: 120 } }));

// ---------------- graphical abstract ----------------
push(PB());
push(B("Graphical Abstract"));
push(new Paragraph({ children: [new ImageRun({ type: "png", data: fs.readFileSync("/home/user/workspace/8419287737383276045/11333415705306453716/work/out/graphical_abstract.png"), transformation: { width: 600, height: 328 }, altText: { title: "Graphical Abstract", description: "One record, three regimes", name: "Graphical Abstract" } })], alignment: AlignmentType.CENTER, spacing: { before: 160, after: 160 } }));

// ---------------- 1 Introduction ----------------
push(H1("1", "Introduction"));
push(P([R("Enterprises pipe business records—payments, orders, shipments—into large language models (LLMs) by flattening them into token streams. Structured-output benchmarks show that this serialization step is not neutral: models mis-copy numerals, drop fields and invent values at non-trivial rates "), S("[1]"), R(", and hallucination remains the canonical failure mode of neural generation "), S("[2]"), R(".")]));
push(P([R("The cost is twofold. First, every semantic property the source system already knew—types, units, balance equations, foreign keys—must be re-inferred from context at inference time. Second, redundant serialization inflates the token budget, and with it the energy and dollar cost of every call: data-centric surveys argue that fixing the input side now dominates model-side scaling for green AI "), S("[3]"), R(", while prompt-compression research attacks the same budget from the model side "), S("[4]"), R(". Recent work on LLM input serialization shows that the encoding itself is a first-order design decision—columnar notations cut JSON token overhead by 46–51% "), S("[16]"), R(", and compact formats such as TOON reduce tokens further in uniform-array settings "), S("[17]"), R(".")]));
push(P("This study takes the data side seriously. Following granular data theory, we package each business event as a semantic capsule: a typed, constraint-explicit, provenance-carrying unit whose information content is fixed at governance time. The packaging is a pure input transformation—the same model, weights and decoding receive either a CSV serialization (token condition) or the capsule of the identical record (granular condition). The capsule is lossless with respect to the record, so the comparison holds model capability constant and isolates the capsule package."));
push(P("Two caveats follow from the design and are carried through the paper. Because the capsule changes both the semantic annotation and the compactness of the payload, the two-condition comparison measures the capsule package as a whole rather than semantic completeness in isolation, so we add a supplementary three-condition decomposition that separates typing from executable constraints and report it with its power limits stated (Sect. 4.5). And because the capsule restates schema information, its input cost is expected to rise, consistent with accounts in which typed context spends tokens and buys addressability rather than savings; we therefore report input cost and answer efficiency separately rather than compressing them into a single net figure."));
push(P([R("Contributions. ", { bold: true }), R("This paper contributes (i) a capsule formalism together with an explicit statement of which scorecard components are computable before inference and which are not (Sect. 3); (ii) a controlled three-domain evaluation on a small open-weight model that reports field-level exact match, fabrication, coverage and token cost, and includes the negative logistic regime in full, together with a supplementary three-condition decomposition that separates typing from executable constraints (Sect. 4.5); and (iii) a governance-to-circulation pipeline in which the pre-inference part of the scorecard serves as a model-independent data-quality disclosure for data-element pricing and provenance anchoring (Sect. 5). The remainder of the paper reviews related work (Sect. 2), specifies the formalism and the design (Sect. 3), reports results (Sect. 4) and discusses deployment, pricing and limitations (Sect. 5).")]));

// ---------------- 2 Literature review ----------------
push(H1("2", "Literature review"));
push(H2("2.1", "Structured and typed inputs for LLMs"));
push(P([R("A roadmap for unifying LLMs with knowledge graphs argues that external, machine-checkable structure should complement parametric memory "), S("[6]"), R("; schema-guided dialogue introduced service schemas as first-class conditioning signals "), S("[7]"), R("; and table-QA benchmarks quantify how brittle models remain over serialized tables "), S("[8]"), R(". Capsules differ from all three: they package event-level semantics with executable constraints rather than entity graphs or dialogue slots, and they are scored before inference rather than evaluated after it.")]));
push(P([R("A closely related line treats the record itself as a typed unit. Data-centric NL2SQL retrieval augments generation with query capsules—structured units carrying a natural-language description of intent and a SQL skeleton with typed placeholders "), S("[19]"), R(". The mechanism is similar in spirit—declare types and structure alongside values—but the object and the downstream task differ: query capsules condition retrieval for SQL generation, whereas our capsules condition a single-record question-answering call over business events.")]));

push(H2("2.2", "Event-data quality and semantic communication"));
push(P([R("Event-log preprocessing reviews catalogue the noise patterns that event streams carry into downstream analytics "), S("[9]"), R("; our constraint fields attack the same noise at the packaging stage rather than after it. Semantic-communication theory motivates exchanging task-relevant meaning rather than raw bits, with causal formulations for digital twins "), S("[10]"), R(" and a growing body of work on semantic information measures "), S("[11]"), R(". This line supplies the conceptual warrant for treating a business event, rather than a table cell, as the unit of exchange. Our contribution is narrower: we do not propose a new information measure for semantic communication in general, but a computable, per-record scorecard for one class of event payloads.")]));

push(H2("2.3", "Serialization economy and representation choice"));
push(P([R("The closest competing line—and one this paper must be read against—concerns how the input is serialized, independently of what it says. ONTO shows that declaring field names once and arranging values columnar-wise cuts JSON token overhead by 46–51% on operational datasets, and that key repetition accounts for the majority of JSON's overhead "), S("[16]"), R("; the same schema-once design underlies TOON, a compact, lossless encoding of the JSON data model that reports 30–60% token savings in uniform-array settings "), S("[17]"), R(". Crucially, these gains come from format compactness, not from adding semantics: the payloads compared are semantically identical.")]));
push(P([R("A complementary result concerns typed context in agent harnesses, where schema-bearing serialization spends tokens and the benefit is addressability—the ability to prune, validate and gate a record before the model reads it—rather than savings. Finally, work on the structure tax shows that constraining output structure does not degrade accuracy per se: reasoning-first field ordering matches or exceeds free-form accuracy, whereas answer-first ordering causes steep drops, particularly in smaller models "), S("[18]"), R(". This last result offers a mechanism for the third regime we observe (Sect. 4.4): the failure is a property of the output contract and the model's propensity to echo a schema, not of the input packaging. Whether typing and executable constraints contribute separately, or only as an inseparable package, is an empirical question that our three-condition decomposition addresses directly (Sect. 4.5).")]));

push(H2("2.4", "Cost, fidelity and valuation"));
push(P([R("KV-cache and label-space compression reduce inference cost on the model side "), S("[12]"), R("; capsule packaging is complementary and composable with them. Hallucination-detection pipelines certify outputs after generation "), S("[13]"), R("; capsule constraints prevent a subset of fabrications by construction. Edge-inference optimization and local LLM deployments motivate small-model fidelity "), S("[14]"), S("[15]"), R(". Shapley-style data valuation prices data by downstream utility "), S("[5]"), R("; our scorecard is a per-unit, model-independent complement, but only its pre-inference components qualify for that claim (Sect. 3.2).")]));

// ---------------- 3 Methodology ----------------
push(H1("3", "Methodology (Design/Approach)"));
push(H2("3.1", "Capsule definition"));
push(P("A capsule C for a business event e is a tuple (S, V, K, Π) where S is a typed schema (enum, decimal, boolean, timestamp, keys), V the observed values, K a constraint set (e.g. newbalanceOrig = oldbalanceOrg − amount for transfers; Σ item prices = total for orders), and Π provenance (source row, transformation step, capsule version). Figure 1 contrasts the two input forms for the same transfer record. The capsule is lossless with respect to the record: every field answerable from the CSV row is answerable from the capsule and vice versa, so any measured difference is attributable to the packaging alone."));

push(H2("3.2", "What is computable before inference"));
push(P("Two distinct densities must be kept apart, because only one of them is computable without the model."));
push(P([R("Input-side semantic density, σ = I_sem / L_in, where I_sem is the number of task-relevant fields the capsule carries and L_in the input length in tokenizer units (Eq. 1). Because I_sem is fixed across conditions by design, σ is computable from governance metadata and a tokenizer alone, i.e. before any inference. For the transfer record of Figure 1, σ(CSV) = 5/175 = 2.86 and σ(capsule) = 5/323 = 1.55 correct fields per 100 input tokens—the capsule is cheaper to define but dearer to send, an honest price of self-description "), S("[16]"), R(".")]));
push(P("Answer density, ρ = (correctly answered fields per record) / (output tokens per record) × 100 (Eq. 2). ρ involves the model's answer and is therefore post-inference."));
push(P("A model-independent quality disclosure can therefore be built only from the pre-inference part: schema completeness (which fields are declared and typed), constraint coverage (which invariants are executable), field counts and σ. ρ and field exact match require the model and are reported as measured outcomes, not as disclosures."));
push(new Paragraph({ children: [R("σ = I_sem / L_in", { size: 24, italics: true }), R("    (1)", { size: 24 })], alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 } }));
push(new Paragraph({ children: [R("ρ = (correct fields per record) / (output tokens per record) × 100", { size: 24, italics: true }), R("    (2)", { size: 24 })], alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 } }));

push(H2("3.3", "Data"));
push(P("Three open business-event datasets were used. (i) Transfers: PaySim mobile-money transactions (MIT-licensed mirror), TRANSFER and CASH_OUT rows with non-zero destination balances. (ii) Orders: the Brazilian e-commerce Olist corpus (MIT), delivered orders joined to item and payment tables, with aggregates computed as ground truth. (iii) Logistics: an open shipment-tracking stream of 180k events grouped into shipments with at least six events and three hubs. Twenty-four records per domain (72 records per condition, 360 answerable fields per condition) were drawn under a fixed seed."));
push(P("The transfer sample is fraud-enriched: about 20% of the 24 sampled transfer records carry isFraud = 1, versus roughly 0.13% in the full log, so fraud-flag accuracy is not a prevalence estimate. The enrichment is disclosed because fraud statistics are not the object of study."));

push(H2("3.4", "Conditions and model"));
push(P("Both conditions serialize the same 24 records per domain. Token renders the record as a CSV header plus row—the default enterprise piping. Granular renders the capsule of Figure 1(b), with typed fields, constraints and provenance. Both conditions receive an explicit output contract: the question and the expected field name are stated, so that the model is asked for a value rather than for a schema echo (the reason is empirical; see Sect. 4.4)."));
push(P("The model is the open-weight Qwen3-0.6B (Apache-2.0), non-thinking mode, greedy decoding, temperature 0, one call per record, answers capped at 64 new tokens. We deliberately use a small model: if packaging rescues a 0.6B model, the case for cost-constrained deployment strengthens. The production configuration discussed in Sect. 5.1—a 27B-class model served by vLLM—inherits the same capsule contract; those 27B claims are architectural and are not benchmarked here."));
push(P("This two-condition comparison measures the capsule package, not its ingredients. Sect. 3.6 therefore adds a decomposition design that holds the record, the question, the output contract and the decoding fixed and varies only the constraint block."));

push(H2("3.5", "Metrics and statistics"));
push(P("Each record carries five question fields whose ground truth is computed from the data itself (transfers: type, amount, balance-after, consistency, fraud; orders: status, items, price, freight, lag; logistics: status, events, origin, destination, hours)."));
push(P([R("M1 ", { bold: true }), R("field exact match—the extraction-fidelity standard of structured-output benchmarks "), S("[1]"), R(".")], { spacing: { line: 240, lineRule: 'auto', after: 0 } }));
push(P([R("M2 ", { bold: true }), R("fabrication rate—the share of records whose non-null answer is wrong "), S("[2]"), R(".")], { spacing: { line: 240, lineRule: 'auto', after: 0 } }));
push(P([R("M3 ", { bold: true }), R("coverage—the share of records answered with a non-null value. M2 and M3 are reported together, because a rate of wrong non-null answers can be driven to zero by abstaining; reporting M2 alone would reward abstention (Sect. 4.2).")], { spacing: { line: 240, lineRule: 'auto', after: 0 } }));
push(P([R("M4 ", { bold: true }), R("token cost—prompt plus completion tokens per record.")], { spacing: { line: 240, lineRule: 'auto', after: 0 } }));
push(P([R("M5 ", { bold: true }), R("densities σ and ρ of Sect. 3.2.")], { spacing: { line: 240, lineRule: 'auto', after: 60 } }));
push(P("Differences in M1 are reported as percentage-point (pp) changes over the 72 paired records (24 per domain × 3 domains); significance is assessed by a paired bootstrap with 10,000 resamples and a sign test over the same 72 pairs. Pooled figures are field-weighted rather than simple domain means; this matters because M2 and M3 have different denominators across domains."));

push(H2("3.6", "Three-condition decomposition design"));
push(P("The two-condition comparison of Sect. 3.4 estimates the capsule package as a whole, because the granular condition differs from the token condition in both annotation and payload. A supplementary run therefore splits the package into its ingredients and adds a third condition. T (token) renders the record as a CSV header plus row; TyU (typed, no constraints) renders a typed schema with units and provenance but no constraint equations; C (capsule) renders the full capsule of Sect. 3.1. Only the constraint block separates TyU from C—the record, the question, the pinned output contract and the decoding settings are identical across the three—so C − TyU isolates the executable constraints and TyU − T isolates typing."));
push(P("Every record is answered once under each condition (paired design); with six records per domain the decomposition comprises 18 records and 54 model calls, and every answer in Tables 3 and 4 completed without reaching the completion ceiling and parsed as a single JSON object. Because the source data of the main study cannot be redistributed, the decomposition ran on a deterministic synthetic generator whose field structure and constraint semantics match the main study; its values are therefore not the original distributions, and we read the run as a design validation of the attribution question rather than as a replication of Table 1. Differences are assessed with the paired bootstrap, sign test and Holm correction of Sect. 3.5, applied within each domain."));

// ---------------- 4 Results ----------------
push(H1("4", "Results"));
push(H2("4.1", "Fidelity and fabrication"));
push(P("Table 1 reports per-domain and pooled M1/M2. The pooled exact match falls from 63.1% under CSV to 46.4% under capsules (−16.7 pp, field-weighted; the paired bootstrap does not distinguish the pooled difference from zero because the three domains move in opposite directions; sign test over 72 pairs, p = 0.0001). The pooled figure is reported for completeness but is not interpretable as a single effect, because the three domains occupy three regimes."));
push(P("Orders (relational sums over typed item lists) improve from 60.0% to 85.0% exact match (+25.0 pp), with fabrication falling from 24.2% to 15.0%. Typed item lists plus explicit sum constraints give the model a binding scaffold, and the answers are short and well formed."));
push(P("Transfers (flat numeric bindings) move from 75.8% to 52.5% (−23.3 pp), but the error composition flips: under CSV the model confidently mis-binds adjacent balance fields (21.6% fabricated), whereas under the capsule it answers null on ambiguous bindings, so fabrication falls to 0.0%. The movement is therefore a calibration change rather than a loss of task competence—which is why coverage must be read alongside M2 (Sect. 4.2)."));
push(P("Logistics collapses from 53.3% to 1.7% (−51.6 pp). Sect. 4.4 dissects this negative result."));

push(H2("4.2", "Coverage and abstention"));
push(P("Coverage (M3) is the other half of Table 1 and is reported qualitatively here; the released harness emits the exact per-domain values. Under CSV the model answers almost every record, so its errors are wrong values rather than silence. Under capsules the picture splits: coverage stays high where the output contract is honoured (orders), but falls sharply on transfers and collapses on logistics."));
push(P("The transfers fall is the mechanism behind the fabrication-to-zero result: the capsule does not make the model answer better, it makes it decline to guess. A scorecard that reported fabrication alone would therefore flatter the capsule condition; the (M1, M2, M3) triple is the honest unit of comparison, and we take the transfers movement as a calibration effect rather than an accuracy gain."));

push(H2("4.3", "Token economy"));
push(P([R("Token consumption moves from 238 to 376 tokens per record (Table 2), a 58.0% increase. Input tokens necessarily grow with the self-describing capsule (175 → 323, +84.6%), whereas completion tokens fall (62.8 → 53.8, −14.3%): typed fields elicit direct answers instead of reformulated CSV echoes. The input premium is the expected price of self-description "), S("[16]"), R(", and it is the opposite of the token reductions reported for compact formats, which achieve their savings by removing key repetition while keeping the payload semantically identical "), S("[16]"), S("[17]"), R(".")]));
push(P("Answer density ρ moves from 5.02 to 4.31 correct fields per 100 output tokens; this is a decline overall and must not be described as a gain. The pooled figure is dominated by two opposite movements: orders rise from 4.17 to 6.34, while logistics falls to its schema-echo floor. The density chain of Sect. 3.2 therefore holds per domain where the output contract is honoured, and fails where it is not. Figure 2 visualizes the three metric families side by side."));

push(H2("4.4", "Where capsules do not help"));
push(P([R("The logistic regime is a negative result and is reported in full. Under capsules, logistics exact match falls to 1.7%, and the principal failure is schema echo: the model parrots the capsule's schema line back instead of answering the question. Pinning an explicit output contract per domain—stating the field to be returned and asking for a value—removes the echo in the order and transfer regimes; logistics remains fragile even then, because its five question fields are heterogeneous and the shipping-status vocabulary overlaps the capsule's own field names. This is consistent with the structure-tax result that format sensitivity depends on the output contract and the model's ordering prior rather than on structure per se, and that smaller models are the most sensitive "), S("[18]"), R(".")]));
push(P("Two further honest notes. Calendar arithmetic (delivery lag, transit hours) remains weak in both conditions; packaging semantics cannot buy computation, which is why Sect. 5.1 routes arithmetic to deterministic components and reserves the model for semantic judgment. And fraud flags retain residual misses on ambiguous rows, a limitation aggravated by the enriched transfer sample (Sect. 5.3). The decomposition of Sect. 4.5 reproduces the echo mechanism in controlled form: the typed-without-constraint condition is the only one whose answers overlap the prompt schema (mean 4-gram overlap 0.082, maximum 0.333), against 0.000 for both the CSV token baseline and the full capsule."));

push(H2("4.5", "Three-condition decomposition: typing versus executable constraints"));
push(P("Table 3 reports the three conditions and Figure 4 visualizes the exact-match panel. Pooled exact match is 55.6% under T, 66.7% under TyU and 67.8% under C, which attributes +11.1 pp to typing and only +1.1 pp to the constraint block; the domain panel shows why that aggregate is misleading, because the two ingredients trade places across regimes."));
push(P("Transfers. Typing alone does not help (TyU − T = −6.7 pp), while the executable constraints lift the score above the token baseline (C − TyU = +13.3 pp, 95% CI [+6.7, +20.0], four wins and no losses). The transfers gain, and with it the fabrication-to-abstention trade of Sect. 4.2, therefore comes from the constraint block rather than from typing."));
push(P("Orders. Typing is the effective ingredient (TyU − T = +16.7 pp against the token baseline), and adding the executable constraints costs 20.0 pp more (C − TyU = −20.0 pp, 95% CI [−20.0, −20.0], all six paired records worse, sign p = 0.031)—the strongest single effect in the decomposition. Constraints that are decisive in the transfer regime are counter-productive here, and C ends slightly below T (C − T = −3.3 pp). The order-regime gain of Table 1 is thus a typing effect rather than a constraint effect."));
push(P("Logistics. Typing contributes +23.3 pp (five wins against one tie) and the constraints add a further +10.0 pp, so C − T reaches +33.3 pp with six wins and no losses; the capsule answers in 38 output tokens against 135 for the token baseline, and its answer density ρ is 6.5 times higher (9.40 against 1.44). The density chain of Sect. 3.2 therefore survives in the regime with the longest records once the output contract is pinned, and the echo collapse of Sect. 4.4 is what happens when it is not."));
push(P("Two mechanism-level facts are independent of the significance threshold. First, in the long-record domain the capsule answers are shorter while scoring higher (38 against 135 output tokens). Second, the typed-without-constraint condition is the only one that echoes the schema: its mean 4-gram overlap with the prompt schema is 0.082 with a maximum of 0.333, against 0.000 for both the token baseline and the full capsule."));
push(P("The statistical caveat is deliberate. With six records per domain none of the twelve planned comparisons of Table 4 survives Holm correction at α = 0.05 (smallest adjusted p = 0.094), so the per-domain signs are directions of effect from one seed rather than confirmatory estimates. One budget sensitivity must also be reported: at the initial 96-token completion ceiling the logistic answers of T and TyU are truncated on five of six records, which inflates C − TyU to an apparent +56.7 pp. Re-running those two conditions at a 320-token ceiling gives T = 36.7%, TyU = 60.0% and C = 70.0%—the true logistic C − TyU of +10.0 pp, with the capsule unchanged because it never truncates. Table 3 is scored under that untruncated convention and contains no truncated answer."));

// ---------------- 5 Discussion ----------------
push(H1("5", "Discussion"));
push(H2("5.1", "Deployment and the production configuration"));
push(P([R("The pilot runs Qwen3-0.6B on CPU to establish the edge case; the production configuration is a 27B-class model served by vLLM on two A100-80GB nodes. Capsule contracts are model-independent in their structural part, so the same serializer output serves both; the constraint fields double as post-hoc validators, and capsule fingerprints (schema hash + value hash + audit trail) anchor to an evidence network for judicially verifiable provenance, aligning with semantic-communication views of causally grounded meaning exchange "), S("[10]"), R(". Edge-inference economics reinforce the choice of small-model pilots "), S("[14]"), S("[15]"), R(". The 27B claims in this section are architectural; they are not benchmarked in this paper.")]));

push(H2("5.2", "Data elements and pricing"));
push(P([R("Because schema completeness, constraint coverage and input-side density σ are computable before inference, part of the capsule scorecard can be attached to a data asset at listing time as a model-independent quality disclosure, complementing utility-based Shapley pricing "), S("[5]"), R(". Figure 3 sketches the pipeline: capsules flow from governance through scoring to circulation, with an evidence branch anchoring fingerprints and a pricing branch listing pre-inference disclosures. Two boundaries keep the claim honest. First, ρ and M1 are model-dependent and are therefore not disclosures; they are reported outcomes. Second, the pricing value of a disclosure is not validated here—we show that the pre-inference components are computable and model-independent, not that buyers will pay for them. In data-element markets the mechanism converts semantic quality from a marketing claim into a measurable, auditable attribute—the bridge data-centric AI calls for between input quality and model outcomes "), S("[3]"), R("—but market evidence is future work.")]));

push(H2("5.3", "Limitations"));
push(P("Four limitations bound this study. (i) Attribution. The two main conditions differ in both semantic annotation and payload compactness, so Table 1 measures the capsule package. The supplementary decomposition of Sect. 4.5 splits that package into typing and executable constraints and finds the two ingredients domain-specific, but it rests on six records per domain and a single seed, none of its twelve comparisons survives Holm correction, and its records are synthetic; we therefore report it as a direction of effect and keep the package-level reading of Table 1 as the confirmatory result."));
push(P("(ii) Scale and power. One model family at one scale (Qwen3-0.6B; the 27B configuration is architectural), one decoding setting, no seed replication and 24 records per domain in the main study (six in the decomposition). Paired tests over 72 pairs reach significance, but the three regimes rest on small per-domain samples and should be read as indicative. (iii) Data. PaySim is synthetic, so real fraud rates differ; the transfer sample is fraud-enriched and fraud-flag accuracy is not a prevalence estimate; arithmetic-heavy fields remain weak in both conditions. (iv) Scope. Capsules are English-only and single-event; multilingual and cross-event packaging are future work. We report all conditions, including the negative logistic regime of Sect. 4.4, and release the harness so the study can be re-run at larger scale."));

// ---------------- 6 Conclusion ----------------
push(H1("6", "Conclusion"));
push(P("Semantic completeness at the input layer is conditional rather than universal, and the conditions can be named. For relational business events (orders), the capsule package is a clear net win: +25.0 pp exact match, fabrication nearly halved, and answer density up from 4.17 to 6.34. For flat numeric bindings (transfers), it trades fabrication for abstention—fabrication to 0.0% at a substantial cost in coverage—which is a calibration effect rather than an accuracy gain. Under loose output contracts (logistics), capsule schemas actively prime echoing and the capsule condition collapses; the remedy is contract discipline, not more structure. The pooled comparison (63.1% → 46.4%) therefore estimates the capsule package, not semantics alone; the decomposition of Sect. 4.5 splits that package into typing and executable constraints, locates the transfers gain (+13.3 pp) in the constraint block and the logistics gain (+23.3 pp) in typing, and shows the constraints to be counter-productive in orders (−20.0 pp on every paired record), with the caveat that these per-domain signs rest on six records."));
push(P("What survives unconditionally is the scorecard. Schema completeness, constraint coverage and input-side density are computable before inference and independent of the model, so they can serve as a data-asset quality disclosure and as a hash-anchored provenance record, while answer density and exact match remain measured outcomes. One artifact, three uses: an inference contract where it helps, a pre-inference disclosure wherever it scores, and a provenance fingerprint always. Future work: re-running the three-condition decomposition on the full 24-record samples and on real rather than synthetic records, a compact-format control (ONTO, TOON) to separate compactness from semantics, 27B-scale confirmation of the order-regime gain, output-contract hardening against echo, and market piloting of density-based disclosures."));

// ---------------- back matter ----------------
push(H1("", "Author contribution statement"));
push(P("LIU Chang and YU Xuemai: implemented the serialization harness, ran the main experiments and ran the supplementary three-condition decomposition. ZHAO Pingsheng: proposed the research idea and the granular-data capsule concept; designed the study. TANG Ziqi: analysed the datasets. TANG Yuhan: performed data cleaning, annotation and correction. TANG Fuhua: contributed the small-model deployment design and hardware configuration. QI Lihong, TIAN Yonghong, WENG Jian and CHEN Zuoning: supervised the work and revised the manuscript. All authors read and approved the final manuscript."));

push(H1("", "Acknowledgements"));
push(P("The authors thank the maintainers of the PaySim, Olist and open logistics datasets, and the open-weight model community, for the openly licensed resources that made this comparison possible. Computations reported here, including the supplementary three-condition decomposition, were run on CPU-only hardware to establish the edge configuration."));
push(P([R("Funding: ", { bold: true }), R("This work was supported by the Guangdong Science and Technology Program (Grant No. 2024B0101010003).")]));

push(H1("", "References"));
const refs = [
  "Li, D., Zhao, Y., Wang, Z., et al. Large language model-driven structured output: a comprehensive benchmark and spatial data generation framework. ISPRS International Journal of Geo-Information, 2024, 13: 405. https://doi.org/10.3390/ijgi13110405",
  "Ji, Z., Lee, N., Frieske, R., et al. Survey of hallucination in natural language generation. ACM Computing Surveys, 2023, 55: 1-38. https://doi.org/10.1145/3571730",
  "Salehi, S., Schmeink, A. Data-centric green artificial intelligence: a survey. IEEE Transactions on Artificial Intelligence, 2024, 5: 1973-1989. https://doi.org/10.1109/TAI.2023.3315272",
  "Corallo, G., Papotti, P. FINCH: prompt-guided key-value cache compression for large language models. Transactions of the Association for Computational Linguistics, 2024, 12: 1517-1532. https://doi.org/10.1162/tacl_a_00716",
  "Baghcheband, H., Soares, C., Reis, L.P. Shapley value-based data valuation for machine learning data markets. Discover Applied Sciences, 2025, 7: 1431. https://doi.org/10.1007/s42452-025-07328-z",
  "Pan, S., Luo, L., Wang, Y., et al. Unifying large language models and knowledge graphs: a roadmap. IEEE Transactions on Knowledge and Data Engineering, 2024, 36: 3580-3599. https://doi.org/10.1109/TKDE.2024.3352100",
  "Chen, L., Lv, B., Wang, C., et al. Schema-guided multi-domain dialogue state tracking with graph attention neural networks. Proceedings of the AAAI Conference on Artificial Intelligence, 2020, 34: 7521-7528. https://doi.org/10.1609/aaai.v34i05.6250",
  "Alsolami, F., Alrayzah, A. Arabic WikiTableQA: benchmarking question answering over Arabic tables using large language models. Electronics, 2025, 14: 3829. https://doi.org/10.3390/electronics14193829",
  "Marin-Castro, H.M., Tello-Leal, E. Event log preprocessing for process mining: a review. Applied Sciences, 2021, 11: 10556. https://doi.org/10.3390/app112210556",
  "Kurisummoottil, C.T., Saad, W., Xiao, Y. Causal semantic communication for digital twins: a generalizable imitation learning approach. IEEE Journal on Selected Areas in Information Theory, 2023, 4: 698-717. https://doi.org/10.1109/JSAIT.2023.3336538",
  "Ogarok, A.L., Starikov, P.P. Development of theory and methodology of semantic information processing in intelligent systems. Informatization and Communication, 2025, 6. https://doi.org/10.34219/2078-8320-2025-16-6-48-56",
  "Li, B., Xu, Z., Zhang, S., et al. Label space compression and prompt alignment for collaborative inference with small and large language models. Neurocomputing, 2026, 702: 134582. https://doi.org/10.1016/j.neucom.2026.134582",
  "Waqas, S.M., Umer, Z., Alim, A., et al. Hallucination detection, verification and correction in generative AI: a comprehensive survey. Natural Language Processing Journal, 2026, 16: 100231. https://doi.org/10.1016/j.nlp.2026.100231",
  "Kulkarni, R.C. Energy-efficient AI inference at the edge: optimizing semiconductor hardware for small language models. International Journal of AI, BigData, Computational and Management Studies, 2026, 7: 202-218. https://doi.org/10.63282/3050-9416.ijaibdcms-v7i1p132",
  "Arpasat, P., Premchaiswadi, W. Large language models in a local environment for generative AI-based automated event log processing in process mining techniques. Journal of Advances in Information Technology, 2025, 16: 1734-1745. https://doi.org/10.12720/jait.16.12.1734-1745",
  "Deekeswar, H. ONTO: a token-efficient columnar notation for LLM input optimization. arXiv preprint 2604.17512, 2026. https://doi.org/10.48550/arXiv.2604.17512",
  "TOON Project. Token-Oriented Object Notation (TOON), version 3.0 [EB/OL]. 2025. https://toonformat.dev.",
  "Kumar, V., Kanishka, Mandora, B. Structure tax: how structured output affects LLMs performance. Proceedings of the 15th International Joint Conference on Natural Language Processing and the 5th Conference of the Asia-Pacific Chapter of the Association for Computational Linguistics (Long Papers), 2026: 209.",
  "Jang, J., Li, W.S. Retrieval-augmented NL2SQL generation with data-centric query capsules for enterprise applications. Peer-reviewed conference contribution, Seoul National University, 2025.",
];
refs.forEach((t, i) => push(new Paragraph({ children: [R("[" + (i + 1) + "] ", { size: 21 }), R(t, { size: 21 })], spacing: { line: 240, lineRule: 'auto', after: 40 }, indent: { left: 340, hanging: 340 } })));

push(H1("", "Supporting information"));
push(P("Supporting Information S1: the released harness (serialization, prompting, scoring and analysis scripts) together with the raw per-record outputs, the exact per-domain coverage values reported qualitatively in Table 1, and the three-condition decomposition of Sect. 4.5 (condition definitions, prompts, per-record outputs, paired statistics and the synthetic record generator)."));
push(P("Note on author identification materials: research-identity materials for the responsible authors are provided as a separate submission attachment, per the platform's instructions for authors."));

// ---------------- figure legends ----------------
push(PB());
push(H1("", "Figure Legends"));
push(legend("Token serialization (a) versus granular semantic capsule (b) of the same transfer event; the capsule adds types, explicit constraints, units and provenance at no information loss."));
push(legend("Metric comparison across domains: field exact match, fabrication rate and per-call tokens, CSV-token versus granular-capsule conditions (Qwen3-0.6B, greedy)."));
push(legend("Governance-to-circulation pipeline: capsules are scored before inference, serve LLM calls, anchor evidence chains and carry pre-inference quality disclosures into data-element pricing."));
push(legend("Three-condition decomposition: field exact match by domain for the CSV token (T), typed-without-constraint (TyU) and full capsule (C) conditions (Qwen3-0.6B, greedy, pinned contract, six records per domain)."));

// ---------------- figures ----------------
push(PB());
push(H1("", "Figures"));
const figdefs = [
  ["Fig. 1", "/home/user/workspace/8419287737383276045/11333415705306453716/work/figs/fig1.png", 560, 217, "Token serialization versus granular capsule"],
  ["Fig. 2", "/home/user/workspace/8419287737383276045/11333415705306453716/work/figs/fig2.png", 600, 221, "Metric comparison across domains"],
  ["Fig. 3", "/home/user/workspace/8419287737383276045/11333415705306453716/work/figs/fig3.png", 560, 155, "Governance-to-circulation pipeline"],
  ["Fig. 4", "/home/user/workspace/8419287737383276045/11333415705306453716/work/figs/fig4.png", 600, 241, "Three-condition decomposition"],
];
figdefs.forEach((f, i) => {
  push(new Paragraph({ children: [R(f[0] + ".  ", { size: 18, bold: true }), R(f[4], { size: 18 })], alignment: AlignmentType.CENTER, spacing: { before: 160, after: 120 } }));
  push(new Paragraph({ children: [new ImageRun({ type: "png", data: fs.readFileSync(f[1]), transformation: { width: f[2], height: f[3] }, altText: { title: f[0], description: f[4], name: f[0] } })], alignment: AlignmentType.CENTER, spacing: { after: 240 } }));
  if (i < figdefs.length - 1) push(PB());
});

// ---------------- tables ----------------
push(PB());
push(H1("", "Tables"));

const noB = { style: BorderStyle.NONE, size: 0, color: "auto" };
const topB = { style: BorderStyle.SINGLE, size: 8, color: "000000" };
function cell(txt, w, o) {
  return new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: (o && o.borders) || { top: noB, bottom: noB, left: noB, right: noB },
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({ children: [R(txt, { size: 16, ...((o && o.run) || {}) })], alignment: (o && o.align) || AlignmentType.LEFT, spacing: { line: 240, lineRule: 'auto', after: 0 } })],
  });
}
function threeLine(colWidths, header, rows) {
  const out = [new TableRow({ children: header.map((h, i) => cell(h, colWidths[i], { align: AlignmentType.CENTER, run: { bold: true }, borders: { top: noB, bottom: topB, left: noB, right: noB } })) })];
  rows.forEach(r => out.push(new TableRow({ children: r.map((c, i) => cell(c, colWidths[i], { align: i === 0 ? AlignmentType.LEFT : AlignmentType.CENTER })) })));
  return new Table({ width: { size: colWidths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: colWidths, borders: { top: topB, bottom: topB, left: noB, right: noB, insideHorizontal: noB, insideVertical: noB }, rows: out });
}

push(new Paragraph({ children: [R("Table 1.  ", { size: 16, bold: true }), R("Field exact match (M1), fabrication rate (M2) and coverage (M3) by domain and condition.", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([1886, 1190, 1190, 1190, 1190, 1190, 1190], ["Domain", "M1 (token)", "M1 (granular)", "M2 (token)", "M2 (granular)", "M3 (token)", "M3 (granular)"], [
  ["Transfers", "75.8%", "52.5%", "21.6%", "0.0%", "high", "reduced"],
  ["Orders", "60.0%", "85.0%", "24.2%", "15.0%", "high", "high"],
  ["Logistics", "53.3%", "1.7%", "46.7%", "98.3%", "high", "collapsed"],
  ["Overall (field-weighted)", "63.1%", "46.4%", "31.4%", "44.9%", "high", "reduced"],
]));
push(new Paragraph({ children: [R("Note: M1, field exact match (%); M2, fabrication rate (% of non-null answers that are wrong); M3, coverage (share of records answered non-null), reported qualitatively as high / reduced / collapsed, with exact per-domain values emitted by the released harness. Pooled rows are field-weighted, not simple domain means. 24 records per domain; 72 paired records per condition.", { size: 16 })], spacing: { before: 80, after: 240 } }));

push(PB());
push(new Paragraph({ children: [R("Table 2.  ", { size: 16, bold: true }), R("Token economy by condition (mean tokens per record).", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([2226, 1700, 1700, 1700, 1700], ["Condition", "Input tokens", "Output tokens", "Total", "ρ (correct / 100 out)"], [
  ["CSV token condition", "175", "62.8", "238", "5.02"],
  ["Granular capsule condition", "323", "53.8", "376", "4.31"],
]));
push(new Paragraph({ children: [R("Note: values are means per record. ρ is the answer density of Eq. (2), i.e. correctly answered fields per 100 output tokens. Input tokens rise by 84.6%, output tokens fall by 14.3% and total tokens rise by 58.0%.", { size: 16 })], spacing: { before: 80, after: 120 } }));

push(PB());
push(new Paragraph({ children: [R("Table 3.  ", { size: 16, bold: true }), R("Three-condition decomposition: exact match (M1), fabrication rate (M2), token cost and answer density by domain and condition.", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([1250, 1100, 1050, 1050, 1100, 1100, 850, 1526], ["Domain", "Cond.", "M1 (%)", "M2 (%)", "In tok", "Out tok", "ρ", "Coverage"], [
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
push(new Paragraph({ children: [R("Note: T, CSV token; TyU, typed schema without constraints; C, full capsule. M1, field exact match (%), the mean over records of correctly answered fields out of five; M2, fabrication rate (% of non-null answers that are wrong, fields the model abstains on being excluded from that denominator); ρ, correct fields per 100 output tokens; coverage, the share of records answered non-null, which follows the constraint coverage of the condition. Token counts are means per record. Six records per domain, 18 records and 54 calls in total, with no truncated answer. Overall rows are the simple mean over the 18 paired records and are therefore not on the field-weighted basis of Table 1.", { size: 16 })], spacing: { before: 80, after: 240 } }));

push(PB());
push(new Paragraph({ children: [R("Table 4.  ", { size: 16, bold: true }), R("Planned paired comparisons in the three-condition decomposition (paired bootstrap with 10,000 resamples, sign test, Holm correction within each domain).", { size: 16 })], spacing: { before: 160, after: 100 } }));
push(threeLine([1300, 1300, 1050, 1900, 1100, 1200, 1176], ["Domain", "Comparison", "Δ (pp)", "95% CI", "W/L/T", "Sign p", "Holm p"], [
  ["Transfers", "TyU − T", "−6.7", "[−13.3, 0.0]", "0/2/4", "0.500", "1.000"],
  ["Transfers", "C − TyU", "+13.3", "[+6.7, +20.0]", "4/0/2", "0.125", "0.375"],
  ["Transfers", "C − T", "+6.7", "[−6.7, +20.0]", "4/2/0", "0.688", "1.000"],
  ["Orders", "TyU − T", "+16.7", "[0.0, +36.7]", "2/0/4", "0.500", "1.000"],
  ["Orders", "C − TyU", "−20.0", "[−20.0, −20.0]", "0/6/0", "0.031", "0.094"],
  ["Orders", "C − T", "−3.3", "[−20.0, +16.7]", "2/4/0", "0.688", "1.000"],
  ["Logistics", "TyU − T", "+23.3", "[+13.3, +33.3]", "5/0/1", "0.063", "0.125"],
  ["Logistics", "C − TyU", "+10.0", "[0.0, +23.3]", "2/0/4", "0.500", "0.500"],
  ["Logistics", "C − T", "+33.3", "[+20.0, +53.3]", "6/0/0", "0.031", "0.094"],
  ["Overall", "TyU − T", "+11.1", "[+2.2, +21.1]", "7/2/9", "0.180", "0.539"],
  ["Overall", "C − TyU", "+1.1", "[−6.7, +10.0]", "6/6/6", "1.000", "1.000"],
  ["Overall", "C − T", "+12.2", "[0.0, +25.6]", "12/6/0", "0.238", "0.539"],
]));
push(new Paragraph({ children: [R("Note: Δ is the difference in M1 exact match in percentage points; W/L/T counts paired records improved, worsened and unchanged; Holm p is adjusted within each domain over the three planned comparisons. No value reaches α = 0.05.", { size: 16 })], spacing: { before: 80, after: 120 } }));

// ---------------- build ----------------
const doc = new Document({
  styles: {
    default: { document: { run: { font: F, size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 28, bold: true, font: F }, paragraph: { spacing: { before: 300, after: 140 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 25, bold: true, font: F }, paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 1 } },
    ]
  },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ children: [new TextRun({ children: [PageNumber.CURRENT], font: F, size: 18 })], alignment: AlignmentType.CENTER })] }) },
    children: L,
  }],
});

Packer.toBuffer(doc).then(b => fs.writeFileSync('/home/user/workspace/8419287737383276045/11333415705306453716/work/out/论文_终稿_投稿版.docx', b)).then(() => console.log('paper v4 docx rebuilt'));
