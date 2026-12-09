import { describe,it,expect } from "vitest";
import { parseLocalizaDetailText } from "../src/application/localiza-assets/localizaDetailText";

describe("Lector de ficha pública Localiza Salud",()=>{
 const head="Nombre del Recurso: Centro de ensayo\nDatos\nDescripción del recurso: Descripción";
 it("no traslada el sí de la actividad al recurso",()=>{
  expect(parseLocalizaDetailText(head+"\nHa sido identificado de forma participativa: NO\nDatos\nActividad: Taller\nHa sido identificado de forma participativa: Si\nDatos\nActividad: Grupo\nHa sido identificado de forma participativa: No")).toEqual({
   nombre:"Centro de ensayo",identificacion_participativa:"no",
   actividades:[{nombre:"Taller",identificacion_participativa:"si",orden_en_ficha:1},{nombre:"Grupo",identificacion_participativa:"no",orden_en_ficha:2}]
  });
 });
 it("distingue ausencia del campo y participación ciudadana",()=>{
  const data=parseLocalizaDetailText(head+"\nActividad: Taller\nParticipación ciudadana: Sí");
  expect(data.identificacion_participativa).toBe("no-consta");
  expect(data.actividades[0].identificacion_participativa).toBe("no-consta");
 });
 it("reconoce sí con tilde y texto tabular",()=>{
  expect(parseLocalizaDetailText(head+"\n\tHa sido identificado de forma participativa: SÍ").identificacion_participativa).toBe("si");
 });
 it("falla explícitamente ante páginas de error, casillas múltiples o valor desconocido",()=>{
  expect(()=>parseLocalizaDetailText("Error de acceso")).toThrow();
  expect(()=>parseLocalizaDetailText(head+"\nHa sido identificado de forma participativa: si\nHa sido identificado de forma participativa: no")).toThrow();
  expect(()=>parseLocalizaDetailText(head+"\nHa sido identificado de forma participativa: 1")).toThrow();
 });
});
