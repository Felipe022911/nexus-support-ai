import { z } from "zod";

export const chatMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().trim().min(1).max(2000),
  })
  .strict();

export const nexusRequestSchema = z.union([
  z.object({ action: z.literal("status") }).strict(),
  z
    .object({
      action: z.literal("chat").optional(),
      messages: z
        .array(chatMessageSchema)
        .min(1)
        .max(20)
        .refine((messages) => messages.some((message) => message.role === "user")),
    })
    .strict(),
]);

export type ChatMessage = z.infer<typeof chatMessageSchema>;
export type NexusRequest = z.input<typeof nexusRequestSchema>;

export type NexusErrorCode =
  | "INVALID_INPUT"
  | "AI_NOT_CONFIGURED"
  | "MODEL_UNAVAILABLE"
  | "RATE_LIMITED"
  | "FREE_LIMIT_REACHED"
  | "TIMEOUT"
  | "CONNECTION_ERROR"
  | "INVALID_RESPONSE"
  | "UPSTREAM_ERROR"
  | "INTERNAL_ERROR";

export type NexusError = {
  error: {
    code: NexusErrorCode;
    message: string;
  };
};

export type NexusChatResponse =
  | {
      reply: string;
      masked: boolean;
      highImpact: boolean;
    }
  | NexusError;

export type NexusStatusResponse = { available: true } | NexusError;
