# -*- coding: utf-8 -*-
"""Run the three-condition capsule experiment.

    python3 run_experiment.py --records-per-domain 24 --batch-size 4 \
        --max-new-tokens 64 --out results/raw_outputs.jsonl

216 calls = 72 records x 3 conditions (T / TyU / C), one call per record,
greedy decoding, non-thinking mode, answer capped at 64 new tokens -- the
same harness settings as the main study. ``--dry-run`` fabricates outputs
for pipeline validation only; every record is flagged ``simulated``.
"""

import argparse
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import conditions  # noqa: E402
import data_gen  # noqa: E402

CONDS = ("T", "TyU", "C")


def build_tasks(records, contract):
    tasks = []
    for cond in CONDS:
        for rec in records:
            user, msgs, cov = conditions.prompt_text(rec, cond, contract)
            tasks.append({"rec": rec, "cond": cond, "msgs": msgs, "coverage": cov})
    return tasks


def dry_run_output(rec, cond):
    """Deterministic stand-in answers (pipeline test only, not model output)."""
    import hashlib
    tr = rec["truth"]
    ok = hashlib.md5(("%s|%s" % (rec["id"], cond)).encode()).hexdigest()
    seed = int(ok[:8], 16)
    fields = data_gen.FIELDS[rec["domain"]]
    out = {}
    for i, f in enumerate(fields):
        v = tr[f]
        if seed >> (i * 3) & 1:
            out[f] = v
        else:
            if cond == "T":
                out[f] = (v + 1) if isinstance(v, (int, float)) and v is not None else v
            elif cond == "TyU":
                out[f] = None
            else:
                out[f] = v
    return json.dumps(out, ensure_ascii=False)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model-dir", default="models/Qwen3-0.6B")
    ap.add_argument("--records-per-domain", type=int, default=24)
    ap.add_argument("--seed", type=int, default=data_gen.SEED)
    ap.add_argument("--batch-size", type=int, default=4)
    ap.add_argument("--max-new-tokens", type=int, default=64)
    ap.add_argument("--contract", choices=("pinned", "bare"), default="pinned")
    ap.add_argument("--limit-per-domain", type=int, default=0)
    ap.add_argument("--conditions", default="T,TyU,C")
    ap.add_argument("--domains", default=",".join(data_gen.DOMAINS))
    ap.add_argument("--threads", type=int, default=4)
    ap.add_argument("--dtype", choices=("bf16", "fp32"), default="bf16")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--out", default="results/raw_outputs.jsonl")
    a = ap.parse_args()

    global CONDS
    CONDS = tuple(c for c in a.conditions.split(",") if c)

    n = a.limit_per_domain or a.records_per_domain
    records = data_gen.build_records(n, a.seed)
    doms = tuple(d for d in a.domains.split(",") if d)
    records = [r for r in records if r["domain"] in doms]
    tasks = build_tasks(records, a.contract)
    print("records=%d tasks=%d conditions=%s contract=%s"
          % (len(records), len(tasks), ",".join(CONDS), a.contract), flush=True)

    outdir = os.path.dirname(os.path.abspath(a.out))
    if outdir and not os.path.isdir(outdir):
        os.makedirs(outdir)

    # resumable: skip (record, condition) pairs already present in the output
    done_keys = set()
    if not a.dry_run and os.path.exists(a.out):
        with open(a.out, "r", encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line:
                    continue
                try:
                    d = json.loads(line)
                    done_keys.add((d.get("id"), d.get("condition")))
                except Exception:
                    pass
    if done_keys:
        tasks = [t for t in tasks if (t["rec"]["id"], t["cond"]) not in done_keys]
        print("resume: %d calls already done, %d remaining" % (len(done_keys), len(tasks)),
              flush=True)

    if a.dry_run:
        with open(a.out, "w", encoding="utf-8") as fh:
            for t in tasks:
                out = dry_run_output(t["rec"], t["cond"])
                fh.write(json.dumps({
                    "id": t["rec"]["id"], "domain": t["rec"]["domain"],
                    "condition": t["cond"], "contract": a.contract,
                    "coverage": t["coverage"], "simulated": True,
                    "prompt_tokens": len(t["msgs"][1]["content"].split()),
                    "output_tokens": max(1, len(out) // 3), "output": out,
                }, ensure_ascii=False) + "\n")
        print("DRY RUN written %s" % a.out, flush=True)
        return

    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer

    torch.set_num_threads(a.threads)
    mdir = a.model_dir
    print("loading tokenizer/model from %s" % mdir, flush=True)
    tok = AutoTokenizer.from_pretrained(mdir, trust_remote_code=True)
    tok.padding_side = "left"
    if tok.pad_token_id is None:
        tok.pad_token_id = tok.eos_token_id
    dt = {"bf16": torch.bfloat16, "fp32": torch.float32}[a.dtype]
    model = AutoModelForCausalLM.from_pretrained(
        mdir, dtype=dt, attn_implementation="sdpa", trust_remote_code=True)
    model.eval()
    print("model loaded dtype=%s" % a.dtype, flush=True)

    texts = []
    for t in tasks:
        try:
            s = tok.apply_chat_template(t["msgs"], tokenize=False,
                                        add_generation_prompt=True,
                                        enable_thinking=False)
        except TypeError:
            s = tok.apply_chat_template(t["msgs"], tokenize=False,
                                        add_generation_prompt=True)
        texts.append(s)

    fh = open(a.out, "w", encoding="utf-8")
    t0 = time.time()
    done = 0
    for cond in CONDS:
        idxs = [i for i, t in enumerate(tasks) if t["cond"] == cond]
        lens = [len(tok(texts[i])["input_ids"]) for i in idxs]
        order = [idxs[j] for j in sorted(range(len(idxs)), key=lambda j: lens[j])]
        for b0 in range(0, len(order), a.batch_size):
            batch = order[b0:b0 + a.batch_size]
            enc = tok([texts[i] for i in batch], return_tensors="pt",
                      padding=True, add_special_tokens=False)
            n_in = enc["attention_mask"].sum(dim=1).tolist()
            with torch.no_grad():
                gen = model.generate(
                    input_ids=enc["input_ids"],
                    attention_mask=enc["attention_mask"],
                    max_new_tokens=a.max_new_tokens, do_sample=False,
                    num_beams=1, temperature=None, top_p=None, top_k=None,
                    pad_token_id=tok.pad_token_id,
                    eos_token_id=tok.eos_token_id)
            new = gen[:, enc["input_ids"].shape[1]:]
            for k, i in enumerate(batch):
                toks = new[k]
                n_out = 0
                ids = []
                for x in toks.tolist():
                    if x == tok.pad_token_id or x == tok.eos_token_id:
                        break
                    ids.append(x)
                    n_out += 1
                txt = tok.decode(ids, skip_special_tokens=True)
                t = tasks[i]
                fh.write(json.dumps({
                    "id": t["rec"]["id"], "domain": t["rec"]["domain"],
                    "condition": cond, "contract": a.contract,
                    "coverage": t["coverage"],
                    "prompt_tokens": int(n_in[k]),
                    "output_tokens": int(n_out),
                    "truncated": bool(n_out >= a.max_new_tokens),
                    "output": txt,
                }, ensure_ascii=False) + "\n")
                done += 1
            fh.flush()
            el = time.time() - t0
            print("cond=%s done=%d/%d elapsed=%.1fs rate=%.2f calls/s"
                  % (cond, done, len(tasks), el, done / max(el, 1e-6)), flush=True)
    fh.close()
    total = ntr = 0
    with open(a.out, "r", encoding="utf-8") as fh2:
        for line in fh2:
            if not line.strip():
                continue
            total += 1
            if json.loads(line).get("truncated"):
                ntr += 1
    print("finished %d calls in %.1fs | file total=%d truncated=%d"
          % (done, time.time() - t0, total, ntr), flush=True)


if __name__ == "__main__":
    main()
