import express from "express";
import type { Response } from "express";
import cors from "cors";

import { db, sha1, siguienteId } from "./db.js";
import { firmarToken, requiereAuth, requiereRol } from "./auth.js";
import type { RequestAutenticado } from "./auth.js";
import type { Curso, Estudiante, Inscripcion } from "./types.js";
import * as v from "./validacion.js";

export const app = express();

app.use(cors());
app.use(express.json());

/**
 * Las rutas se declaran sin el prefijo /api y el router se monta dos veces
 * (en "/api" y en la raiz). Asi el codigo funciona tanto si la reescritura de
 * Vercel conserva la ruta original como si la recorta.
 */
const router = express.Router();

const MODALIDADES = ["Presencial", "Virtual", "Híbrido"] as const;
const ESTADOS = ["Pendiente", "Confirmada", "Anulada"] as const;

/** Respuesta estandar cuando la validacion falla. */
const error422 = (res: Response, errores: Record<string, string>) =>
  res.status(422).json({ success: false, message: "Revisa los campos marcados", errores });

/* ------------------------------------------------------------------ */
/* AUTENTICACION                                                       */
/* ------------------------------------------------------------------ */

router.post("/auth/login", (req, res) => {
  const errores: v.ErroresValidacion = {};
  const usuario = v.texto(req.body?.usuario, "usuario", 4, 50, errores);
  const password = v.texto(req.body?.password, "password", 6, 60, errores);

  if (Object.keys(errores).length) return error422(res, errores);

  const encontrado = db.usuarios.find((u) => u.usuario === usuario.toLowerCase());

  if (!encontrado || encontrado.password !== sha1(password)) {
    return res.status(401).json({ success: false, message: "Usuario o contraseña incorrectos" });
  }

  const publico = {
    id: encontrado.id,
    usuario: encontrado.usuario,
    nombre: encontrado.nombre,
    rol: encontrado.rol,
  };

  return res.json({ success: true, token: firmarToken(publico), user: publico });
});

router.get("/auth/verify", requiereAuth, (req: RequestAutenticado, res) =>
  res.json({ success: true, user: req.usuario })
);

router.post("/auth/logout", requiereAuth, (_req, res) =>
  res.json({ success: true, message: "Sesion cerrada correctamente" })
);

/* ------------------------------------------------------------------ */
/* CURSOS - entidad principal con CRUD completo                        */
/* ------------------------------------------------------------------ */

/** Valida y normaliza el cuerpo de un curso (POST y PUT). */
function leerCurso(body: unknown): { datos: Omit<Curso, "id">; errores: v.ErroresValidacion } {
  const b = (body ?? {}) as Record<string, unknown>;
  const errores: v.ErroresValidacion = {};

  const datos = {
    nombre: v.texto(b.nombre, "nombre", 5, 150, errores),
    descripcion: v.texto(b.descripcion, "descripcion", 20, 500, errores),
    categoria: v.texto(b.categoria, "categoria", 3, 60, errores),
    modalidad: v.opcion(b.modalidad, "modalidad", MODALIDADES, errores),
    duracionHoras: v.numero(b.duracionHoras, "duracionHoras", 1, 500, errores),
    cupo: v.numero(b.cupo, "cupo", 1, 500, errores),
    precio: v.numero(b.precio, "precio", 0, 100000, errores),
    docente: v.texto(b.docente, "docente", 5, 100, errores),
    fechaInicio: v.fecha(b.fechaInicio, "fechaInicio", errores),
    publicado: Boolean(b.publicado),
  };

  return { datos, errores };
}

// Catalogo publico: la landing muestra cursos sin necesidad de token.
router.get("/cursos/publicos", (_req, res) =>
  res.json({ success: true, cursos: db.cursos.filter((c) => c.publicado) })
);

// GET - cualquier rol autenticado puede visualizar.
router.get("/cursos", requiereAuth, (_req, res) =>
  res.json({ success: true, total: db.cursos.length, cursos: db.cursos })
);

router.get("/cursos/:id", requiereAuth, (req, res) => {
  const curso = db.cursos.find((c) => c.id === Number(req.params.id));
  if (!curso) return res.status(404).json({ success: false, message: "Curso no encontrado" });
  return res.json({ success: true, curso });
});

// POST - solo admin.
router.post("/cursos", requiereAuth, requiereRol("admin"), (req, res) => {
  const { datos, errores } = leerCurso(req.body);
  if (Object.keys(errores).length) return error422(res, errores);

  const curso: Curso = { id: siguienteId(db.cursos), ...datos };
  db.cursos.push(curso);

  return res.status(201).json({ success: true, message: "Curso creado correctamente", curso });
});

// PUT - solo admin.
router.put("/cursos/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const indice = db.cursos.findIndex((c) => c.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ success: false, message: "Curso no encontrado" });

  const { datos, errores } = leerCurso(req.body);
  if (Object.keys(errores).length) return error422(res, errores);

  db.cursos[indice] = { id: db.cursos[indice].id, ...datos };

  return res.json({ success: true, message: "Curso actualizado correctamente", curso: db.cursos[indice] });
});

// DELETE - solo admin. Arrastra las inscripciones asociadas.
router.delete("/cursos/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const id = Number(req.params.id);
  const indice = db.cursos.findIndex((c) => c.id === id);
  if (indice === -1) return res.status(404).json({ success: false, message: "Curso no encontrado" });

  db.cursos.splice(indice, 1);
  db.inscripciones = db.inscripciones.filter((i) => i.cursoId !== id);

  return res.json({ success: true, message: "Curso eliminado correctamente" });
});

/* ------------------------------------------------------------------ */
/* ESTUDIANTES                                                         */
/* ------------------------------------------------------------------ */

function leerEstudiante(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const errores: v.ErroresValidacion = {};

  const datos = {
    nombres: v.texto(b.nombres, "nombres", 3, 100, errores),
    apellidos: v.texto(b.apellidos, "apellidos", 3, 100, errores),
    email: v.email(b.email, "email", errores),
    telefono: v.telefono(b.telefono, "telefono", errores),
    semestre: v.texto(b.semestre, "semestre", 3, 30, errores),
  };

  return { datos, errores };
}

router.get("/estudiantes", requiereAuth, (_req, res) =>
  res.json({ success: true, total: db.estudiantes.length, estudiantes: db.estudiantes })
);

router.post("/estudiantes", requiereAuth, requiereRol("admin"), (req, res) => {
  const { datos, errores } = leerEstudiante(req.body);

  if (db.estudiantes.some((e) => e.email === datos.email)) {
    errores.email = "Ya existe un estudiante con este correo";
  }
  if (Object.keys(errores).length) return error422(res, errores);

  const estudiante: Estudiante = { id: siguienteId(db.estudiantes), ...datos };
  db.estudiantes.push(estudiante);

  return res.status(201).json({ success: true, message: "Estudiante registrado correctamente", estudiante });
});

router.put("/estudiantes/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const id = Number(req.params.id);
  const indice = db.estudiantes.findIndex((e) => e.id === id);
  if (indice === -1) return res.status(404).json({ success: false, message: "Estudiante no encontrado" });

  const { datos, errores } = leerEstudiante(req.body);

  if (db.estudiantes.some((e) => e.email === datos.email && e.id !== id)) {
    errores.email = "Ya existe un estudiante con este correo";
  }
  if (Object.keys(errores).length) return error422(res, errores);

  db.estudiantes[indice] = { id, ...datos };

  return res.json({ success: true, message: "Estudiante actualizado correctamente", estudiante: db.estudiantes[indice] });
});

router.delete("/estudiantes/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const id = Number(req.params.id);
  const indice = db.estudiantes.findIndex((e) => e.id === id);
  if (indice === -1) return res.status(404).json({ success: false, message: "Estudiante no encontrado" });

  db.estudiantes.splice(indice, 1);
  db.inscripciones = db.inscripciones.filter((i) => i.estudianteId !== id);

  return res.json({ success: true, message: "Estudiante eliminado correctamente" });
});

/* ------------------------------------------------------------------ */
/* INSCRIPCIONES                                                       */
/* ------------------------------------------------------------------ */

function leerInscripcion(body: unknown) {
  const b = (body ?? {}) as Record<string, unknown>;
  const errores: v.ErroresValidacion = {};

  const datos = {
    cursoId: v.numero(b.cursoId, "cursoId", 1, Number.MAX_SAFE_INTEGER, errores),
    estudianteId: v.numero(b.estudianteId, "estudianteId", 1, Number.MAX_SAFE_INTEGER, errores),
    fecha: v.fecha(b.fecha, "fecha", errores),
    estado: v.opcion(b.estado, "estado", ESTADOS, errores),
  };

  if (!errores.cursoId && !db.cursos.some((c) => c.id === datos.cursoId)) {
    errores.cursoId = "El curso seleccionado no existe";
  }
  if (!errores.estudianteId && !db.estudiantes.some((e) => e.id === datos.estudianteId)) {
    errores.estudianteId = "El estudiante seleccionado no existe";
  }

  return { datos, errores };
}

router.get("/inscripciones", requiereAuth, (_req, res) =>
  res.json({ success: true, total: db.inscripciones.length, inscripciones: db.inscripciones })
);

router.post("/inscripciones", requiereAuth, requiereRol("admin"), (req, res) => {
  const { datos, errores } = leerInscripcion(req.body);

  const duplicada = db.inscripciones.some(
    (i) => i.cursoId === datos.cursoId && i.estudianteId === datos.estudianteId && i.estado !== "Anulada"
  );
  if (duplicada) errores.estudianteId = "El estudiante ya esta inscrito en este curso";

  const curso = db.cursos.find((c) => c.id === datos.cursoId);
  if (curso) {
    const ocupados = db.inscripciones.filter((i) => i.cursoId === curso.id && i.estado !== "Anulada").length;
    if (ocupados >= curso.cupo) errores.cursoId = "El curso ya alcanzo su cupo maximo";
  }

  if (Object.keys(errores).length) return error422(res, errores);

  const inscripcion: Inscripcion = { id: siguienteId(db.inscripciones), ...datos };
  db.inscripciones.push(inscripcion);

  return res.status(201).json({ success: true, message: "Inscripcion registrada correctamente", inscripcion });
});

router.put("/inscripciones/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const id = Number(req.params.id);
  const indice = db.inscripciones.findIndex((i) => i.id === id);
  if (indice === -1) return res.status(404).json({ success: false, message: "Inscripcion no encontrada" });

  const { datos, errores } = leerInscripcion(req.body);
  if (Object.keys(errores).length) return error422(res, errores);

  db.inscripciones[indice] = { id, ...datos };

  return res.json({ success: true, message: "Inscripcion actualizada correctamente", inscripcion: db.inscripciones[indice] });
});

router.delete("/inscripciones/:id", requiereAuth, requiereRol("admin"), (req, res) => {
  const indice = db.inscripciones.findIndex((i) => i.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ success: false, message: "Inscripcion no encontrada" });

  db.inscripciones.splice(indice, 1);

  return res.json({ success: true, message: "Inscripcion eliminada correctamente" });
});

/* ------------------------------------------------------------------ */

router.use((_req, res) => res.status(404).json({ success: false, message: "Recurso no encontrado" }));

app.use("/api", router);
app.use("/", router);

export default app;
