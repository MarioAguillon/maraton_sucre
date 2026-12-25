# Crono · ¼ Maratón Bolívar - Sucre

App para que los colaboradores tomen los tiempos de la 10K y la 6K desde el celular, con o sin señal.

- `npm run dev`: abrir en desarrollo
- `npm test`: reglas de tiempos, alertas y guardado
- `npm run build`: versión instalable
- `npm run build:muestra`: un solo archivo HTML para enseñarla

La prueba arranca sin largada y una guía amarilla lleva a la persona por los cinco pasos.

**Estado:** funciona completa en un solo celular con 80 corredores inventados (`src/datos/ensayo.ts`).
Falta conectarla con Supabase: el servidor fingido está en `src/datos/tienda.ts` (`transporte`).
El km del Punto 1 en `src/carrera.ts` es provisional. Las dos largadas se dan desde Sucre, avisadas por teléfono.
