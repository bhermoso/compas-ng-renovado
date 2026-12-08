import { describe, expect, it } from "vitest";
import {
  buildThematicPrioritisationRedcapDictionary,
  generateThematicPrioritisationRedcapDictionaryArtifact,
  THEMATIC_PRIORITISATION_REDCAP_FIELD_NAME,
  THEMATIC_PRIORITISATION_REDCAP_FORM_NAME,
} from "../src/application/thematic-prioritisation";
import {
  MAX_SELECTED_TOPICS,
  THEMATIC_TOPICS,
} from "../src/domain/thematic-prioritisation";

describe("diccionario REDCap de priorizacion tematica", () => {
  it("define una papeleta REDCap con 10 tematicas y limite de elecciones", () => {
    const dictionary = buildThematicPrioritisationRedcapDictionary();
    const field = dictionary.fields.find(
      (candidate) =>
        candidate.fieldName === THEMATIC_PRIORITISATION_REDCAP_FIELD_NAME
    );

    expect(dictionary.instrumentName).toBe(
      THEMATIC_PRIORITISATION_REDCAP_FORM_NAME
    );
    expect(field).toBeDefined();
    expect(field?.fieldType).toBe("checkbox");
    expect(field?.formName).toBe(THEMATIC_PRIORITISATION_REDCAP_FORM_NAME);
    expect(field?.fieldAnnotation).toBe(
      `@MAXCHECKED=${MAX_SELECTED_TOPICS}`
    );
    expect(field?.choicesOrCalculations?.split(" | ")).toHaveLength(
      THEMATIC_TOPICS.length
    );
    expect(field?.choicesOrCalculations).toContain(
      "1, Alimentación"
    );
    expect(field?.choicesOrCalculations).toContain(
      "10, Accidentes en el hogar y la vía pública"
    );
  });

  it("exporta un CSV compatible con el Data Dictionary de REDCap", () => {
    const artifact = generateThematicPrioritisationRedcapDictionaryArtifact();

    expect(artifact.kind).toBe("redcap-data-dictionary-csv");
    expect(artifact.name).toBe(
      `${THEMATIC_PRIORITISATION_REDCAP_FORM_NAME}_data_dictionary.csv`
    );
    expect(artifact.content).toContain("Variable / Field Name,Form Name");
    expect(artifact.content).toContain(
      `${THEMATIC_PRIORITISATION_REDCAP_FIELD_NAME},${THEMATIC_PRIORITISATION_REDCAP_FORM_NAME}`
    );
    expect(artifact.content).toContain(`@MAXCHECKED=${MAX_SELECTED_TOPICS}`);
  });
});

import { parseThematicPrioritisationCSV } from "../src/application/thematic-prioritisation";

describe("diccionario y lectura de la priorización temática: coherencia", () => {
  const header = ["record_id", ...Array.from({ length: 10 }, (_, i) => `temas___${i + 1}`), "papeleta_pri_tematica_complete"].join(",");
  const row = (id: number, marks: number, complete = "2") =>
    [String(id), ...Array.from({ length: 10 }, (_, i) => (i < marks ? "1" : "0")), complete].join(",");

  it("pregunta a la ciudadanía sin texto técnico", () => {
    const field = buildThematicPrioritisationRedcapDictionary().fields.find(f => f.fieldName === THEMATIC_PRIORITISATION_REDCAP_FIELD_NAME);
    expect(field?.fieldLabel).toBe(`¿Qué temas de salud le parecen más importantes en su municipio? Marque hasta ${MAX_SELECTED_TOPICS}.`);
    expect(field?.fieldNote).not.toMatch(/COMPÁS|CSV|REDCap/);
    expect(field?.fieldLabel).not.toContain("Plan Local de Salud");
  });

  it("no cuenta las papeletas con más marcas que el máximo y lo avisa", () => {
    const { partialStudy, warnings } = parseThematicPrioritisationCSV([header, row(1, 5), row(2, 6), row(3, 2)].join("\n"), "r.csv");
    expect(partialStudy.completeRecords).toBe(2);
    expect(partialStudy.ranking.find(r => r.redcapColumn === "temas___1")?.votes).toBe(2);
    expect(warnings.join(" ")).toContain("1 papeleta completa marca más de 5 temáticas y no se cuenta.");
  });

  it("sin la columna de completado no cuenta nada", () => {
    const noComplete = [header.replace(",papeleta_pri_tematica_complete", ""), "1,1,0,0,0,0,0,0,0,0,0"].join("\n");
    const { partialStudy, warnings } = parseThematicPrioritisationCSV(noComplete, "r.csv");
    expect(partialStudy.completeRecords).toBe(0);
    expect(warnings[0]).toContain("Falta la columna 'papeleta_pri_tematica_complete'");
  });
});
