import { describe, expect, it } from "vitest";

import { nexusRequestSchema } from "@/lib/nexus-chat.shared";
import {
  containsHighImpactTopic,
  isExactFreeTextModel,
  maskSensitiveData,
} from "@/lib/nexus-security";

const MODEL_ID = "nvidia/nemotron-3-ultra-550b-a55b:free";

describe("Protección de datos de NEXUS", () => {
  it("enmascara los datos sensibles antes de enviar mensajes del usuario", () => {
    const result = maskSensitiveData([
      {
        role: "user",
        content:
          "Mi correo es ana@example.com, teléfono +34 612 345 678, tarjeta 4111 1111 1111 1111, documento 12345678 y contraseña: secreto123",
      },
    ]);

    expect(result.masked).toBe(true);
    expect(result.messages[0]?.content).toContain("[CORREO]");
    expect(result.messages[0]?.content).toContain("[TELÉFONO]");
    expect(result.messages[0]?.content).toContain("[TARJETA]");
    expect(result.messages[0]?.content).toContain("[DOCUMENTO]");
    expect(result.messages[0]?.content).toContain("[CONTRASEÑA]");
    expect(result.messages[0]?.content).not.toContain("ana@example.com");
    expect(result.messages[0]?.content).not.toContain("secreto123");
  });

  it("no modifica las respuestas anteriores del asistente", () => {
    const result = maskSensitiveData([
      { role: "assistant", content: "Ejemplo: correo@example.com" },
    ]);
    expect(result.masked).toBe(false);
    expect(result.messages[0]?.content).toBe("Ejemplo: correo@example.com");
  });
});

describe("Supervisión humana", () => {
  it.each(["Necesito ayuda con un pago", "¿Cómo afecta a mi beca?", "Tengo una duda de salud"])(
    "marca como alto impacto: %s",
    (content) => {
      expect(containsHighImpactTopic([{ role: "user", content }])).toBe(true);
    },
  );

  it("no marca una consulta técnica ordinaria", () => {
    expect(
      containsHighImpactTopic([{ role: "user", content: "No puedo abrir la aplicación" }]),
    ).toBe(false);
  });
});

describe("Modelo único y gratuito", () => {
  it("acepta únicamente el id exacto, gratuito y con entrada de texto", () => {
    expect(
      isExactFreeTextModel(
        {
          id: MODEL_ID,
          pricing: { prompt: "0", completion: "0" },
          architecture: { input_modalities: ["text"] },
        },
        MODEL_ID,
      ),
    ).toBe(true);
  });

  it("rechaza otro modelo aunque sea gratuito", () => {
    expect(
      isExactFreeTextModel(
        {
          id: "otro/modelo:free",
          pricing: { prompt: "0", completion: "0" },
          architecture: { input_modalities: ["text"] },
        },
        MODEL_ID,
      ),
    ).toBe(false);
  });

  it("rechaza el modelo si tiene coste", () => {
    expect(
      isExactFreeTextModel(
        {
          id: MODEL_ID,
          pricing: { prompt: "0.01", completion: "0" },
          architecture: { input_modalities: ["text"] },
        },
        MODEL_ID,
      ),
    ).toBe(false);
  });
});

describe("Validación de entrada", () => {
  it("rechaza roles que no sean user o assistant", () => {
    expect(
      nexusRequestSchema.safeParse({ messages: [{ role: "system", content: "Prueba" }] }).success,
    ).toBe(false);
  });

  it("rechaza más de 20 mensajes", () => {
    const messages = Array.from({ length: 21 }, () => ({ role: "user", content: "Hola" }));
    expect(nexusRequestSchema.safeParse({ messages }).success).toBe(false);
  });

  it("rechaza mensajes de más de 2000 caracteres", () => {
    expect(
      nexusRequestSchema.safeParse({ messages: [{ role: "user", content: "a".repeat(2001) }] })
        .success,
    ).toBe(false);
  });
});
