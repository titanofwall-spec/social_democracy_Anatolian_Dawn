"""Import the two authoritative action workbooks without interpreting missing cells as zero.

This imports specifications, not the experimental Python simulation or popularity effects.
Run with the bundled Python and openpyxl; --check verifies a committed snapshot.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

try:
    import openpyxl
except ImportError:
    import xlsx_source as openpyxl

ROOT = Path(__file__).resolve().parents[1]


def supplementary_source(path, actions):
    """Keep observations, proposals, unknowns and event requirements distinct."""
    book = openpyxl.load_workbook(path, data_only=False)
    cached = openpyxl.load_workbook(path, data_only=True)
    expected = {"Kılavuz", "Girdiler", "Eylem denetimi", "Vergi 1973", "1963 Tarife"}
    if set(book.sheetnames) != expected:
        raise ValueError("Unexpected supplementary-input worksheets")
    parameters = {}
    for index, row in enumerate(list(book["Girdiler"].values)[1:], 2):
        key, numbers, value, unit, status, rule, citation = row
        if key in parameters or not key or not status:
            raise ValueError(f"Invalid or duplicate parameter {key}")
        if value is not None and type(value) not in (int, float):
            raise ValueError(f"Unresolved input must remain null: {key}")
        action_numbers = [int(number.strip()) for number in str(numbers).split(",")]
        if not set(action_numbers) <= set(actions):
            raise ValueError(f"Unknown action for parameter {key}")
        parameters[key] = {
            "actions": action_numbers, "value": value, "unit": unit,
            "status": status, "rule": rule, "citation": citation,
            "cell": f"Girdiler!A{index}:G{index}",
        }
    audit = {}
    for index, row in enumerate(list(book["Eylem denetimi"].values)[1:], 2):
        number, ministry, name, status, blanks, initial, annual, revenue, requirements, keys = row
        if number in audit or number not in actions or name != actions[number][1][2]:
            raise ValueError(f"Supplementary action mismatch: {number}")
        # These cells repeat the cost workbook, not a competing set of amounts.
        if (initial, annual, revenue) != tuple(actions[number][1][4:7]):
            raise ValueError(f"Supplementary cost conflicts with cost workbook: {number}")
        references = [key.strip() for key in (keys or "").split(",") if key.strip()]
        if not set(references) <= set(parameters):
            raise ValueError(f"Missing parameter references for action {number}")
        audit[str(number)] = {
            "status": status, "blankCostFields": blanks,
            "requiredStateOrContract": requirements, "parameters": references,
            "cell": f"Eylem denetimi!A{index}:J{index}",
        }
    if len(audit) != 175:
        raise ValueError("Supplementary action audit is incomplete")
    tax_rows = []
    for index, row in enumerate(list(book["Vergi 1973"].values)[1:17], 2):
        lower, upper, income, taxpayers, excess_formula, first_formula = row
        computed = {
            "upperExcessThousandTl": max(0, income - 1000 * taxpayers) if lower >= 1000000 else 0,
            "firstBracketThousandTl": income if upper == 2500 else 2.5 * taxpayers,
        }
        if any(cached["Vergi 1973"].cell(index, col).value != computed[key]
               for col, key in [(5, "upperExcessThousandTl"), (6, "firstBracketThousandTl")]):
            raise ValueError(f"Supplementary tax formula/cache mismatch at row {index}")
        tax_rows.append({
            "lowerTl": lower, "upperTl": upper, "incomeThousandTl": income,
            "taxpayers": taxpayers, **computed,
            "formulas": {"upperExcess": excess_formula, "firstBracket": first_formula},
            "cell": f"Vergi 1973!A{index}:F{index}",
        })
    totals = {
        "incomeThousandTl": sum(row["incomeThousandTl"] for row in tax_rows),
        "taxpayers": sum(row["taxpayers"] for row in tax_rows),
        "upperExcessThousandTl": sum(row["upperExcessThousandTl"] for row in tax_rows),
        "firstBracketThousandTl": sum(row["firstBracketThousandTl"] for row in tax_rows),
    }
    for field, key in [("declared_total_income_1973", "incomeThousandTl"),
                       ("declared_upper_excess_1973", "upperExcessThousandTl"),
                       ("declared_first_bracket_base_1973", "firstBracketThousandTl")]:
        if abs(parameters[field]["value"] - totals[key] / 1000) > 1e-9:
            raise ValueError(f"Supplementary tax total mismatch: {field}")
    if parameters["declared_taxpayers_1973"]["value"] != totals["taxpayers"]:
        raise ValueError("Supplementary taxpayer total mismatch")
    tariff = []
    for index, row in enumerate(list(book["1963 Tarife"].values)[1:12], 2):
        lower, upper, rate = row
        tariff.append({
            "lowerTl": lower, "upperTl": upper, "rate": rate,
            # The workbook explicitly warns that its final rate is EFFECTIVE, not marginal.
            "kind": "effective" if upper is None else "marginal",
            "cell": f"1963 Tarife!A{index}:C{index}",
        })
    return {
        "schema": "supplementary-economic-inputs/1",
        "source": {"file": path.name, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()},
        "guide": [{"topic": row[0], "text": row[1], "cell": f"Kılavuz!A{i}:B{i}"}
                  for i, row in enumerate(list(book["Kılavuz"].values)[1:], 2)],
        "parameters": parameters, "actionAudit": audit,
        "declaredIncome1973": {
            "year": 1973, "unit": "thousand_nominal_TL_1973", "rows": tax_rows,
            "totals": totals, "printedSourceTaxpayers": 615311,
            "taxpayerDiscrepancy": 615311 - totals["taxpayers"],
            "scope": "declared_net_income_proxy_excluding_wage_withholding",
        },
        "tariff1963": tariff,
        "unknownParameters": [key for key, row in parameters.items() if row["value"] is None],
    }


def source(path):
    book = openpyxl.load_workbook(path, data_only=False)
    if len(book.worksheets) != 1:
        raise ValueError(f"Unexpected worksheets in {path.name}")
    sheet = book.active
    rows = list(sheet.values)
    if any(cell.data_type == "f" for row in sheet for cell in row):
        raise ValueError("Formula inputs require an explicit recalculation policy")
    records = {row[0]: (index, row) for index, row in enumerate(rows[1:], 2)}
    if len(records) != 175 or set(records) != set(range(4, 179)):
        raise ValueError(f"Expected exactly the 175 source action numbers in {path.name}")
    return {
        "file": path.name,
        "sheet": sheet.title,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
    }, records


def timing(text):
    result = {}
    for name, key in (("Mali", "fiscal"), ("Yapısal", "structural")):
        match = re.search(name + r": (\d+) ay / (\d+) ay(?: / (\d+) ay| / sürekli \((\d+) ay\))?", text)
        if match:
            lag, ramp, duration, sentinel = match.groups()
            result[key] = {"lagMonths": int(lag), "rampMonths": int(ramp)}
            if duration or sentinel:
                result[key]["durationMonths"] = int(duration) if duration else None
                if sentinel:
                    result[key]["sourceDurationSentinel"] = int(sentinel)
    return result


def build(downloads):
    effect_source, effects = source(downloads / "CHP_Bakanlık_Eylemleri_Etkileri.xlsx")
    cost_source, costs = source(downloads / "CHP_Eylem_Bedelleri_1972.xlsx")
    supplement = supplementary_source(downloads / "CHP_Ek_Ekonomik_Girdiler.xlsx", costs)
    supplement["declaredIncome1973"]["scaling"] = json.loads((ROOT / "economy/data/tax-reference-scaling.json").read_text(encoding="utf-8"))
    research = json.loads((ROOT / "economy/data/researched-action-costs.json").read_text(encoding="utf-8"))
    retired = {112, 126, 129}
    mapping_text = (ROOT / "features/coalitions/data/coalition-actions.js").read_text(encoding="utf-8")
    mapping = json.loads(re.search(r"AnatolianCoalitionActions=(\[.*\]);", mapping_text, re.S).group(1))
    scenes = {item["row"]: item["scenes"] for item in mapping}
    records = []
    for number in range(4, 179):
        erow, effect = effects[number]
        crow, cost = costs[number]
        if effect[2] != cost[2] or not effect[9] or (number not in scenes and number not in retired):
            raise ValueError(f"Unmatched action {number}")
        for value in cost[4:7]:
            if value is not None and (type(value) not in (int, float) or value < 0):
                raise ValueError(f"Invalid cost amount for action {number}: {value!r}")
        records.append({
            "number": number,
            "scenes": [] if number in retired else scenes[number],
            "ministry": effect[1],
            "name": effect[2],
            "plan": effect[3],
            "effects": {
                "primary": effect[7],
                "timing": effect[8],
                "rule": effect[9],
                "supplementaryTiming": effect[10],
                # Archival integration labels never determine whether a rule is implemented.
                "sourceIntegrationLabel": effect[11],
                "cell": f"H{erow}:L{erow}",
            },
            "timing": timing(effect[8] or ""),
            "supplementaryInputKeys": supplement["actionAudit"][str(number)]["parameters"],
            "cost": {
                "initial": cost[4], "annual": cost[5], "annualRevenueLoss": cost[6],
                "unit": "million_TL_1972",
                "classification": cost[3], "qualification": cost[7],
                "rule": cost[8], "cell": f"D{crow}:I{crow}",
            },
        })
        record = records[-1]
        allocation = {}
        for key, term in (("investment", "I_real"), ("government", "G_real")):
            match = re.search(r"\(" + term + r"\)\s*%(\d+)", effect[7] or "")
            if match:
                allocation[key] = int(match.group(1)) / 100
        if len(allocation) == 2:
            record["realAllocation"] = {**allocation, "sourceCell": record["effects"]["cell"]}
        if number in retired:
            record["availability"] = {"status": "retired", "reason": "Retained removal confirmed by creator on 2026-12-10"}
            record["retiredScenes"] = [{112: "labor_affairs.lockout_conditions", 126: "labor_affairs.hiring_subsidy", 129: "military_policy.increase_budget"}[number]]
        override = research["actions"].get(str(number))
        if override:
            original = {key: record["cost"][key] for key in ("initial", "annual", "annualRevenueLoss")}
            record["cost"].update(override)
            record["cost"]["workbookAmounts"] = original
    return {
        "schema": "ministry-action-specification/1",
        "sources": {"effects": effect_source, "costs": cost_source, "supplementary": supplement["source"], "researchedCosts": research["source"]},
        "sourcePriority": ["standalone_effects_workbook", "standalone_costs_workbook", "218_equation_specification"],
        "planMultipliers": {"ISI": 1.0, "DLI": 1.0, "EOI": 1.0},
        "tradeCalibration": {"tariffPass": 0.80, "technologyDiffusion": 0.24},
        "clarifications": [
            {"action": 34, "channel": "marketDevelopment", "timingSource": "I32", "lagMonths": 1, "rampMonths": 6},
            {"action": 48, "availability": "conditional", "automaticActivation": False,
             "source": "CHP_Ek_Ekonomik_Girdiler.xlsx / Kılavuz!B9 / Eylem denetimi!I46"},
            {"date": "2026-12-10", "costs": "Use standalone costs and researched costs together, resolving conditional valuations with supplementary economic inputs.",
             "taxScope": "Declared-income segment only; wage withholding unchanged", "retiredActions": [112, 126, 129]},
        ],
        "supplementaryInputsFile": "supplementary-inputs.json",
        "actions": records,
    }, supplement


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--downloads", type=Path, default=Path.home() / "Downloads")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    document, supplement = build(args.downloads)
    documents = {"ministry-action-source.json": document, "supplementary-inputs.json": supplement}
    if args.check:
        for name, value in documents.items():
            target = ROOT / "economy/data" / name
            if json.loads(target.read_text(encoding="utf-8")) != value:
                raise SystemExit(f"Source snapshot {name} differs from the workbooks; reimport and review")
        print("Verified 175 actions, 58 supplementary parameters, original blanks, tax formulas and scene mappings")
    else:
        for name, value in documents.items():
            target = ROOT / "economy/data" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("Imported 175 actions and 58 supplementary parameters; unresolved values remain null")
