# Instrucciones permanentes

- La especificación maestra es [docs/PORTFOLIO_MANAGER_CODEX.md](docs/PORTFOLIO_MANAGER_CODEX.md). Léela íntegramente y sigue sus prioridades y criterios de aceptación en futuras sesiones.
- Persistencia multibróker: sigue [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) y conserva migraciones aditivas versionadas; no aplicar en producción sin autorización específica ni incluir extractos reales.
- Antes de entregar ejecuta `npm test`, `npm run lint`, `npm run typecheck` y `npm run build`. No hagas commit, push ni despliegue sin indicación.

- La aplicaci?n y su documentaci?n se redactan en espa?ol. El repositorio es p?blico: no incluir datos personales, extractos, CSV reales, credenciales ni secretos.
- Usar exclusivamente datos sint?ticos claramente identificados para demostraciones y pruebas.
- No inventar datos hist?ricos ausentes. Diferenciar rentabilidad absoluta, XIRR, TWR y rentabilidad real; documentar hip?tesis y limitaciones.
- No subir archivos importados. Cualquier futura persistencia debe proteger la privacidad, validar entradas y aplicar control de acceso por usuario.
- Mantener accesibilidad, dise?o responsive y modos claro/oscuro. Ejecutar pruebas, lint, tipos y compilaci?n antes de entregar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
