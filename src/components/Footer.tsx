import Marca from "./Marca";

/** Pie institucional con datos de contacto e informacion legal. */
export default function Footer() {
  return (
    <footer className="pie" id="contacto">
      <div className="contenedor">
        <div className="pie__rejilla">
          <div>
            <Marca />
            <p style={{ marginTop: "0.9rem", maxWidth: "40ch", fontSize: "0.93rem" }}>
              Formacion tecnica y tecnologica en Cochabamba. Administramos cursos, estudiantes e
              inscripciones en una sola plataforma.
            </p>
          </div>

          <div>
            <h3>Contacto</h3>
            <a href="mailto:informes@educampus.edu.bo">informes@educampus.edu.bo</a>
            <a href="tel:+59144123456">+591 4 412 3456</a>
            <address style={{ fontStyle: "normal", fontSize: "0.92rem", paddingTop: "0.22rem" }}>
              Av. General Achá #1234, Cochabamba, Bolivia
            </address>
          </div>

          <div>
            <h3>Horarios</h3>
            <p style={{ fontSize: "0.92rem", margin: 0 }}>Lunes a viernes: 08:00 - 20:00</p>
            <p style={{ fontSize: "0.92rem", margin: 0 }}>Sabados: 08:00 - 13:00</p>
          </div>
        </div>

        <div className="pie__legal">
          © {new Date().getFullYear()} EduCampus · Proyecto final de Tecnologias Web II (SIS-215) ·
          Eduardo Marin Espinoza
        </div>
      </div>
    </footer>
  );
}
