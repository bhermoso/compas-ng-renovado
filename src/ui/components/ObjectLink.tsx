import { Fragment, useContext, type ReactNode } from "react";
import { ObjectLinkContext, PROFILE_PIECE, type ObjectTarget } from "../navigation/objectLinks";

/** Mención que lleva a su objeto (CONTRACT-INTERNAL-LINKS). Sin navegador disponible, se muestra como texto. */
export function ObjectLink({ to, children, className }: { to: ObjectTarget; children: ReactNode; className?: string }) {
  const open = useContext(ObjectLinkContext);
  if (!open) return <>{children}</>;
  return <button type="button" className={`object-link${className ? ` ${className}` : ""}`} onClick={() => open(to)}>{children}</button>;
}

/** Texto en el que cada C*n* y R*n* lleva a esa pieza del Perfil. */
export function LinkedProfileText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(PROFILE_PIECE)) {
    parts.push(text.slice(last, m.index));
    parts.push(<ObjectLink key={m.index} to={{ kind: "profile-piece", id: m[1] }}>{m[1]}</ObjectLink>);
    last = m.index! + m[1].length;
  }
  parts.push(text.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
}
