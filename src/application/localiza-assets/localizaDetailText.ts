/** Lector de texto visible de la ficha pública en español.
 * No usa el filtro de búsqueda ni deduce reconocimiento por temas, nombres o
 * participación ciudadana. Si cambia la estructura, falla de forma explícita.
 * Los bloques se corresponden con la ficha y las actividades, no con activos únicos.
 */
export type DetailParticipation = "si" | "no" | "no-consta";
export interface DetailActivity {
  nombre: string;
  identificacion_participativa: DetailParticipation;
  /** Posición de la actividad en la ficha consultada; no es un ID estable. */
  orden_en_ficha: number;
}
export interface ResourceDetailReading {
  nombre: string;
  identificacion_participativa: DetailParticipation;
  actividades: DetailActivity[];
}

function status(lines: readonly string[]): DetailParticipation {
  const values = lines.flatMap(line => {
    const m = /^Ha sido identificado de forma participativa\s*[:.]\s*(.*?)\s*$/i.exec(line);
    if (!m) return [];
    const value = m[1].normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
    if (value === "si" || value === "no") return [value];
    if (value === "" || value === "sin dato." || value === "sin dato" || value === "no consta") return ["no-consta"];
    throw new Error("Valor participativo no reconocido; revisar la ficha.");
  });
  if (values.length > 1) throw new Error("Hay más de una casilla en un mismo bloque; revisar la estructura.");
  return (values[0] ?? "no-consta") as DetailParticipation;
}

export function parseLocalizaDetailText(text: string): ResourceDetailReading {
  const lines = text.split(/\r?\n/).map(line => line.replace(/^[\s|]+|[\s|]+$/g,"")).filter(Boolean);
  const headers = lines.flatMap((line,index)=>/^Nombre del Recurso\s*:\s*\S/i.test(line)?[index]:[]);
  if(headers.length!==1) throw new Error("No se reconoce una única ficha pública de recurso.");
  const name = lines[headers[0]].replace(/^Nombre del Recurso\s*:\s*/i,"").trim();
  const body = lines.slice(headers[0]+1);
  const starts = body.flatMap((line,index)=>/^Actividad\s*:\s*\S/i.test(line)?[index]:[]);
  const resource = body.slice(0,starts[0]??body.length);
  if(!resource.some(line=>/^Descripción del recurso\s*:/i.test(line)))
    throw new Error("No se reconoce el bloque descriptivo del recurso.");
  const activities = starts.map((start,i)=>({
    nombre:body[start].replace(/^Actividad\s*:\s*/i,"").trim(),
    identificacion_participativa:status(body.slice(start+1,starts[i+1]??body.length)),
    orden_en_ficha:i+1,
  }));
  return {nombre:name,identificacion_participativa:status(resource),actividades:activities};
}
