import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { parseCAGECSV } from "../src/application/cage";
import { parseDUKECSV } from "../src/application/duke";
import { parseIBSECSV } from "../src/application/ibse";
import { parseIPAQCSV } from "../src/application/ipaq";
import { parsePREDIMEDCSV } from "../src/application/predimed";
import { parseSF12CSV } from "../src/application/sf12";
import { parseSuenoCSV } from "../src/application/sueno";
import references from "../src/data/granada-territorial-references.json";

// Los microdatos no se publican con la aplicación (28/11/2026): la app lee agregados.
describe("referencias de Granada: agregados sin microdatos", () => {
  it("la aplicación no importa microdatos", () => {
    const source = readFileSync("src/application/complementary-studies/GranadaTerritorialReferences.ts", "utf8");
    expect(source).not.toMatch(/fixtures\/.*\.csv/);
    expect(readFileSync("src/data/granada-territorial-references.json", "utf8").length).toBeLessThan(5000);
  });

  const files = ["ibse-granada-provincia", "duke-eas-granada", "predimed-eas-granada", "sf12-eas-granada", "sueno-eas-granada", "cage-eas-granada", "ipaq-eas-granada"];
  const available = files.every((f) => existsSync(`fixtures/${f}.csv`));
  it.skipIf(!available)("coinciden con el cálculo de los parsers canónicos sobre los microdatos locales", () => {
    const r = (f: string) => readFileSync(`fixtures/${f}.csv`, "utf8");
    expect(references.ibse).toEqual(parseIBSECSV(r("ibse-granada-provincia")).aggregates);
    expect(references.duke).toEqual(parseDUKECSV(r("duke-eas-granada")).aggregates);
    expect(references.predimed).toEqual(parsePREDIMEDCSV(r("predimed-eas-granada")).aggregates);
    expect(references.sf12).toEqual(parseSF12CSV(r("sf12-eas-granada")).aggregates);
    expect(references.sueno).toEqual(parseSuenoCSV(r("sueno-eas-granada")).aggregates);
    expect(references.cage).toEqual(parseCAGECSV(r("cage-eas-granada")).aggregates);
    expect(references.ipaq).toEqual(parseIPAQCSV(r("ipaq-eas-granada")).aggregates);
  });
});
