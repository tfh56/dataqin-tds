# -*- coding: utf-8 -*-
"""Score the three-condition run, test the three paired differences and
emit the paper-ready text.

    python3 analyze.py --raw results/raw_outputs.jsonl --outdir results

Outputs
-------
``summary.csv``    condition x domain x metric
``per_record.csv`` record-level scores (paired test input)
``stats.csv``      TyU-T, C-TyU, C-T deltas, bootstrap CI, Holm-corrected sign test
``paper_insert_EN.md``  English text + tables ready to paste into the paper
``实验说明_CN.md``      中文说明
"""

import argparse
import csv
import json
import os
import re
import sys

import numpy as np
from scipy import stats as sps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data_gen  # noqa: E402

FIELDS = data_gen.FIELDS
CONDS = ("T", "TyU", "C")
COND_LABEL = {"T": "CSV-token", "TyU": "typed-no-constraint", "C": "granular-capsule"}
DOMAINS = ("transfers", "orders", "logistics")


# ---------------------------------------------------------------- parsing

JSON_RE = re.compile(r"\{.*\}", re.S)


def parse_out(text):
    """Pull one JSON object out of the model output; return (dict|None, flag)."""
    if text is None:
        return None, "empty"
    s = text.strip()
    s = re.sub(r"^```(?:json)?", "", s).strip()
    s = re.sub(r"```$", "", s).strip()
    m = JSON_RE.search(s)
    if not m:
        return None, "no_json"
    frag = m.group(0)
    try:
        return json.loads(frag), "json"
    except Exception:
        try:
            return json.loads(frag.replace("'", '"')), "json_repaired"
        except Exception:
            return None, "parse_fail"


NULLISH = {"null", "none", "", "n/a", "na", "unknown", "nan", "-"}


def _is_null(v):
    if v is None:
        return True
    if isinstance(v, str) and v.strip().lower() in NULLISH:
        return True
    return False


NUM_RE = re.compile(r"-?\d+(?:\.\d+)?")


def as_num(v):
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, str):
        m = NUM_RE.search(v.replace(",", ""))
        if m:
            return float(m.group(0))
    return None


def as_bool(v):
    if isinstance(v, bool):
        return 1 if v else 0
    if isinstance(v, (int, float)):
        return 1 if float(v) != 0 else 0
    if isinstance(v, str):
        t = v.strip().lower()
        if t in ("true", "yes", "1", "y"):
            return 1
        if t in ("false", "no", "0", "n"):
            return 0
    return None


def field_correct(truth, got):
    """Return (correct, is_answered). ``is_answered`` drives the M2 denominator."""
    if _is_null(got):
        # abstention: correct only when the truth is genuinely undeterminable
        return (truth is None), False
    if truth is None:
        return False, True
    if isinstance(truth, bool) or truth in (0, 1) and isinstance(truth, int):
        want = 1 if truth else 0
        g = as_bool(got)
        return (g == want if g is not None else False), True
    if isinstance(truth, (int, float)):
        g = as_num(got)
        if g is None:
            return False, True
        return abs(g - float(truth)) <= 0.005, True
    g = str(got).strip()
    return g.lower() == str(truth).strip().lower(), True


# ---------------------------------------------------------------- echo probe

def ngrams(s, n=4):
    w = re.findall(r"[A-Za-z0-9_@.:|\-]+", s.lower())
    if not w:
        return set()
    return set(tuple(w[i:i + n]) for i in range(max(0, len(w) - n + 1))) or {tuple(w)}


PLACEHOLDERS = ("decimal", "enum", "timestamp", "boolean", "string", "code@timestamp",
                "null", "distinct", "code")


def echo_stats(prompt, out, keys):
    """Structural-echo diagnostics: how much of the answer is the schema."""
    p_schema = set()
    for line in prompt.splitlines():
        if re.match(r"\s*[a-zA-Z_]+: ", line):
            p_schema |= ngrams(line, 4)
    o = ngrams(out, 4)
    overlap = 0.0
    if o:
        overlap = len(o & p_schema) / float(len(o))
    name_echo = 0.0
    if keys:
        name_echo = sum(1 for k in keys if k.lower() in out.lower()) / float(len(keys))
    val_is_key = 0.0
    if keys:
        val_is_key = sum(1 for k in keys if re.search(r'"%s"\s*:\s*"%s"' % (k, k), out, re.I)) / float(len(keys))
    placeholder = sum(1 for p in PLACEHOLDERS if p in out.lower())
    return overlap, name_echo, val_is_key, placeholder


# ---------------------------------------------------------------- scoring

def score(raw_path, n_per_domain=24, seed=data_gen.SEED):
    recs = {}
    with open(raw_path, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                d = json.loads(line)
                recs[(d["id"], d["condition"])] = d
    truth_src = {r["id"]: r for r in data_gen.build_records(n_per_domain, seed)}
    per = []
    for (rid, cond), d in recs.items():
        rec = truth_src.get(rid)
        if rec is None:
            continue
        keys = list(FIELDS[rec["domain"]])
        parsed, flag = parse_out(d["output"])
        n_ok = n_ans = 0
        m2_num = m2_den = 0
        for k in keys:
            got = None if parsed is None else parsed.get(k, None)
            ok, answered = field_correct(rec["truth"][k], got)
            n_ok += int(ok)
            n_ans += int(answered)
            m2_den += 1
            if answered and not ok:
                m2_num += 1
        out_tok = d.get("output_tokens", 0)
        per.append({
            "id": rid, "domain": rec["domain"], "condition": cond,
            "contract": d.get("contract", "pinned"),
            "m1": n_ok / float(len(keys)),
            "correct_fields": n_ok, "answered_fields": n_ans,
            "wrong_nonnull_fields": m2_num,
            "prompt_tokens": d.get("prompt_tokens", 0),
            "output_tokens": out_tok,
            "total_tokens": d.get("prompt_tokens", 0) + out_tok,
            "rho": (n_ok / (out_tok / 100.0)) if out_tok else 0.0,
            "coverage": d.get("coverage", 0.0),
            "parse_flag": flag,
            "truncated": bool(d.get("truncated", False)),
            "simulated": bool(d.get("simulated", False)),
            "echo_schema_overlap": 0.0, "echo_key_rate": 0.0,
            "echo_val_is_key": 0.0,
        })
    return per


def enrich_echo(per, raw_path, n_per_domain=24, seed=data_gen.SEED):
    with open(raw_path, "r", encoding="utf-8") as fh:
        raw = {}
        for line in fh:
            if line.strip():
                d = json.loads(line)
                raw[(d["id"], d["condition"])] = d
    truth_src = {r["id"]: r for r in data_gen.build_records(n_per_domain, seed)}
    for p in per:
        d = raw[(p["id"], p["condition"])]
        rec = truth_src[p["id"]]
        # rebuild the prompt to probe the echo
        import conditions
        user, _msgs, _cov = conditions.prompt_text(rec, p["condition"], p["contract"])
        ov, kr, vk, _ph = echo_stats(user, d["output"], list(FIELDS[rec["domain"]]))
        p["echo_schema_overlap"] = ov
        p["echo_key_rate"] = kr
        p["echo_val_is_key"] = vk
    return per


# ---------------------------------------------------------------- aggregates

def aggregate(per, keys):
    out = []
    for cond in CONDS:
        for dom in list(DOMAINS) + ["overall"]:
            sub = [p for p in per if p["condition"] == cond and (dom == "overall" or p["domain"] == dom)]
            if not sub:
                continue
            row = {"condition": cond, "condition_label": COND_LABEL[cond], "domain": dom, "n": len(sub)}
            for k in keys:
                row[k] = float(np.mean([p[k] for p in sub]))
            out.append(row)
    return out


def paired_stats(per, lo_metric="m1"):
    """Paired bootstrap (10 000) + sign test + Holm over the three planned
    comparisons, per domain and overall."""
    rng = np.random.default_rng(20261219)
    comps = (("TyU", "T"), ("C", "TyU"), ("C", "T"))
    lab = {"TyU-T": "typed vs token", "C-TyU": "constraint delta",
           "C-T": "capsule vs token"}
    rows = []
    per_by = {(p["condition"], p["id"]): p for p in per}
    for dom in list(DOMAINS) + ["overall"]:
        ids = sorted(set(p["id"] for p in per
                         if (dom == "overall" or p["domain"] == dom)))
        ids = [i for i in ids if all((c, i) in per_by for c in CONDS)]
        if not ids:
            continue
        n = len(ids)
        for a, b in comps:
            da = np.array([per_by[(a, i)]["m1"] for i in ids])
            db = np.array([per_by[(b, i)]["m1"] for i in ids])
            diff = da - db
            obs = float(np.mean(diff))
            boots = np.empty(10000)
            for i in range(10000):
                idx = rng.integers(0, n, n)
                boots[i] = np.mean(diff[idx])
            lo, hi = np.percentile(boots, [2.5, 97.5])
            win = int(np.sum(diff > 0))
            tie = int(np.sum(diff == 0))
            loss = n - win - tie
            bt = sps.binomtest(win, win + loss, 0.5) if (win + loss) > 0 else None
            p_sign = float(bt.pvalue) if bt is not None else 1.0
            rows.append({
                "domain": dom, "comparison": "%s-%s" % (a, b),
                "label": lab["%s-%s" % (a, b)],
                "delta_pp": obs * 100, "ci_low_pp": lo * 100, "ci_high_pp": hi * 100,
                "n_pairs": n, "wins": win, "losses": loss, "ties": tie,
                "sign_p": p_sign,
            })
    # Holm within each domain over the three planned comparisons
    for dom in set(r["domain"] for r in rows):
        sub = [r for r in rows if r["domain"] == dom]
        for r in sorted(sub, key=lambda x: x["sign_p"]):
            r["holm_rank"] = None
        order = sorted(sub, key=lambda x: x["sign_p"])
        m = len(order)
        prev = 0.0
        for i, r in enumerate(order):
            adj = min(1.0, r["sign_p"] * (m - i))
            adj = max(adj, prev)
            r["holm_adj_p"] = adj
            r["holm_rank"] = i + 1
            prev = adj
        for r in sub:
            r["significant_holm"] = bool(r["holm_adj_p"] < 0.05)
    return rows


# ---------------------------------------------------------------- text

def fmt_pct(x):
    return "%.1f%%" % (100 * x)


def paper_text(agg, st, cond_label=COND_LABEL):
    L = []
    A = {(r["condition"], r["domain"]): r for r in agg}
    L.append("### Three-condition decomposition: typed schema vs executable constraints\n")
    L.append("Table R1 reports the three conditions. Only the constraint block separates "
             "TyU from C; the record, the question and the pinned output contract are identical, "
             "so the C-TyU delta isolates the contribution of executable constraints while "
             "TyU-T isolates typing alone.\n")
    L.append("**Table R1** Three-condition scorecard (Qwen3-0.6B, greedy, pinned contract)\n")
    L.append("| Domain | Condition | M1 exact match | M2 non-null wrong | input tok | output tok | rho | constraint coverage |")
    L.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for dom in list(DOMAINS) + ["overall"]:
        for cond in CONDS:
            r = A.get((cond, dom))
            if not r:
                continue
            L.append("| %s | %s | %s | %s | %.0f | %.0f | %.2f | %s |" % (
                dom, cond_label[cond], fmt_pct(r["m1"]),
                fmt_pct(r["wrong_nonnull_fields"] / 5.0),
                r["prompt_tokens"], r["output_tokens"], r["rho"],
                fmt_pct(r["coverage"])))
    L.append("")
    L.append("**Table R2** Planned paired comparisons (paired bootstrap 10 000 resamples, "
             "sign test, Holm-corrected within domain)\n")
    L.append("| Domain | Comparison | delta (pp) | 95% CI | wins/losses/ties | sign p | Holm p |")
    L.append("| --- | --- | --- | --- | --- | --- | --- |")
    for r in st:
        L.append("| %s | %s | %+.1f | [%+.1f, %+.1f] | %d/%d/%d | %.4g | %.4g |" % (
            r["domain"], r["comparison"], r["delta_pp"],
            r["ci_low_pp"], r["ci_high_pp"], r["wins"], r["losses"], r["ties"],
            r["sign_p"], r["holm_adj_p"]))
    L.append("")
    # verdict
    verdict = []
    for dom in list(DOMAINS) + ["overall"]:
        c_tyu = next((r for r in st if r["domain"] == dom and r["comparison"] == "C-TyU"), None)
        tyu_t = next((r for r in st if r["domain"] == dom and r["comparison"] == "TyU-T"), None)
        if not c_tyu or not tyu_t:
            continue
        if c_tyu["significant_holm"] and c_tyu["delta_pp"] > 0:
            v = "constraints carry an independent, significant gain"
        elif tyu_t["significant_holm"] and tyu_t["delta_pp"] > 0 and not c_tyu["significant_holm"]:
            v = "gain comes from typing alone; constraints are decorative"
        elif not tyu_t["significant_holm"] and not c_tyu["significant_holm"]:
            v = "neither typing nor constraints separate from the token baseline"
        else:
            v = "mixed: typing and constraints move in opposing directions"
        verdict.append("- **%s**: %s (C-TyU %+.1f pp, TyU-T %+.1f pp)."
                       % (dom, v, c_tyu["delta_pp"], tyu_t["delta_pp"]))
    L.append("Reading of the three planned comparisons:\n")
    L.extend(verdict)
    L.append("")
    return "\n".join(L)


def cn_text(agg, st, per, simulated=False):
    L = []
    A = {(r["condition"], r["domain"]): r for r in agg}
    L.append("### 三条件分解结果\n")
    if simulated:
        L.append("> 注意：本次运行为 **dry-run 模拟输出**，仅用于验证管道，"
                 "所有数值不是 Qwen3-0.6B 的真实推理结果。\n")
    L.append("| 域 | 条件 | 字段精确匹配 M1 | 非空错答率 M2 | 输入 token | 输出 token | 密度 rho | 约束覆盖率 |")
    L.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for dom in list(DOMAINS) + ["overall"]:
        for cond in CONDS:
            r = A.get((cond, dom))
            if not r:
                continue
            L.append("| %s | %s | %s | %.1f%% | %.0f | %.0f | %.2f | %.0f%% |" % (
                dom, COND_LABEL[cond], fmt_pct(r["m1"]),
                100 * r["wrong_nonnull_fields"] / 5.0,
                r["prompt_tokens"], r["output_tokens"], r["rho"], 100 * r["coverage"]))
    L.append("")
    L.append("| 域 | 比较 | delta (pp) | 95% 置信区间 | 胜/负/平 | 符号检验 p | Holm 校正 p | 校正后显著 |")
    L.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for r in st:
        L.append("| %s | %s | %+.1f | [%+.1f, %+.1f] | %d/%d/%d | %.4g | %.4g | %s |" % (
            r["domain"], r["comparison"], r["delta_pp"], r["ci_low_pp"], r["ci_high_pp"],
            r["wins"], r["losses"], r["ties"], r["sign_p"], r["holm_adj_p"],
            "是" if r["significant_holm"] else "否"))
    L.append("")
    L.append("结构回声诊断（输出中复述 schema 的比例，取三条件均值）：")
    for cond in CONDS:
        sub = [p for p in per if p["condition"] == cond]
        if not sub:
            continue
        L.append("- %s：schema 4-gram 重合 %.3f，字段名复现率 %.3f，值等于字段名 %.3f，解析失败率 %.3f"
                 % (COND_LABEL[cond],
                    float(np.mean([p["echo_schema_overlap"] for p in sub])),
                    float(np.mean([p["echo_key_rate"] for p in sub])),
                    float(np.mean([p["echo_val_is_key"] for p in sub])),
                    float(np.mean([p["parse_flag"] in ("no_json", "parse_fail") for p in sub]))))
    L.append("")
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", default="results/raw_outputs.jsonl")
    ap.add_argument("--outdir", default="results")
    ap.add_argument("--records-per-domain", type=int, default=24)
    ap.add_argument("--seed", type=int, default=data_gen.SEED)
    a = ap.parse_args()
    if not os.path.isdir(a.outdir):
        os.makedirs(a.outdir)
    per = score(a.raw, a.records_per_domain, a.seed)
    per = enrich_echo(per, a.raw, a.records_per_domain, a.seed)
    simulated = any(p["simulated"] for p in per)
    keys = ["m1", "wrong_nonnull_fields", "prompt_tokens", "output_tokens", "total_tokens",
            "rho", "coverage", "echo_schema_overlap", "echo_key_rate", "echo_val_is_key",
            "correct_fields", "answered_fields", "truncated", "simulated"]
    agg = aggregate(per, keys)
    st = paired_stats(per)

    with open(os.path.join(a.outdir, "per_record.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(per[0].keys()))
        w.writeheader()
        w.writerows(per)
    with open(os.path.join(a.outdir, "summary.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(agg[0].keys()))
        w.writeheader()
        w.writerows(agg)
    with open(os.path.join(a.outdir, "stats.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(st[0].keys()))
        w.writeheader()
        w.writerows(st)

    with open(os.path.join(a.outdir, "paper_insert_EN.md"), "w", encoding="utf-8") as fh:
        fh.write(paper_text(agg, st))
    with open(os.path.join(a.outdir, "实验结果说明_CN.md"), "w", encoding="utf-8") as fh:
        fh.write(cn_text(agg, st, per, simulated))
    print("wrote summary.csv per_record.csv stats.csv paper_insert_EN.md 实验结果说明_CN.md")
    if simulated:
        print("WARNING: raw outputs are simulated (dry run)")
    return agg, st, per


if __name__ == "__main__":
    main()
