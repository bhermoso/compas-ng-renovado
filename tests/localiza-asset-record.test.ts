import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  TOPIC_CORRESPONDENCE,
  countAssetsByTematica,
  papeletaTopicsWithoutLocalizaTematica,
  parseLocalizaAssetAtom,
  participationCounts,
  recordParticipationCheck,
  localizaResourceId,
  readLocalizaAssets,
  validatedCorrespondence,
} from "../src/application/localiza-assets";
import type { MunicipalDocumentRepository } from "../src/domain/repository";
import type { EvidenceAtom } from "../src/domain/evidence";
import { THEMATIC_TOPICS } from "../src/domain/thematic-prioritisation";

const FIXTURE = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../fixtures/workspaces/municipio-ensayo-synthetic-test.json"
);

function collectAssetAtoms(node: unknown, out: Array<{ id: string; kind: string; title: string; content: string }> = []) {
  if (Array.isArray(node)) node.forEach((n) => collectAssetAtoms(n, out));
  else if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (o.kind === "asset" && typeof o.content === "string" && typeof o.id === "string") {
      out.push({ id: o.id, kind: "asset", title: String(o.title ?? ""), content: o.content });
    }
    Object.values(o).forEach((v) => collectAssetAtoms(v, out));
  }
  return out;
}

const atoms = collectAssetAtoms(JSON.parse(readFileSync(FIXTURE, "utf8")));

describe("activo estructurado de Localiza Salud", () => {
  it("lee los 10 activos del expediente de ensayo sin dejar ninguno fuera", () => {
    const lectura = readLocalizaAssets(atoms);
    expect(atoms).toHaveLength(10);
    expect(lectura.records).toHaveLength(10);
    expect(lectura.unstructured).toHaveLength(0);
  });

  it("conserva las temáticas y la población tal como constan", () => {
    const [primero] = readLocalizaAssets(atoms).records;
    expect(primero.nombre).toBe("Centro de participación activa de ensayo");
    expect(primero.tematicas.slice(0, 2)).toEqual(["Envejecimiento activo", "Actividad física"]);
    expect(primero.tematicas.length).toBeGreaterThan(2);
    expect(primero.poblacionDestinataria).toContain("Mayores de 64 años");
    expect(primero.estado).toBe("registrado-en-localiza");
  });

  it("no adivina: una fila con otra forma queda como no estructurada, con su motivo", () => {
    const r = parseLocalizaAssetAtom({ id: "x", title: "Recurso libre", content: "Recurso libre\tsolo dos campos" });
    expect("motivo" in r).toBe(true);
    expect(r).toMatchObject({ atomId: "x", motivo: expect.stringContaining("2 campos") });
  });

  it("cuenta por temática declarada, no por palabras del texto", () => {
    const cuentas = new Map(countAssetsByTematica(readLocalizaAssets(atoms).records).map((c) => [c.tematica, c.count]));
    expect(cuentas.size).toBe(15);
    expect(cuentas.get("Bienestar emocional")).toBe(6);
    expect(cuentas.get("Prevención del suicidio")).toBe(1);
  });
});

describe("tabla de correspondencia de temas", () => {
  const observadas = countAssetsByTematica(readLocalizaAssets(atoms).records).map((c) => c.tematica);

  it("cubre todas las temáticas observadas y no repite ninguna", () => {
    const tabla = TOPIC_CORRESPONDENCE.map((e) => e.localizaTematica);
    expect(new Set(tabla).size).toBe(tabla.length);
    for (const t of observadas) expect(tabla).toContain(t);
  });

  it("solo apunta a temas existentes de la papeleta", () => {
    const ids = new Set(THEMATIC_TOPICS.map((t) => t.id));
    for (const e of TOPIC_CORRESPONDENCE) for (const id of e.topicIds) expect(ids.has(id)).toBe(true);
  });

  it("solo es utilizable lo que una persona ha validado, con nombre y fecha", () => {
    for (const e of TOPIC_CORRESPONDENCE) {
      if (e.status === "validada") expect(e.validatedBy).toEqual({ person: "Blas Ramón Hermoso Rico", date: "2026-10-21" });
      else expect(e.validatedBy).toBeNull();
    }
    expect(validatedCorrespondence().map((e) => e.localizaTematica)).toEqual([
      "Alimentación saludable",
      "Actividad física",
      "Bienestar emocional",
      "Salud sexual y reproductiva",
      "Género/identidad",
      "Prevención del suicidio",
      "Naturaleza",
    ]);
  });

  it("Género/identidad corresponde a bienestar emocional y salud sexual, y no a violencia de género", () => {
    const e = TOPIC_CORRESPONDENCE.find((x) => x.localizaTematica === "Género/identidad")!;
    expect([...e.topicIds].sort()).toEqual(["bienestar-emocional", "sexualidad-salud"]);
    expect(e.topicIds).not.toContain("violencia-genero");
  });

  it("las propuestas pendientes no cuentan como cobertura", () => {
    expect(papeletaTopicsWithoutLocalizaTematica()).toEqual([
      "pantallas-redes",
      "sueno-descanso",
      "tabaco-alcohol-drogas",
      "violencia-genero",
      "accidentes",
    ]);
  });
});

describe("Distinción entre recurso y activo identificado participativamente", () => {
  const url = "https://localizasalud.sanidad.gob.es/maparecursos/main/ResourcesSearchDetail.action?id=1234";
  const row = ["Centro", "Descripción", "Cualquiera", "Mayores", "Bienestar emocional", "Municipio", "Localidad", url].join("\t");
  const atom = { id:"a", municipalityId:"m", kind:"asset", title:"Centro", content:row, provenance:{documentId:"d",origin:"localiza-salud"} } as EvidenceAtom;
  const repository = { municipalityId:"m", documents:[{id:"d",municipalityId:"m",kind:"localiza-salud",status:"uploaded"}], assetValidations:[] } as unknown as MunicipalDocumentRepository;
  const input = {atomId:"a",documentId:"d",value:"si" as const,sourceUrl:url,checkedOn:"2026-12-09",declaredBy:"Equipo"};
  const now = "2026-12-09T22:00:00Z";
  it("distingue sí, no y no consta sin inferir por el título", () => {
    const records = readLocalizaAssets([atom, {...atom,id:"b",content:row+"\tParticipativa: Sí"}, {...atom,id:"c",content:row+"\tParticipativa: No"}]).records;
    expect(records.map(r=>r.identificacionParticipativa)).toEqual(["no-consta","si","no"]);
    expect(participationCounts(records)).toEqual({total:3,activos:1,recursos:1,sinConstancia:1});
    expect(readLocalizaAssets([{...atom,content:row+"\tSí"}]).unstructured).toHaveLength(1);
  });
  it("conserva una declaración documental anterior sin convertirla en reconocimiento comunitario", () => {
    const validation={id:"v",documentId:"d",atomIds:["a"],criteria:{title:"Selección expresa",version:"1"},declaredBy:"Equipo",declaredAt:now};
    const [r]=readLocalizaAssets([atom],[validation]).records;
    expect(r.validacion?.criterios).toContain("Selección expresa");
    expect(r.identificacionParticipativa).toBe("no-consta");
  });
  it("coteja individualmente sin mutar el documento ni el átomo; mantiene historial", () => {
    const next=recordParticipationCheck(repository,[atom],input,now);
    expect(next.documents).toBe(repository.documents);
    expect(repository.assetParticipationChecks).toBeUndefined();
    const [r]=readLocalizaAssets([atom],[],next.assetParticipationChecks).records;
    expect(r.identificacionParticipativa).toBe("si");
    expect(r.cotejoParticipativo?.sourceUrl).toBe(url);
    const second=recordParticipationCheck(next,[atom],{...input,value:"no"}, "2026-12-09T22:01:00Z");
    expect(second.assetParticipationChecks).toHaveLength(2);
    expect(readLocalizaAssets([atom],[],second.assetParticipationChecks).records[0].identificacionParticipativa).toBe("no");
  });
  it("conserva la identidad establecida por el cotejo cuando el inventario no trae enlace", () => {
    const withoutLink = { ...atom, content: row.replace(url, "") };
    const next = recordParticipationCheck(repository, [withoutLink], input, now);
    const changedId = { ...input, sourceUrl: url.replace("1234", "9999") };
    expect(() => recordParticipationCheck(next, [withoutLink], changedId, now)).toThrow();
    expect(next.assetParticipationChecks).toHaveLength(1);
  });

  it("rechaza fichas ajenas, enlaces no oficiales y fechas no válidas", () => {
    for(const change of [{sourceUrl:url.replace("1234","9999")},{sourceUrl:"https://example.org/ResourcesSearchDetail.action?id=1234"},{checkedOn:"2026-12-10"},{checkedOn:"2026-02-31"},{documentId:"otro"},{declaredBy:""}]) {
      expect(()=>recordParticipationCheck(repository,[atom],{...input,...change},now)).toThrow();
    }
    expect(localizaResourceId(url)).toBe("1234");
  });
});
