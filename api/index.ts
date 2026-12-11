/**
 * Punto de entrada de la funcion serverless en Vercel.
 * vercel.json reescribe todo /api/* hacia este archivo y Express se encarga
 * del enrutamiento interno, de modo que el mismo codigo corre en local y en la nube.
 */
import app from "./_lib/app.js";

export default app;
