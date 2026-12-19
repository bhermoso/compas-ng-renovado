import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import ts from "typescript";

// VISUAL-CONTRACT §17: todo botón de consulta, decisión o borrado lleva su tipo.
function expectedKind(text: string): string | null {
  if (/^(Eliminar|Borrar|Quitar|Retirar|Descartar)\b/.test(text)) return "borrado";
  if (/^(Validar|Aceptar|Confirmar|Restaurar)\b/.test(text)) return "decision";
  if (/^Registrar\b/.test(text) && /(validaci|aprobaci|decisi|y validar|conciliaci|hitos confirmados)/i.test(text)) return "decision";
  if (/^(Ver|Abrir|Descargar|Consultar|Exportar|Imprimir)\b/.test(text)) return "consulta";
  if (/^(Guardar|Registrar|Generar)\b/.test(text)) return "edicion";
  return null;
}

function buttonText(node: ts.JsxElement): string {
  let text = "";
  const walk = (child: ts.Node): void => {
    if (ts.isJsxText(child) || ts.isStringLiteral(child) || ts.isNoSubstitutionTemplateLiteral(child)) text += child.text;
    else if (ts.isConditionalExpression(child)) walk(child.whenTrue);
    else ts.forEachChild(child, walk);
  };
  node.children.forEach(walk);
  return text.replace(/\s+/g, " ").trim();
}

describe("botones por tipo de acción", () => {
  it("cada botón de consulta, decisión o borrado lleva su clase", () => {
    const files = execSync("git ls-files \"src/**/*.tsx\"").toString().trim().split("\n");
    const missing: string[] = [];
    for (const file of files) {
      const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const visit = (node: ts.Node): void => {
        if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === "button") {
          const kind = expectedKind(buttonText(node));
          const className = node.openingElement.attributes.properties
            .find(p => ts.isJsxAttribute(p) && p.name.getText() === "className")?.getText() ?? "";
          if (kind && !className.includes(`accion--${kind}`)) {
            const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
            missing.push(`${file}:${line} ${buttonText(node).slice(0, 40)} → ${kind}`);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(source);
    }
    expect(missing).toEqual([]);
  });
});
