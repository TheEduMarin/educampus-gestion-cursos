import Etiqueta from "./Etiqueta";
import { formatearBs, formatearFecha } from "../utils/formato";
import type { Curso } from "../types";

/** Tarjeta de presentacion de un curso, usada en la landing y en el catalogo. */
export default function TarjetaCurso({ curso }: { curso: Curso }) {
  return (
    <article className="tarjeta tarjeta-curso">
      <div className="tarjeta-curso__banda" aria-hidden="true" />
      <div className="tarjeta-curso__cuerpo">
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.6rem" }}>
          <Etiqueta variante="neutra">{curso.modalidad}</Etiqueta>
          <Etiqueta variante="aviso">{curso.categoria}</Etiqueta>
        </div>

        <h3 className="tarjeta-curso__titulo">{curso.nombre}</h3>
        <p className="tarjeta-curso__texto">{curso.descripcion}</p>

        <dl style={{ display: "grid", gap: "0.2rem", margin: "1rem 0 0", fontSize: "0.88rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <dt style={{ color: "var(--texto-suave)" }}>Docente</dt>
            <dd style={{ margin: 0, fontWeight: 600, textAlign: "right" }}>{curso.docente}</dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <dt style={{ color: "var(--texto-suave)" }}>Duracion</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{curso.duracionHoras} horas</dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <dt style={{ color: "var(--texto-suave)" }}>Inicio</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{formatearFecha(curso.fechaInicio)}</dd>
          </div>
        </dl>

        <div className="tarjeta-curso__pie">
          <span className="tarjeta-curso__precio">{formatearBs(curso.precio)}</span>
          <span style={{ fontSize: "0.85rem", color: "var(--texto-suave)" }}>{curso.cupo} cupos</span>
        </div>
      </div>
    </article>
  );
}
