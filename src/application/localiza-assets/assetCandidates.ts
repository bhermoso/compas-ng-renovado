/**
 * Registro de candidatos pendientes de alta en Localiza Salud
 * (CONTRACT-ASSET-CAPACITY §3; Art. 9 y 9 bis del contrato metodológico).
 *
 * Un candidato es un recurso que una fuente del expediente señala y que no
 * consta en Localiza Salud, o cuya coincidencia con un registro de Localiza no
 * se ha declarado. Nace pendiente y no cuenta en la lectura de activos. Cada
 * cambio de estado lo declara una persona, con fecha; COMPÁS no infiere
 * coincidencias.
 */

export type AssetCandidateStatus = "pendiente" | "coincide" | "descartado";

export const ASSET_CANDIDATE_STATUS_LABEL: Record<AssetCandidateStatus, string> = {
  pendiente: "Pendiente de reconciliación",
  coincide: "Coincide con un registro de Localiza Salud",
  descartado: "Descartado",
};

export interface AssetCandidateEvent {
  status: AssetCandidateStatus;
  by: string;
  at: string;
  /** Registro de Localiza con el que se declara la coincidencia. */
  localizaRecord?: { atomId: string; nombre: string };
  /** Motivo del descarte. */
  reason?: string;
}

export interface AssetCandidate {
  id: string;
  municipalityId: string;
  name: string;
  description?: string;
  /** Documento del expediente que lo señala y dónde (página, fila, apartado). */
  origin: { documentId: string; documentTitle: string; locator?: string };
  status: AssetCandidateStatus;
  localizaRecord?: { atomId: string; nombre: string };
  discardReason?: string;
  /** Historial completo: la carga y cada decisión. */
  history: AssetCandidateEvent[];
}

export interface CandidateRow {
  name: string;
  description?: string;
  locator?: string;
}

/**
 * Filas de una tabla pegada o exportada: nombre, descripción y localizador, por
 * ese orden, separados por tabulador, punto y coma o coma. Una primera fila cuya
 * primera celda es «nombre» se toma como cabecera. No se interpreta nada más.
 */
export function parseCandidateRows(text: string): CandidateRow[] {
  // Detectar el delimitador en la primera fila lógica no vacía, sin contar
  // separadores dentro de campos entrecomillados.
  const source = text.replace(/^\uFEFF/, "").trimStart();
  if (!source.trim()) return [];
  const counts: Record<string, number> = { "\t": 0, ";": 0, ",": 0 };
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '"') {
      if (quoted && source[i + 1] === '"') { i++; continue; }
      quoted = !quoted;
    } else if (!quoted) {
      if (ch === "\n" || ch === "\r") break;
      if (ch in counts) counts[ch]++;
    }
  }
  const separator = ["\t", ";", ","].sort((a, b) => counts[b] - counts[a])[0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  quoted = false;
  let closed = false;
  const finishCell = () => { row.push(cell.trim()); cell = ""; closed = false; };
  const finishRow = () => {
    finishCell();
    if (row.some(Boolean)) {
      if (row.length > 3) throw new Error("La tabla contiene más de tres columnas. Revisa el separador y las comillas.");
      rows.push(row);
    }
    row = [];
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') { cell += '"'; i++; }
        else { quoted = false; closed = true; }
      } else cell += ch;
      continue;
    }
    if (ch === separator) finishCell();
    else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && source[i + 1] === "\n") i++;
      finishRow();
    } else if (closed) {
      if (!/\s/.test(ch)) throw new Error("Hay texto después de un campo entrecomillado. Revisa la tabla.");
    } else if (ch === '"' && !cell.trim()) { cell = ""; quoted = true; }
    else cell += ch;
  }
  if (quoted) throw new Error("La tabla contiene un campo entrecomillado sin cerrar.");
  finishRow();
  if (!rows.length) return [];
  const body = /^nombre$/i.test(rows[0][0] ?? "") ? rows.slice(1) : rows;
  return body.filter(cells => cells[0]).map(([name, description, locator]) => ({
    name,
    ...(description ? { description } : {}),
    ...(locator ? { locator } : {}),
  }));
}

const key = (name: string, locator?: string) =>
  `${name.toLocaleLowerCase("es").replace(/\s+/g, " ").trim()}\u0000${(locator ?? "").trim()}`;

/**
 * Candidatos nuevos desde filas, todos pendientes. Se omiten las filas que ya
 * constan para el mismo documento con el mismo nombre y localizador.
 */
export function createCandidates(input: {
  municipalityId: string;
  origin: { documentId: string; documentTitle: string };
  rows: readonly CandidateRow[];
  existing: readonly AssetCandidate[];
  by: string;
  now?: string;
}): { created: AssetCandidate[]; skipped: number } {
  const by = input.by.trim();
  if (!by) throw new Error("Indica quién carga los candidatos.");
  if (!input.origin.documentId) throw new Error("Cada candidato necesita el documento del expediente que lo señala.");
  const missingLocator = input.rows.find(row => row.name.trim() && !row.locator?.trim());
  if (missingLocator) throw new Error(`Indica el localizador documental de «${missingLocator.name}» (página, fila o apartado). No se ha cargado ningún candidato.`);
  const now = input.now ?? new Date().toISOString();
  const seen = new Set(input.existing
    .filter(c => c.municipalityId === input.municipalityId && c.origin.documentId === input.origin.documentId)
    .map(c => key(c.name, c.origin.locator)));
  const created: AssetCandidate[] = [];
  let skipped = 0;
  input.rows.forEach((row, index) => {
    const k = key(row.name, row.locator);
    if (!row.name.trim() || seen.has(k)) { skipped += 1; return; }
    seen.add(k);
    created.push({
      id: `candidato-${input.municipalityId}-${now}-${index}`,
      municipalityId: input.municipalityId,
      name: row.name.trim(),
      ...(row.description ? { description: row.description } : {}),
      origin: { ...input.origin, locator: row.locator!.trim() },
      status: "pendiente",
      history: [{ status: "pendiente", by, at: now }],
    });
  });
  return { created, skipped };
}

function decide(candidate: AssetCandidate, event: AssetCandidateEvent): AssetCandidate {
  if (!event.by.trim()) throw new Error("Indica quién toma la decisión.");
  const { localizaRecord: _record, discardReason: _reason, ...rest } = candidate;
  void _record; void _reason;
  return {
    ...rest,
    status: event.status,
    ...(event.localizaRecord ? { localizaRecord: event.localizaRecord } : {}),
    ...(event.reason ? { discardReason: event.reason } : {}),
    history: [...candidate.history, event],
  };
}

/** Coincidencia declarada por una persona con un registro de Localiza Salud. */
export function declareMatch(candidate: AssetCandidate, record: { atomId: string; nombre: string }, by: string, now = new Date().toISOString()): AssetCandidate {
  if (!record.atomId) throw new Error("Elige el registro de Localiza Salud con el que coincide.");
  return decide(candidate, { status: "coincide", by: by.trim(), at: now, localizaRecord: record });
}

/** Descarte con motivo: ya no existe, no es un recurso para la salud, duplicado… */
export function discardCandidate(candidate: AssetCandidate, reason: string, by: string, now = new Date().toISOString()): AssetCandidate {
  if (!reason.trim()) throw new Error("Indica el motivo del descarte.");
  return decide(candidate, { status: "descartado", by: by.trim(), at: now, reason: reason.trim() });
}

/** Toda decisión es reversible: el candidato vuelve a pendiente y el historial lo conserva. */
export function reopenCandidate(candidate: AssetCandidate, by: string, now = new Date().toISOString()): AssetCandidate {
  return decide(candidate, { status: "pendiente", by: by.trim(), at: now });
}

export function candidateCounts(candidates: readonly AssetCandidate[]): Record<AssetCandidateStatus, number> {
  const counts: Record<AssetCandidateStatus, number> = { pendiente: 0, coincide: 0, descartado: 0 };
  for (const candidate of candidates) counts[candidate.status] += 1;
  return counts;
}
