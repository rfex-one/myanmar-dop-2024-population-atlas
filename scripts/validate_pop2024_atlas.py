"""Deterministic validator for myanmar-open-population-atlas."""
from __future__ import annotations
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SUMMARY = ROOT / "data" / "summary_index.json"
WARDS_DIR = ROOT / "data" / "wards_by_state"


def main() -> int:
    data = json.loads(SUMMARY.read_text(encoding="utf-8"))
    errors: list[str] = []

    st_sum = sum(s["pop_2024"] for s in data["states"])
    dt_sum = sum(d["pop_2024"] for d in data["districts"])
    ts_sum = sum(t["pop_2024"] for t in data["townships"])
    if st_sum != 51_316_756:
        errors.append(f"State sum {st_sum} != 51,316,756")
    if dt_sum != 51_316_756:
        errors.append(f"District sum {dt_sum} != 51,316,756")
    if ts_sum != 51_316_756:
        errors.append(f"Township sum {ts_sum} != 51,316,756")

    ward_sum = 0.0
    ward_count = 0
    for wf in sorted(WARDS_DIR.glob("*.json")):
        txt = wf.read_text(encoding="utf-8")
        if "internal_override" in txt.lower():
            errors.append(f"Internal flag leaked in {wf.name}")
        wobj = json.loads(txt)
        ward_count += len(wobj["wards"])
        ward_sum += sum(float(w["p"]) for w in wobj["wards"])

    if round(ward_sum) != 51_316_756:
        errors.append(f"Ward sum {round(ward_sum)} != 51,316,756")
    if ward_count != 14_204:
        errors.append(f"Ward count {ward_count} != 14,204")

    if errors:
        for e in errors:
            print("[FAIL]", e)
        return 1

    print(
        f"[PASS] myanmar-open-population-atlas: {len(data['states'])} states, "
        f"{len(data['districts'])} districts, {len(data['townships'])} townships, "
        f"{ward_count} wards | Exact DOP 2024 total = 51,316,756 | 0 internal flags."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
