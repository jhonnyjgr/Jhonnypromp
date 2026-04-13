---
Task ID: 1
Agent: Main Agent
Task: Agregar sistema de contraseña, validación de usuario único, compartir en redes sociales, y nuevo footer

Work Log:
- Leí todos los archivos del proyecto para entender la estructura actual
- Creé `data/users.json` para almacenar usuarios registrados
- Creé `src/lib/users-store.ts` con funciones de hash, registro y autenticación
- Creé `src/app/api/auth/register/route.ts` para registro de usuarios
- Creé `src/app/api/auth/login/route.ts` para inicio de sesión
- Actualicé `src/context/ProfileContext.tsx` con métodos login() y register()
- Reescribí `src/components/prompts/MyPromptsPage.tsx` con formulario de login/registro, validación de campos, toggle mostrar/ocultar contraseña, error de usuario duplicado
- Actualicé `src/components/prompts/PromptCard.tsx` con menú "Compartir en Redes" (WhatsApp, Facebook, Twitter/X, Telegram, copiar enlace)
- Reescribí `src/components/layout/Footer.tsx` con crédito centrado "Web creada por: Lic. Jhonny De La Rosa 2026" + 4 botones sociales (WhatsApp, TikTok, Instagram, PayPal)
- Actualicé Navbar para mostrar "Cerrar Sesión" en lugar de "Cambiar perfil"
- Actualicé HeroSection pills y HomePage CTA para reflejar el nuevo sistema de cuentas
- Verificación: 0 errores ESLint, 0 errores TypeScript en src/

Stage Summary:
- Sistema de autenticación completo: registro con contraseña, login, validación de usuario único
- Validación: min 3 caracteres usuario, min 4 contraseña, solo alfanuméricos + guion bajo
- Compartir en redes: WhatsApp, Facebook, Twitter/X, Telegram desde cada prompt
- Footer nuevo con crédito y 4 redes sociales enlazadas
- Todos los archivos limpios sin errores de lint o TypeScript
