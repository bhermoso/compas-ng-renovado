import { createContext, useContext } from "react";

/** Nombre de la persona con sesión iniciada, para rellenar de partida los campos de autoría (13/12/2026). */
export const AuthorNameContext = createContext("");
export const useAuthorName = () => useContext(AuthorNameContext);
