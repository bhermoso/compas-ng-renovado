"""Genera un fixture IBSE sintético a partir de una exportación real, sin conservar
respuestas de ninguna persona (28/11/2026).

Cada pregunta se permuta de forma independiente entre los registros del mismo
estrato de validez, grupo de edad (menores de 16 / 16 o más) y sexo, y la edad exacta se permuta entre registros del mismo sexo y
grupo quinquenal. Se conservan así, exactamente, el número de registros, los
recuentos por sexo y edad, los registros válidos y las medias globales de cada
pregunta, factor e índice; se rompe el vínculo entre las respuestas de una misma
persona y su sexo y edad. Los factores se recalculan con las fórmulas de REDCap.

Uso: python3 scripts/synthesise-ibse-fixture.py ENTRADA_REAL.csv SALIDA.csv
La exportación real no se versiona (informes-locales/).
"""
import csv, random, sys

ITEMS = ["ibse_deprimido", "ibse_feliz", "ibse_solo", "ibse_disfrutar", "ibse_energia", "ibse_tranquilo", "ibse_optimista", "ibse_bienmismo"]

def fmt(x):
    s = f"{x:.10f}".rstrip("0").rstrip(".")
    return s

def factors(r):
    d, f, so, di, e, t, o, b = (int(r[k]) for k in ITEMS)
    v = (8 - d - so) * 12.5
    si = (f + di) * 12.5
    c = (e + t) * 12.5
    p = (10 - o - b) * 12.5
    return v, si, c, p, (v + si + c + p) / 4

def main(src, dst):
    rng = random.Random(20261128)
    rows = list(csv.DictReader(open(src, encoding="utf-8")))
    fields = list(rows[0].keys())
    complete = lambda r: all(r[k] != "" for k in ITEMS)
    def valid(r):
        if not complete(r) or r["sexo"] not in ("1", "2") or not r["edad"].isdigit():
            return False
        age = int(r["edad"])
        age = 2026 - age if age > 1900 else age
        return age >= 13
    def age_of(r):
        if not r["edad"].isdigit():
            return None
        a = int(r["edad"])
        return 2026 - a if a > 1900 else a
    def age_stratum(r):
        a = age_of(r)
        return "none" if a is None else "under16" if a < 16 else "plus16"
    strata = {}
    for r in rows:
        key = ("valid" if valid(r) else "complete" if complete(r) else "partial", age_stratum(r), r["sexo"])
        strata.setdefault(key, []).append(r)
    for group in strata.values():
        for k in ITEMS:
            present = [r for r in group if r[k] != ""]
            values = [r[k] for r in present]
            rng.shuffle(values)
            for r, v in zip(present, values):
                r[k] = v
    bands = {}
    for r in rows:
        if r["edad"].isdigit() and int(r["edad"]) < 1900:
            age = int(r["edad"])
            bands.setdefault((r["sexo"], age // 5, age < 16, valid(r)), []).append(r)
    for group in bands.values():
        ages = [r["edad"] for r in group]
        rng.shuffle(ages)
        for r, a in zip(group, ages):
            r["edad"] = a
    for r in rows:
        if complete(r):
            v, si, c, p, tot = factors(r)
            r["ibse_factor_vinculo"], r["ibse_factor_situacion"], r["ibse_factor_control"], r["ibse_factor_persona"], r["ibse_total"] = map(fmt, (v, si, c, p, tot))
    for i, r in enumerate(rows, 1):
        r["record_id"] = str(i)
    with open(dst, "w", encoding="utf-8", newline="") as out:
        w = csv.DictWriter(out, fieldnames=fields, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
