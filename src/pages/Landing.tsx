import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import LayoutPublico from "../components/LayoutPublico";
import Seo from "../components/Seo";
import Cargador from "../components/Cargador";
import Aviso from "../components/Aviso";
import TarjetaCurso from "../components/TarjetaCurso";
import ilustracion from "../assets/hero.svg";
import aula from "../assets/aula.svg";
import laboratorio from "../assets/laboratorio.svg";
import biblioteca from "../assets/biblioteca.svg";
import { listarCursosPublicos } from "../services/cursoService";
import { normalizarError } from "../services/http";
import type { Curso } from "../types";

const BENEFICIOS = [
  {
    icono: "◎",
    titulo: "Formacion con enfoque practico",
    texto:
      "Cada curso se construye sobre proyectos reales: el estudiante entrega un producto funcional al finalizar el modulo.",
  },
  {
    icono: "◳",
    titulo: "Modalidades flexibles",
    texto:
      "Clases presenciales, virtuales o hibridas para que puedas estudiar sin abandonar tu trabajo o tu carrera universitaria.",
  },
  {
    icono: "✓",
    titulo: "Certificacion avalada",
    texto:
      "Al aprobar recibes un certificado digital verificable, emitido por el Instituto Tecnologico y validado por nuestros convenios.",
  },
  {
    icono: "◍",
    titulo: "Docentes en ejercicio",
    texto:
      "Nuestro plantel combina docencia con trabajo activo en la industria del software, los datos y la infraestructura de red.",
  },
];

const INSTALACIONES = [
  {
    imagen: aula,
    titulo: "Aulas equipadas",
    texto:
      "Doce aulas con proyector, pizarra interactiva y capacidad para treinta estudiantes, distribuidas en dos bloques.",
    alt: "Aula de clases del instituto con pizarra digital, escritorios para estudiantes y un docente al frente",
  },
  {
    imagen: laboratorio,
    titulo: "Laboratorios de computo",
    texto:
      "Equipos actualizados con los entornos de desarrollo, servidores de practica y conexion dedicada de alta velocidad.",
    alt: "Laboratorio de computo con dos estaciones de trabajo mostrando codigo y resultados de pruebas en pantalla",
  },
  {
    imagen: biblioteca,
    titulo: "Biblioteca y sala de estudio",
    texto:
      "Acervo tecnico especializado, acceso a bases de datos academicas y espacios de trabajo individual y grupal.",
    alt: "Biblioteca del instituto con estanterias de libros tecnicos y una mesa de lectura ocupada por un estudiante",
  },
];

const PASOS = [
  { titulo: "Elige tu curso", texto: "Explora el catalogo publico y revisa modalidad, carga horaria, cupos e inversion." },
  { titulo: "Registra tus datos", texto: "El area academica valida tu informacion y reserva tu lugar en el grupo." },
  { titulo: "Confirma la inscripcion", texto: "Recibes la confirmacion y el cronograma oficial del modulo que elegiste." },
  { titulo: "Inicia clases", texto: "Accedes al aula, al material de apoyo y al seguimiento continuo de tu docente." },
];

/** Pagina publica de presentacion del instituto. */
export default function Landing() {
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarCursosPublicos()
      .then(setCursos)
      .catch((e) => setError(normalizarError(e).mensaje))
      .finally(() => setCargando(false));
  }, []);

  const horasTotales = cursos.reduce((suma, c) => suma + c.duracionHoras, 0);
  const cuposTotales = cursos.reduce((suma, c) => suma + c.cupo, 0);

  return (
    <LayoutPublico>
      <Seo
        titulo="Formacion tecnica y tecnologica"
        descripcion="EduCampus es la plataforma del Instituto Tecnologico para administrar cursos, estudiantes e inscripciones. Revisa el catalogo, las modalidades y los requisitos de admision."
        ruta="/"
      />

      {/* Seccion 1: presentacion */}
      <section className="hero" aria-labelledby="titulo-hero">
        <div className="contenedor hero__rejilla">
          <div>
            <span className="hero__kicker">Gestion academica integral</span>
            <h1 id="titulo-hero">Cursos tecnicos que se administran de principio a fin</h1>
            <p className="hero__texto">
              EduCampus centraliza el catalogo academico, el registro de estudiantes y el control de
              inscripciones del Instituto Tecnologico. Una sola plataforma para el area academica y
              para quienes quieren seguir formandose.
            </p>

            <div className="hero__acciones">
              <a className="boton boton--primario" href="#cursos">
                Ver catalogo de cursos
              </a>
              <Link className="boton boton--fantasma" to="/login">
                Acceder a la plataforma
              </Link>
            </div>

            <dl className="hero__metricas">
              <div className="hero__metrica">
                <dt className="visualmente-oculto">Cursos publicados</dt>
                <dd style={{ margin: 0 }}>
                  <strong>{cursos.length}</strong>
                  <span>Cursos publicados</span>
                </dd>
              </div>
              <div className="hero__metrica">
                <dt className="visualmente-oculto">Horas academicas</dt>
                <dd style={{ margin: 0 }}>
                  <strong>{horasTotales}</strong>
                  <span>Horas academicas</span>
                </dd>
              </div>
              <div className="hero__metrica">
                <dt className="visualmente-oculto">Cupos disponibles</dt>
                <dd style={{ margin: 0 }}>
                  <strong>{cuposTotales}</strong>
                  <span>Cupos por gestion</span>
                </dd>
              </div>
            </dl>
          </div>

          <img
            className="hero__ilustracion"
            src={ilustracion}
            width={520}
            height={420}
            alt="Ilustracion del panel de gestion academica de EduCampus con tarjetas de cursos y estadisticas de inscripcion"
          />
        </div>
      </section>

      {/* Seccion 2: beneficios */}
      <section className="seccion seccion--alterna" id="beneficios" aria-labelledby="titulo-beneficios">
        <div className="contenedor">
          <header className="seccion__encabezado">
            <p className="seccion__eyebrow">Por que EduCampus</p>
            <h2 id="titulo-beneficios">Una institucion enfocada en resultados verificables</h2>
            <p className="seccion__texto">
              Acompanamos al estudiante desde la inscripcion hasta la certificacion con procesos
              academicos claros y trazables.
            </p>
          </header>

          <div className="rejilla rejilla--4">
            {BENEFICIOS.map((b) => (
              <article className="tarjeta beneficio" key={b.titulo}>
                <div className="tarjeta__cuerpo">
                  <div className="beneficio__icono" aria-hidden="true">
                    {b.icono}
                  </div>
                  <h3>{b.titulo}</h3>
                  <p>{b.texto}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seccion 3: instalaciones */}
      <section className="seccion" id="instalaciones" aria-labelledby="titulo-instalaciones">
        <div className="contenedor">
          <header className="seccion__encabezado">
            <p className="seccion__eyebrow">Infraestructura</p>
            <h2 id="titulo-instalaciones">Espacios pensados para aprender haciendo</h2>
            <p className="seccion__texto">
              Nuestra sede en Cochabamba combina aulas, laboratorios y espacios de estudio
              disponibles para todos los estudiantes matriculados.
            </p>
          </header>

          <div className="rejilla rejilla--3">
            {INSTALACIONES.map((instalacion) => (
              <article className="tarjeta instalacion" key={instalacion.titulo}>
                <img src={instalacion.imagen} width={400} height={260} alt={instalacion.alt} loading="lazy" />
                <div className="instalacion__cuerpo">
                  <h3>{instalacion.titulo}</h3>
                  <p>{instalacion.texto}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seccion 4: catalogo consumido desde la API */}
      <section className="seccion" id="cursos" aria-labelledby="titulo-cursos">
        <div className="contenedor">
          <header className="seccion__encabezado">
            <p className="seccion__eyebrow">Oferta academica</p>
            <h2 id="titulo-cursos">Cursos disponibles esta gestion</h2>
            <p className="seccion__texto">
              Este listado se obtiene en tiempo real desde la API REST del sistema mediante una
              peticion GET al endpoint publico de cursos.
            </p>
          </header>

          {cargando && <Cargador texto="Cargando cursos..." />}
          {error && <Aviso tipo="error">{error}</Aviso>}

          {!cargando && !error && (
            <div className="rejilla rejilla--3">
              {cursos.map((curso) => (
                <TarjetaCurso key={curso.id} curso={curso} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seccion 5: proceso de inscripcion */}
      <section className="seccion seccion--alterna" id="proceso" aria-labelledby="titulo-proceso">
        <div className="contenedor">
          <header className="seccion__encabezado">
            <p className="seccion__eyebrow">Admision</p>
            <h2 id="titulo-proceso">Como inscribirte en cuatro pasos</h2>
          </header>

          <ol className="rejilla rejilla--4" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {PASOS.map((paso, indice) => (
              <li className="paso" key={paso.titulo}>
                <span className="paso__numero" aria-hidden="true">
                  {indice + 1}
                </span>
                <div>
                  <h3>{paso.titulo}</h3>
                  <p>{paso.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-cta">
        <div className="contenedor">
          <div className="cta">
            <div>
              <h2 id="titulo-cta">Ingresa a la plataforma academica</h2>
              <p>Administra cursos e inscripciones o consulta el catalogo con tu cuenta institucional.</p>
            </div>
            <Link to="/login" className="boton boton--secundario">
              Iniciar sesion
            </Link>
          </div>
        </div>
      </section>
    </LayoutPublico>
  );
}
