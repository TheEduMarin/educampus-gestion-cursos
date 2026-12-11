import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import type { Rol, UsuarioPublico } from "./types.js";

export const JWT_SECRET = process.env.JWT_SECRET ?? "sis215-proyecto-final-eduardo-marin-2026";
export const JWT_EXPIRA_EN = "2h";
export const JWT_ISSUER = "api-gestion-cursos";

export interface PayloadJWT {
  user: UsuarioPublico;
}

/** Firma un token HS256 con los datos publicos del usuario. */
export function firmarToken(user: UsuarioPublico): string {
  return jwt.sign({ user } satisfies PayloadJWT, JWT_SECRET, {
    expiresIn: JWT_EXPIRA_EN,
    issuer: JWT_ISSUER,
  });
}

export interface RequestAutenticado extends Request {
  usuario?: UsuarioPublico;
}

/** Middleware: exige un Bearer token valido y expone req.usuario. */
export function requiereAuth(req: RequestAutenticado, res: Response, next: NextFunction) {
  const cabecera = req.headers.authorization ?? "";

  if (!cabecera.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Token requerido" });
  }

  try {
    const payload = jwt.verify(cabecera.slice(7), JWT_SECRET, { issuer: JWT_ISSUER }) as PayloadJWT;
    req.usuario = payload.user;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Token invalido o expirado" });
  }
}

/** Middleware: restringe la ruta a los roles indicados. */
export function requiereRol(...roles: Rol[]) {
  return (req: RequestAutenticado, res: Response, next: NextFunction) => {
    if (!req.usuario) {
      return res.status(401).json({ success: false, message: "Sesion no iniciada" });
    }
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({
        success: false,
        message: "Tu rol no tiene permiso para realizar esta accion",
      });
    }
    return next();
  };
}
