# Capital ? Portfolio Manager

Aplicaci?n de demostraci?n en espa?ol para visualizar una cartera de inversi?n personal. **Todos los importes, activos, operaciones e ?ndices son sint?ticos** y no constituyen asesoramiento financiero.

## Inicio

Requisitos: Node.js 20.9 o superior y npm.

```bash
npm install
npm run dev
```

Abrir http://localhost:3000. La aplicaci?n no necesita credenciales ni conexi?n a una base de datos. La selecci?n CSV de DEGIRO es una interfaz preliminar: no lee, guarda ni env?a el archivo.

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

Next.js permite desplegar el proyecto en Vercel sin configuraci?n adicional. `.env.example` documenta las variables reservadas para una integraci?n futura con Supabase; no existe conexi?n activa. No introducir secretos en variables p?blicas ni subir extractos o datos personales.

Consulta [arquitectura](docs/arquitectura.md), [metodolog?a](docs/metodologia.md) y [hoja de ruta](docs/hoja-de-ruta.md).
