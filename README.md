# NEXUS SUPPORT AI

Centro de soporte al cliente académico con un chatbot conectado a OpenRouter, consentimiento de privacidad, protección de datos sensibles y avisos de supervisión humana. La interfaz está en español, funciona sin registro y no utiliza base de datos.

## Modelo único

El backend utiliza exclusivamente:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

No existe selector de modelos, selección de proveedor, fallback ni cambio automático de variante. Antes de habilitar el chat, el servidor comprueba en OpenRouter que ese identificador exacto exista, acepte texto y tenga coste cero tanto en `pricing.prompt` como en `pricing.completion`. La comprobación se cachea durante diez minutos.

## Arquitectura

```text
Navegador (React)
      │
      │ /api/nexus-chat — mismo origen, historial limitado
      ▼
Servidor de la aplicación en Lovable Cloud
      │ Validación, límite por IP, enmascarado y verificación del modelo
      │ OPENROUTER_API_KEY disponible solo aquí
      ▼
OpenRouter → NVIDIA Nemotron 3 Ultra
```

Este proyecto utiliza TanStack Start, cuyo backend de aplicación se implementa mediante rutas de servidor. Por ello, `nexus-chat` se ejecuta en `src/routes/api/nexus-chat.ts` y no como una Edge Function independiente. La separación de seguridad es la misma: el navegador nunca se comunica directamente con OpenRouter y nunca recibe la clave.

La llamada se realiza con `fetch` al endpoint oficial `https://openrouter.ai/api/v1/chat/completions`, compatible con el runtime del servidor. El modelo permanece fijo en `src/lib/nexus-chat.server.ts`.

## Configuración segura

1. Crea una clave en tu cuenta de OpenRouter.
2. En Lovable, abre **Project Settings → Secrets**.
3. Añade un secreto con el nombre exacto `OPENROUTER_API_KEY` y pega allí el valor.
4. Espera unos segundos y pulsa **Reintentar** en el aviso de disponibilidad del chat.

No pegues la clave en el chat, en archivos TypeScript ni en README. Los secretos no se guardan en un `.env` del repositorio. El archivo `.env` generado por Lovable Cloud contiene únicamente configuración pública de conexión y permanece rastreado; las variantes locales (`*.local`) están excluidas en `.gitignore`.

La clave está disponible en la vista previa después de guardarla. La aplicación publicada la recibe en la siguiente publicación.

## Cómo probar una conversación

1. Abre la aplicación y espera a que el encabezado muestre **IA disponible**.
2. Lee el aviso de privacidad y pulsa **Aceptar y usar el chat**.
3. Escribe una pregunta, por ejemplo: `¿Qué pasos básicos puedo seguir si una aplicación no abre?`.
4. Pulsa Enter o el botón de enviar. Shift + Enter añade una nueva línea.
5. Comprueba que aparece el indicador «NEXUS AI está pensando...» y después una respuesta con la etiqueta «Respuesta generada por IA» y la sección de fuentes añadida por el servidor.
6. Prueba las acciones de copiar, valorar, reiniciar y reintentar. El historial se conserva solo en `sessionStorage` durante la sesión actual.

Si falta la clave, el chat permanece deshabilitado y muestra «El servicio de IA no está configurado». Las preguntas frecuentes y el formulario de soporte humano siguen disponibles.

### Pruebas de privacidad y alto impacto

- Escribe un correo o una contraseña de ejemplo: la respuesta debe incluir el aviso de que se ocultaron datos sensibles. No uses datos reales.
- Pregunta por una beca, un pago o un tema de salud: la respuesta debe incluir el aviso de carácter informativo y el botón para hablar con una persona.
- El formulario humano no crea tickets ni envía datos. Al terminar muestra explícitamente que se trata de una demostración y que ningún agente real recibió la solicitud.

## IA responsable

### Privacidad y consentimiento

Antes de la primera pregunta se informa de que los mensajes se procesan con NVIDIA Nemotron mediante OpenRouter, un proveedor externo cuyo endpoint gratuito puede registrar solicitudes. El uso del chat requiere aceptación. Rechazar el consentimiento no impide consultar las preguntas frecuentes ni abrir el formulario humano.

No se almacenan conversaciones en el servidor ni en una base de datos. El historial y las valoraciones se guardan únicamente en la sesión del navegador.

### Enmascarado en el servidor

Antes de contactar con OpenRouter, el backend enmascara correos, teléfonos, números de tarjeta, documentos y contraseñas en los mensajes del usuario. Esta medida no depende del prompt y se señala en la interfaz cuando se aplica. Aun así, se pide no enviar información confidencial.

### Equidad

El sistema indica al modelo que ignore género, raza, nacionalidad, religión y otras características personales irrelevantes, y que aplique los mismos criterios objetivos a personas en condiciones equivalentes.

### Transparencia y fuentes

Toda respuesta se identifica como generada por IA y el chat muestra un aviso permanente sobre posibles errores. El servidor añade la sección «📚 Fuentes y referencias». Como no hay una base documental configurada, declara que no existen referencias verificables en lugar de inventar enlaces.

`src/lib/knowledge.server.ts` contiene una lista vacía de fuentes como punto de extensión futuro. No hay RAG implementado.

### Supervisión humana

Las consultas sobre salud, calificaciones, becas, pagos, sanciones, crédito y otros asuntos de alto impacto muestran una advertencia específica: la IA solo informa y una persona autorizada debe evaluar y tomar las decisiones. El acceso a soporte humano está siempre disponible.

## Validaciones y límites

- Máximo de 20 mensajes por solicitud y 2000 caracteres por mensaje.
- Roles permitidos: `user` y `assistant`.
- Límite simple en memoria de 10 solicitudes por minuto e IP; en un entorno serverless es una protección de mejor esfuerzo, no un límite distribuido.
- Timeout de 60 segundos con `AbortController`.
- Errores de configuración, conexión, disponibilidad, límite gratuito, timeout y respuestas inválidas traducidos a mensajes seguros.
- Markdown renderizado sin HTML crudo, sin `dangerouslySetInnerHTML` y sin `rehype-raw`.
- No se registra contenido de conversaciones ni información personal en los logs.

## Desarrollo y pruebas

```sh
bun install
bun run dev
bun test
```

Las pruebas de `src/test/nexus-security.test.ts` cubren enmascarado, detección de alto impacto, validación del modelo gratuito y límites de entrada.
