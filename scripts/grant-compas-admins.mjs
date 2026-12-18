// Administradores generales de COMPÁS (colección compas_admins), decisión del responsable
// (18/12/2026): blasr.hermoso.sspa@gmail.com y blas.hermoso@gmail.com.
// Las reglas de Firestore impiden escribir compas_admins desde la aplicación: solo la
// credencial de servicio del proyecto puede hacerlo.
// COMPAS_ADMINS: lista separada por «;» de cuentas; cada cuenta, sus direcciones separadas
// por «|» (la primera es la que se registra; las demás son direcciones de la misma cuenta de
// Google, que Firebase identifica con un único usuario). Solo da de alta cuentas que han
// iniciado sesión alguna vez en COMPÁS. No retira a nadie.
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

const accounts = (process.env.COMPAS_ADMINS ?? "").split(";").map(a => a.split("|").map(e => e.trim().toLowerCase()).filter(Boolean)).filter(a => a.length);
if (!accounts.length) throw new Error("COMPAS_ADMINS vacío");
initializeApp({ credential: applicationDefault(), projectId: "compas-98dd7" });
const auth = getAuth();
const db = getFirestore();
let failed = false;
for (const addresses of accounts) {
  const [label] = addresses;
  let user;
  let lookupError;
  for (const email of addresses) {
    user = await auth.getUserByEmail(email).catch(error => {
      // Solo «no existe» significa que la cuenta no ha entrado nunca; cualquier otro error se informa.
      if (error.code !== "auth/user-not-found") lookupError = error;
      return undefined;
    });
    if (user) break;
  }
  if (!user) {
    failed = true;
    console.log(lookupError
      ? `${label}: NO dado de alta · error al consultar Authentication: ${lookupError.code ?? ""} ${lookupError.message}`
      : `${label}: NO dado de alta · no ha iniciado sesión nunca en COMPÁS con ${addresses.join(" ni ")}`);
    continue;
  }
  try {
    const ref = db.doc(`compas_admins/${user.uid}`);
    const before = await ref.get();
    await ref.set({ active: true, email: label, grantedAt: FieldValue.serverTimestamp(), grantedBy: "grant-compas-admins" }, { merge: true });
    console.log(`${label}: ${before.exists ? "ya era administradora; activa" : "dada de alta"} · uid ${user.uid} · correo en Authentication ${user.email}`);
  } catch (error) {
    failed = true;
    console.log(`${label}: NO dado de alta · ${error.code ?? ""} ${error.message}`);
  }
}
const all = await db.collection("compas_admins").get().catch(() => undefined);
if (all) console.log(`compas_admins: ${all.docs.map(d => `${d.data().email ?? d.id} (${d.data().active ? "activa" : "inactiva"})`).join(", ")}`);
if (failed) process.exitCode = 1;
