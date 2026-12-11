import Modal from "./Modal";

interface Props {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  procesando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

/** Confirmacion previa a una accion destructiva (DELETE). */
export default function ConfirmarDialogo({ abierto, titulo, mensaje, procesando, onConfirmar, onCancelar }: Props) {
  return (
    <Modal
      abierto={abierto}
      titulo={titulo}
      onCerrar={onCancelar}
      pie={
        <>
          <button type="button" className="boton boton--secundario" onClick={onCancelar} disabled={procesando}>
            Cancelar
          </button>
          <button type="button" className="boton boton--peligro" onClick={onConfirmar} disabled={procesando}>
            {procesando ? "Eliminando..." : "Si, eliminar"}
          </button>
        </>
      }
    >
      <p style={{ margin: 0 }}>{mensaje}</p>
    </Modal>
  );
}
