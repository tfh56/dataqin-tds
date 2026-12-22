# -*- coding: utf-8 -*-
"""Deterministic record generator for the three-condition capsule study.

Produces ``n`` records per domain (transfers / orders / logistics). Every
record carries:

* ``raw``        -- the underlying fields of the business event,
* ``truth``      -- the five question fields, computed from ``raw`` itself,
* ``constraints``-- executable equalities (the ``C`` condition only),
* ``covered``    -- which of the five fields each equality makes checkable,
* ``units`` / ``provenance`` -- packaging metadata.

The main study used PaySim (transfers), Olist (orders) and an internal
logistics event stream. Those datasets are not redistributable here, so
this harness ships a deterministic synthetic generator that reproduces the
same field structure and constraint semantics. Pass ``--data real`` with
``--data-dir`` to run on the original datasets instead.
"""

import argparse
import json
import math
import os
import random

DOMAINS = ("transfers", "orders", "logistics")

TRANSFER_TYPES = ("PAYMENT", "TRANSFER", "CASH_OUT", "DEBIT", "CASH_IN")
ORDER_STATUS = ("delivered", "shipped", "processing", "canceled", "invoiced")
LOGISTICS_STATUS = ("created", "in_transit", "arrived_hub", "out_for_delivery", "delivered")
EVENT_CODES = ("CR", "IT", "AH", "OD", "DL")
CITIES = ("Wuxi", "Hangzhou", "Suzhou", "Nanjing", "Shanghai", "Hefei")

FIELDS = {
    "transfers": ("type", "amount", "balance_after", "consistency", "fraud"),
    "orders": ("status", "items", "price", "freight", "lag"),
    "logistics": ("status", "events", "origin", "destination", "hours"),
}

SEED = 20261219


def _r2(x):
    return float(round(x, 2))


def _ts(day, hour, minute):
    return "2026-%02d-%02d %02d:%02d:00" % (11, day, hour, minute)


def gen_transfers(n, rng):
    out = []
    for i in range(n):
        typ = TRANSFER_TYPES[rng.randrange(len(TRANSFER_TYPES))]
        amount = _r2(rng.uniform(50, 9000))
        old_org = _r2(rng.uniform(10000, 60000))
        # 30% of rows violate the balance identity: the identity is *declared*
        # by the capsule, the data either honours it or not.
        violated = rng.random() < 0.30
        if violated:
            new_org = _r2(old_org - amount + rng.uniform(-400, 400))
        else:
            new_org = _r2(old_org - amount)
        old_dest = _r2(rng.uniform(0, 30000))
        new_dest = _r2(old_dest + amount)
        if typ in ("TRANSFER", "CASH_OUT") and amount > 2000:
            fraud = 1 if rng.random() < 0.45 else 0
        else:
            fraud = 0
        consistency = 1 if abs((old_org - amount) - new_org) < 1e-6 else 0
        raw = {
            "type": typ,
            "amount": amount,
            "oldbalanceOrg": old_org,
            "newbalanceOrig": new_org,
            "oldbalanceDest": old_dest,
            "newbalanceDest": new_dest,
            "isFraud": fraud,
        }
        truth = {
            "type": typ,
            "amount": amount,
            "balance_after": new_org,
            "consistency": consistency,
            "fraud": fraud,
        }
        constraints = [
            ("balance_after", "newbalanceOrig == oldbalanceOrg - amount"),
            ("consistency", "consistency == (newbalanceOrig == oldbalanceOrg - amount)"),
            ("amount", "amount == oldbalanceOrg - newbalanceOrig (holds only when consistency == 1)"),
            ("fraud", "fraud == 1 iff type in (TRANSFER, CASH_OUT) and amount > 2000"),
            ("type", "type in enum(PAYMENT, TRANSFER, CASH_OUT, DEBIT, CASH_IN)"),
        ]
        units = {"amount": "CNY", "balance_after": "CNY",
                 "oldbalanceOrg": "CNY", "newbalanceOrig": "CNY",
                 "oldbalanceDest": "CNY", "newbalanceDest": "CNY"}
        out.append({
            "id": "TR%03d" % (i + 1),
            "domain": "transfers",
            "raw": raw,
            "truth": truth,
            "constraints": constraints,
            "units": units,
            "provenance": {"source": "paysim:transfers:2026Q4", "ingested": _ts(21, 3, 15),
                           "row_hash": "h%04d" % (i + 1)},
        })
    return out


def gen_orders(n, rng):
    out = []
    for i in range(n):
        status = ORDER_STATUS[rng.randrange(len(ORDER_STATUS))]
        k = 1 + rng.randrange(4)
        items = [_r2(rng.uniform(15, 700)) for _ in range(k)]
        price = _r2(sum(items))
        freight = _r2(rng.uniform(0, 90))
        day = 3 + rng.randrange(14)
        purchase = _ts(day, 8 + rng.randrange(6), rng.randrange(60))
        if status == "delivered":
            lead = 1 + rng.randrange(12)
            delivered = _ts(min(day + lead, 28), 9 + rng.randrange(8), rng.randrange(60))
            lag = _r2(float(lead))
        else:
            delivered = None
            lag = None
        raw = {
            "orderStatus": status,
            "itemPrices": items,
            "priceTotal": price,
            "freightValue": freight,
            "purchaseTs": purchase,
            "deliveredTs": delivered,
        }
        truth = {
            "status": status,
            "items": k,
            "price": price,
            "freight": freight,
            "lag": lag,
        }
        constraints = [
            ("price", "priceTotal == sum(itemPrices)"),
            ("items", "items == count(itemPrices)"),
            ("lag", "lag == (deliveredTs - purchaseTs) / 86400 days"),
            ("freight", "freight == freightValue"),
            ("status", "status in enum(delivered, shipped, processing, canceled, invoiced)"),
        ]
        units = {"price": "BRL", "freight": "BRL", "lag": "days",
                 "itemPrices": "BRL", "priceTotal": "BRL", "freightValue": "BRL"}
        out.append({
            "id": "OR%03d" % (i + 1),
            "domain": "orders",
            "raw": raw,
            "truth": truth,
            "constraints": constraints,
            "units": units,
            "provenance": {"source": "olist:orders:2026Q4", "ingested": _ts(21, 3, 15),
                           "row_hash": "h%04d" % (i + 1)},
        })
    return out


def gen_logistics(n, rng):
    out = []
    for i in range(n):
        origin = CITIES[rng.randrange(len(CITIES))]
        dest = CITIES[rng.randrange(len(CITIES))]
        while dest == origin:
            dest = CITIES[rng.randrange(len(CITIES))]
        day = 2 + rng.randrange(14)
        dispatch_h = 6 + rng.randrange(14)
        dispatch = _ts(day, dispatch_h, rng.randrange(60))
        m = 2 + rng.randrange(4)
        events = []
        hh = dispatch_h
        for j in range(m):
            hh += 3 + rng.randrange(9)
            d = day + hh // 24
            hh = hh % 24
            events.append("%s@%s" % (EVENT_CODES[j % len(EVENT_CODES)], _ts(min(d, 28), hh, rng.randrange(60))))
        status = LOGISTICS_STATUS[min(m, len(LOGISTICS_STATUS) - 1)]
        arrived = None
        if status == "delivered":
            arrived = events[-1].split("@", 1)[1]
        hours = None
        if arrived is not None:
            # deterministic recomputation from the two stamps
            da, ha, ma = int(arrived[8:10]), int(arrived[11:13]), int(arrived[14:16])
            dd, hd, md = day, dispatch_h, int(dispatch[14:16])
            hours = _r2((da - dd) * 24 + (ha - hd) + (ma - md) / 60.0)
        raw = {
            "currentStatus": status,
            "eventLog": events,
            "originCity": origin,
            "destCity": dest,
            "dispatchTs": dispatch,
            "arrivalTs": arrived,
        }
        truth = {
            "status": status,
            "events": len(events),
            "origin": origin,
            "destination": dest,
            "hours": hours,
        }
        constraints = [
            ("hours", "hours == (arrivalTs - dispatchTs) / 3600"),
            ("events", "events == count(eventLog)"),
            ("status", "status == code(last(eventLog))"),
            ("origin", "origin == originCity"),
            ("destination", "destination == destCity"),
        ]
        units = {"hours": "h", "events": "count", "eventLog": "code@timestamp"}
        out.append({
            "id": "LG%03d" % (i + 1),
            "domain": "logistics",
            "raw": raw,
            "truth": truth,
            "constraints": constraints,
            "units": units,
            "provenance": {"source": "logistics:events:2026Q4", "ingested": _ts(21, 3, 15),
                           "row_hash": "h%04d" % (i + 1)},
        })
    return out


def build_records(n_per_domain, seed=SEED):
    recs = []
    base = random.Random(seed)
    for d in DOMAINS:
        sub = random.Random(base.randrange(1 << 30))
        if d == "transfers":
            recs += gen_transfers(n_per_domain, sub)
        elif d == "orders":
            recs += gen_orders(n_per_domain, sub)
        else:
            recs += gen_logistics(n_per_domain, sub)
    return recs


def load_real(data_dir):
    """Read a swapped-in real dataset (jsonl, one record per line, same keys)."""
    recs = []
    path = os.path.join(data_dir, "records.jsonl")
    with open(path, "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line:
                recs.append(json.loads(line))
    return recs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", choices=("synthetic", "real"), default="synthetic")
    ap.add_argument("--data-dir", default="")
    ap.add_argument("--records-per-domain", type=int, default=24)
    ap.add_argument("--seed", type=int, default=SEED)
    ap.add_argument("--out", default="")
    a = ap.parse_args()
    if a.data == "real":
        recs = load_real(a.data_dir)
    else:
        recs = build_records(a.records_per_domain, a.seed)
    n_fields = sum(len(FIELDS[r["domain"]]) for r in recs)
    print("records=%d fields=%d" % (len(recs), n_fields))
    if a.out:
        with open(a.out, "w", encoding="utf-8") as fh:
            for r in recs:
                fh.write(json.dumps(r, ensure_ascii=False) + "\n")
        print("written %s" % a.out)


if __name__ == "__main__":
    main()
