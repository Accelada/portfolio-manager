# Seguridad y decisión de acceso

La aplicación actual es una demostración pública sin autenticación. No acepta ni protege datos financieros reales. No desplegarla para uso privado hasta completar la fase 1 y las pruebas de autorización.

La política pura `lib/auth/owner.ts` verifica que el correo de una identidad ya autenticada y verificada coincide con la configuración privada. `lib/auth/server.ts` consulta la sesión a través del SDK de Neon y aplica esa política en servidor, denegando ante errores o configuración incompleta. Esta función todavía no protege rutas ni implementa OTP y no debe considerarse un sistema de acceso terminado. No registrar el correo propietario ni secretos.

Se evaluará un proveedor mantenido con OTP, alta pública deshabilitada, aprovisionamiento privado, sesión revocable y límites persistentes. Cada consulta y mutación deberá verificar identidad y propietario en servidor. El correo es el factor de acceso: proteger el buzón con MFA. Faltan configuración, SMTP, rate limiting, pruebas de replay/CSRF, cookies y procedimientos de recuperación, revocación y despliegue.
