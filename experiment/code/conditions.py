# -*- coding: utf-8 -*-
"""The three input conditions and the pinned output contract.

=====================  =============================================
condition              packaging
=====================  =============================================
``T``    (token)       CSV header + row, no types, no units, no constraints
``TyU``  (typed)       typed schema with units and provenance, no constraints
``C``    (capsule)     typed schema + executable constraints + provenance
=====================  =============================================

Only the constraint block differs between ``TyU`` and ``C``; the record
values, the question and the output contract are byte-identical, so the
difference between them is attributable to the constraint set alone.

The output contract is pinned in every condition (fixed key order, JSON
only, ``null`` for undeterminable fields). The plan requires this: without
a pinned contract the logistics domain degenerates into schema echo and no
conclusion can be drawn. The runner can also be switched to a bare
contract (``--contract bare``) to reproduce the echo failure.
"""

from data_gen import FIELDS

CSV_HEADER = {
    "transfers": ["type", "amount", "oldbalanceOrg", "newbalanceOrig",
                  "oldbalanceDest", "newbalanceDest", "isFraud"],
    "orders": ["orderStatus", "itemPrices", "priceTotal", "freightValue",
               "purchaseTs", "deliveredTs"],
    "logistics": ["currentStatus", "eventLog", "originCity", "destCity",
                  "dispatchTs", "arrivalTs"],
}

TY = {
    "transfers": [
        ("type", "enum(PAYMENT|TRANSFER|CASH_OUT|DEBIT|CASH_IN)"),
        ("amount", "decimal[CNY]"),
        ("oldbalanceOrg", "decimal[CNY]"),
        ("newbalanceOrig", "decimal[CNY]"),
        ("oldbalanceDest", "decimal[CNY]"),
        ("newbalanceDest", "decimal[CNY]"),
        ("isFraud", "boolean"),
    ],
    "orders": [
        ("orderStatus", "enum(delivered|shipped|processing|canceled|invoiced)"),
        ("itemPrices", "decimal[BRL][]"),
        ("priceTotal", "decimal[BRL]"),
        ("freightValue", "decimal[BRL]"),
        ("purchaseTs", "timestamp"),
        ("deliveredTs", "timestamp|null"),
    ],
    "logistics": [
        ("currentStatus", "enum(created|in_transit|arrived_hub|out_for_delivery|delivered)"),
        ("eventLog", "code@timestamp[]"),
        ("originCity", "string"),
        ("destCity", "string"),
        ("dispatchTs", "timestamp"),
        ("arrivalTs", "timestamp|null"),
    ],
}

CONDITION_NAMES = {
    "T": "token",
    "TyU": "typed_without_constraints",
    "C": "granular",
}

SYSTEM = ("You are a precise data-entry assistant. Answer only from the record. "
          "If a field cannot be determined, output null for that field. "
          "Never restate the schema or the field names as values.")

CONTRACT_PINNED = {
    "en": ("Return exactly ONE JSON object on a SINGLE line: no prose, no code fence, "
           "no newline and no indentation anywhere in the answer. Keys in this order, "
           "no other keys:\n  {keys}\n"
           "Rules: numbers as bare JSON numbers (never quoted, no units), booleans as "
           "true/false, strings quoted and verbatim from the record, unknown values as "
           "null. The whole answer must fit on one line and stop after the closing brace."),
}

CONTRACT_BARE = {
    "en": "List the five fields and their values, one per line."
}


def _fmt(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, float):
        return ("%.2f" % v)
    if isinstance(v, list):
        return "[" + ", ".join(("%.2f" % x if isinstance(x, float) else str(x)) for x in v) + "]"
    return str(v)


def _keys(rec):
    return list(FIELDS[rec["domain"]])


def _contract(rec, contract):
    if contract == "bare":
        return CONTRACT_BARE["en"]
    return CONTRACT_PINNED["en"].format(keys=", ".join('"%s"' % k for k in _keys(rec)))


def build_prompt(rec, condition, contract="pinned"):
    dom = rec["domain"]
    raw = rec["raw"]
    body = []
    if condition == "T":
        head = CSV_HEADER[dom]
        body.append("RECORD (CSV):")
        body.append(",".join(head))
        body.append(",".join(_fmt(raw.get(h)) for h in head))
        packaging = "csv"
    else:
        body.append("RECORD (%s):" % ("granular capsule" if condition == "C" else "typed schema"))
        for name, typ in TY[dom]:
            body.append("  %s: %s = %s" % (name, typ, _fmt(raw.get(name))))
        if condition == "TyU":
            body.append("  constraints: none declared")
        else:
            body.append("  constraints (executable):")
            for _f, eq in rec["constraints"]:
                body.append("    %s" % eq)
        pr = rec["provenance"]
        body.append("  provenance: source=%s ingested=%s row_hash=%s"
                     % (pr["source"], pr["ingested"], pr["row_hash"]))
        packaging = "typed" if condition == "TyU" else "capsule"
    body.append("")
    body.append("TASK: extract the five question fields for this record.")
    body.append(_contract(rec, contract))
    user = "\n".join(body)
    return [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": user},
    ]


def prompt_text(rec, condition, contract="pinned"):
    """:returns: (user_text, packaging_tag, coverage_ratio)"""
    msgs = build_prompt(rec, condition, contract)
    user = msgs[1]["content"]
    covered = 0
    for f, eq in rec["constraints"]:
        if condition == "C" and eq in user:
            covered += 1
    return user, msgs, covered / float(len(_keys(rec)))


def constraint_coverage(rec, condition, contract="pinned"):
    """Manipulation check: share of the five fields carrying an explicit,
    string-detectable executable constraint in the built prompt."""
    user = prompt_text(rec, condition, contract)[0]
    hit = set()
    for f, eq in rec["constraints"]:
        if condition == "C" and eq in user:
            hit.add(f)
    return len(hit) / float(len(_keys(rec))), sorted(hit)
