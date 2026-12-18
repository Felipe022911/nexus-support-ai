import type { ChatMessage } from "./nexus-chat.shared";

const PASSWORD_PATTERN = /\b(?:contraseña|contrasena|password|clave)\s*[:=]\s*[^\s,;]+/giu;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/giu;
const CARD_PATTERN = /\b(?:\d[ -]*?){13,19}\b/g;
const PHONE_PATTERN = /(?<!\w)(?:\+\d{1,3}[ .-]?)?(?:\(?\d{2,4}\)?[ .-]){1,3}\d{3,4}(?!\w)/g;
const DOCUMENT_PATTERN = /(?<![\d@])\d{6,12}(?![\d@])/g;

const HIGH_IMPACT_TERMS = [
  "salud",
  "diagnostico",
  "nota",
  "calificacion",
  "beca",
  "admision",
  "expulsion",
  "permanencia",
  "pago",
  "sancion",
  "multa",
  "elegibilidad",
  "credito",
  "dinero",
];

export function maskSensitiveData(messages: ChatMessage[]) {
  let masked = false;

  const safeMessages = messages.map((message) => {
    if (message.role !== "user") return message;

    const content = message.content
      .replace(PASSWORD_PATTERN, "[CONTRASEÑA]")
      .replace(EMAIL_PATTERN, "[CORREO]")
      .replace(CARD_PATTERN, "[TARJETA]")
      .replace(PHONE_PATTERN, "[TELÉFONO]")
      .replace(DOCUMENT_PATTERN, "[DOCUMENTO]");

    if (content !== message.content) masked = true;
    return { ...message, content };
  });

  return { messages: safeMessages, masked };
}

export function containsHighImpactTopic(messages: ChatMessage[]) {
  const normalized = messages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  return HIGH_IMPACT_TERMS.some((term) => new RegExp(`\\b${term}`, "u").test(normalized));
}

export function isExactFreeTextModel(value: unknown, expectedId: string) {
  if (!value || typeof value !== "object") return false;
  const model = value as Record<string, unknown>;
  if (model["id"] !== expectedId) return false;

  const pricing = model["pricing"];
  if (!pricing || typeof pricing !== "object") return false;
  const prices = pricing as Record<string, unknown>;
  if (Number(prices["prompt"]) !== 0 || Number(prices["completion"]) !== 0) return false;

  const architecture = model["architecture"];
  if (!architecture || typeof architecture !== "object") return false;
  const details = architecture as Record<string, unknown>;
  const inputModalities = details["input_modalities"];

  if (Array.isArray(inputModalities)) return inputModalities.includes("text");
  return typeof details["modality"] === "string" && details["modality"].startsWith("text");
}
