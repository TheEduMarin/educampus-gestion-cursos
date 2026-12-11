/**
 * Servidor de desarrollo local (npm run dev:api).
 * Levanta la misma aplicacion Express que Vercel ejecuta como funcion serverless.
 */
import app from "./_lib/app.js";

const PUERTO = Number(process.env.PORT ?? 3001);

app.listen(PUERTO, () => {
  console.log(`API de Gestion de Cursos escuchando en http://localhost:${PUERTO}/api`);
});
