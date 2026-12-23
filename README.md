# CRM profesional con recuperación de contraseña

Aplicación demostrativa creada con Next.js 16, React, TypeScript, Tailwind CSS y Supabase Auth. La interfaz está completamente en español y separa los datos ficticios del CRM de la autenticación real.

## Requisitos

- Node.js 20.9 o superior.
- Cuenta y proyecto de Supabase.
- npm.

## Instalación local

1. Instala las dependencias: `npm install`
2. Copia `.env.example` a `.env.local`.
3. Crea un proyecto en [Supabase](https://supabase.com) y abre **Project Settings > API**.
4. Define en `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`: Project URL.
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: clave pública publishable de Supabase. También se admite el nombre anterior `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Ejecuta `npm run dev`.
6. Abre `http://localhost:3000`.

No uses ni expongas la clave `service_role`.

## Configuración de Supabase Auth

En **Authentication > URL Configuration**:

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** `http://localhost:3000/auth/callback`
- Para producción: usa el dominio real, por ejemplo `https://crm.example.com`, y añade `https://crm.example.com/auth/callback`.

En **Authentication > Providers**, activa el proveedor Email. La entrega real de correos no se considera probada hasta completar una prueba con una cuenta real.

Para exigir verificación adicional al cambiar contraseñas, activa **Secure password change** en las opciones del proveedor Email. El perfil comprueba la contraseña actual mediante `signInWithPassword` antes de llamar a `updateUser`; Supabase también puede exigir el flujo de reautenticación/OTP según la configuración del proyecto.

En **Authentication > Email Templates > Reset Password**, personaliza el asunto y el contenido en español y conserva `{{ .ConfirmationURL }}` en el enlace de confirmación.

Ejemplo:

```text
Asunto: Recupera el acceso a tu cuenta CRM

Has solicitado recuperar tu contraseña.
Usa este enlace: {{ .ConfirmationURL }}

Si no solicitaste este cambio, puedes ignorar el correo.
```

## Flujo implementado

- `/login`: inicio de sesión con `signInWithPassword`.
- `/forgot-password`: solicitud mediante `resetPasswordForEmail`; el origen se obtiene de la aplicación.
- `/auth/callback`: intercambio seguro PKCE mediante `exchangeCodeForSession`; solo los códigos reconocidos por Supabase como recuperación habilitan el restablecimiento.
- `/reset-password`: requiere la marca de recuperación temporal y HttpOnly emitida por el callback, además de una sesión Supabase válida, y usa `updateUser`. La marca se consume al cargar el formulario.
- `/profile`: requiere autenticación y vuelve a comprobar la contraseña actual antes de cambiarla.
- `/dashboard`: protegido mediante sesión de servidor y proxy de Next.js.
- `/profile` y `/dashboard`: redirigen a `/login` si no existe una sesión válida.

Las contraseñas no se almacenan y los tokens no se muestran ni se registran.

## Datos CRM

Este workspace no incluye módulos de clientes o pedidos conectados a una base de datos. Las métricas, clientes, pedidos y seguimientos del panel son ejemplos fijos en `src/lib/demo-data.ts`, marcados en la interfaz como datos de demostración. La autenticación no consulta, modifica ni elimina datos de negocio.

## Comandos

```bash
npm run dev
npm run test
npm run lint
npm run typecheck
npm run build
npm run start
```

Las pruebas usan Vitest y React Testing Library con respuestas simuladas de Supabase.

## Lista manual de integración

1. Crea una cuenta real desde Supabase o mediante la aplicación.
2. Confirma el correo si la confirmación está habilitada.
3. Inicia sesión en `/login` y comprueba la redirección a `/dashboard`.
4. Cierra sesión y comprueba que `/dashboard` y `/profile` redirigen a `/login`.
5. Solicita recuperación en `/forgot-password` con un correo válido.
6. Revisa la bandeja de entrada y abre el enlace recibido.
7. Comprueba que `/reset-password` acepta la sesión válida.
8. Prueba una contraseña débil y contraseñas que no coinciden.
9. Actualiza la contraseña y comprueba la redirección a `/login`.
10. Accede con la contraseña nueva.
11. Cambia la contraseña desde `/profile`, probando también una contraseña actual incorrecta.
12. Prueba enlaces caducados o ya utilizados.
13. Repite el flujo completo usando la URL de producción.
14. Confirma que los registros del panel son datos demostrativos, no registros reales persistidos.
