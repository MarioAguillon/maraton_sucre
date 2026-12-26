# Crono · ¼ Maratón Bolívar - Sucre

App para que los colaboradores tomen los tiempos de la 10K y la 6K desde el celular, con o sin señal.

- `npm run dev`: abrir en desarrollo
- `npm test`: reglas de tiempos, alertas y guardado
- `npm run build`: versión instalable
- `npm run build:web`: la deja en `frontend/public/crono`, que sale en maratonbolivarsucre.com/crono/
- `npm run build:muestra`: un solo archivo HTML para enseñarla

Cada persona escoge su lugar una vez y el celular abre siempre su panel: rojo Sucre, azul hidratación, morado organización.

`npm run build` trae la **prueba real**: solo Armando, tiempo de verdad y todo en ese celular. La muestra arranca con corredores inventados y deja pasar a la prueba real.

**Estado:** funciona completa en un solo celular con 80 corredores inventados (`src/datos/ensayo.ts`).
Falta conectarla con Supabase: el servidor fingido está en `src/datos/tienda.ts` (`transporte`).
El km de la Hidratación 1 en `src/carrera.ts` es provisional. Las dos largadas se dan desde Sucre, avisadas por teléfono.
