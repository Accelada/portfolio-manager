# Arquitectura

Next.js App Router sirve una interfaz cliente en TypeScript. Tailwind CSS aporta la base de estilos y los componentes visuales son locales, con convenciones compatibles con shadcn/ui; Recharts representa las series. Los datos sint?ticos est?n aislados en `lib/demo.ts` y los c?lculos puros en `lib/finance.ts`.

La aplicaci?n es aut?noma y no almacena datos financieros. El tema se guarda en el navegador. La selecci?n de archivo solo muestra su nombre, sin leer su contenido.

## Integraci?n futura

Una capa de repositorio deber? separar dominio y persistencia antes de conectar Supabase. Autenticaci?n, pol?ticas RLS por usuario, validaci?n de archivos, migraciones y gesti?n de secretos ser?n imprescindibles. Las variables p?blicas de ejemplo son marcadores, no credenciales. Vercel puede compilar el proyecto con el comando habitual de Next.js.
