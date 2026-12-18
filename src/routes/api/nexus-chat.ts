import { createFileRoute } from "@tanstack/react-router";

import { nexusRequestSchema } from "@/lib/nexus-chat.shared";
import {
  consumeRateLimit,
  errorResponse,
  requestNexusReply,
  verifyFreeModel,
} from "@/lib/nexus-chat.server";

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export const Route = createFileRoute("/api/nexus-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let input: unknown;
        try {
          input = await request.json();
        } catch {
          return errorResponse("INVALID_INPUT", "El cuerpo de la solicitud no es válido.", 400);
        }

        const parsed = nexusRequestSchema.safeParse(input);
        if (!parsed.success) {
          return errorResponse(
            "INVALID_INPUT",
            "Envía hasta 20 mensajes válidos, de un máximo de 2000 caracteres cada uno.",
            400,
          );
        }

        const apiKey = process.env["OPENROUTER_API_KEY"];
        if (!apiKey) {
          return errorResponse("AI_NOT_CONFIGURED", "El servicio de IA no está configurado.", 503);
        }

        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "unknown";
        if (!consumeRateLimit(ip)) {
          return errorResponse(
            "RATE_LIMITED",
            "Has realizado demasiadas solicitudes. Espera un minuto e inténtalo de nuevo.",
            429,
          );
        }

        const modelAvailable = await verifyFreeModel(apiKey);
        if (!modelAvailable) {
          return errorResponse(
            "MODEL_UNAVAILABLE",
            "El modelo gratuito no está disponible en este momento, intenta más tarde.",
            503,
          );
        }

        if (parsed.data.action === "status") return json({ available: true });

        try {
          return await requestNexusReply(parsed.data.messages, apiKey);
        } catch {
          return errorResponse(
            "INTERNAL_ERROR",
            "Ha ocurrido un error interno. Inténtalo de nuevo.",
            500,
          );
        }
      },
    },
  },
});
