"""Quantitative evaluator for PARESO model across 24 demo + unseen test cases."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

try:
    from models.pareso_engine import ParesoAIEngine
    from models.train_pareso_model import load_json
except ImportError:
    from pareso_engine import ParesoAIEngine
    from train_pareso_model import load_json

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
MODELS_DIR = Path(__file__).resolve().parent


def main() -> None:
    engine = ParesoAIEngine()
    data = load_json(DATASETS_DIR / "test_cases_evaluasi.json")
    cases: list[dict[str, Any]] = data["test_cases"]

    results: list[dict[str, Any]] = []
    latencies: list[float] = []

    norm_hits = 0
    kato_hits = 0
    kesantunan_hits = 0
    violation_hits = 0
    unseen_total = 0
    unseen_kesantunan_hits = 0
    unseen_violation_hits = 0

    for tc in cases:
        out = engine.evaluate(
            input_text=tc["input_raw"],
            lawan_bicara=tc["lawan_bicara"],
            fase=tc["fase"],
            offline_mode=True,
            use_cloud=False,
        )
        xray = out["xray"]
        latencies.append(xray["latency_ms"])

        norm_ok = xray["input_normalized"] == tc["expected_normalized"]
        kato_ok = out["target_kato"] == tc["expected_kato"]
        kes_ok = out["kesantunan"] == tc["expected_kesantunan"]
        vio_ok = out["jenis_pelanggaran"] == tc["expected_violation"]

        norm_hits += int(norm_ok)
        kato_hits += int(kato_ok)
        kesantunan_hits += int(kes_ok)
        violation_hits += int(vio_ok)

        if tc.get("split") == "unseen":
            unseen_total += 1
            unseen_kesantunan_hits += int(kes_ok)
            unseen_violation_hits += int(vio_ok)

        results.append(
            {
                "id": tc["id"],
                "split": tc.get("split", "unknown"),
                "kategori": tc["kategori"],
                "norm_ok": norm_ok,
                "kato_ok": kato_ok,
                "kesantunan_ok": kes_ok,
                "violation_ok": vio_ok,
                "predicted_kesantunan": out["kesantunan"],
                "expected_kesantunan": tc["expected_kesantunan"],
                "predicted_violation": out["jenis_pelanggaran"],
                "expected_violation": tc["expected_violation"],
                "latency_ms": xray["latency_ms"],
                "normalized": xray["input_normalized"],
                "expected_normalized": tc["expected_normalized"],
            }
        )

    total = len(cases)
    lat_sorted = sorted(latencies)
    summary = {
        "total_cases": total,
        "unseen_cases": unseen_total,
        "accuracy_normalizer": round(norm_hits / total, 4),
        "accuracy_target_kato": round(kato_hits / total, 4),
        "accuracy_kesantunan_overall": round(kesantunan_hits / total, 4),
        "accuracy_violation_overall": round(violation_hits / total, 4),
        "accuracy_kesantunan_unseen": round(unseen_kesantunan_hits / unseen_total, 4) if unseen_total else 0.0,
        "accuracy_violation_unseen": round(unseen_violation_hits / unseen_total, 4) if unseen_total else 0.0,
        "avg_latency_ms": round(sum(latencies) / total, 2),
        "p95_latency_ms": round(lat_sorted[int(0.95 * (total - 1))], 2),
        "failures": [r for r in results if not (r["norm_ok"] and r["kato_ok"] and r["kesantunan_ok"] and r["violation_ok"])],
        "details": results,
    }

    with (MODELS_DIR / "evaluation_report.json").open("w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)

    print(
        json.dumps(
            {k: v for k, v in summary.items() if k != "details"},
            indent=2,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()

