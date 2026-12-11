/** Indicador de carga accesible, anunciado por lectores de pantalla. */
export default function Cargador({ texto = "Cargando informacion..." }: { texto?: string }) {
  return (
    <div className="cargador" role="status" aria-live="polite">
      <span className="cargador__aro" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}
