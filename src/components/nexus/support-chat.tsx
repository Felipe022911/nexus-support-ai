import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  CornerDownLeft,
  LockKeyhole,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ChatMessage, NexusChatResponse } from "@/lib/nexus-chat.shared";
import { cn } from "@/lib/utils";

const SESSION_KEY = "nexus-conversation-v1";
const CONSENT_KEY = "nexus-privacy-consent-v1";

const WELCOME_MESSAGE =
  "¡Hola! Soy NEXUS AI, tu asistente virtual de atención al cliente. Estoy impulsado por inteligencia artificial y puedo ayudarte a resolver preguntas o problemas frecuentes. Ten presente que soy una IA y puedo cometer errores. Si lo necesitas, puedo ayudarte a contactar con una persona de nuestro equipo de soporte";

const initialMessage: LocalMessage = {
  id: "welcome",
  role: "assistant",
  content: WELCOME_MESSAGE,
};

type LocalMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  masked?: boolean;
  highImpact?: boolean;
  feedback?: "up" | "down" | undefined;
};

export type ServiceStatus = "checking" | "available" | "unavailable";

type SupportChatProps = {
  draft: string;
  onDraftChange: (draft: string) => void;
  onOpenHuman: () => void;
  onConversationChange: (summary: string) => void;
  serviceStatus: ServiceStatus;
  statusMessage: string;
  onRetryStatus: () => void;
};

function isStoredMessage(value: unknown): value is LocalMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as Record<string, unknown>;
  return (
    typeof message["id"] === "string" &&
    (message["role"] === "user" || message["role"] === "assistant") &&
    typeof message["content"] === "string"
  );
}

function isErrorResponse(value: unknown): value is { error: { message: string } } {
  if (!value || typeof value !== "object") return false;
  const error = (value as Record<string, unknown>)["error"];
  return Boolean(
    error &&
    typeof error === "object" &&
    typeof (error as Record<string, unknown>)["message"] === "string",
  );
}

export function SupportChat({
  draft,
  onDraftChange,
  onOpenHuman,
  onConversationChange,
  serviceStatus,
  statusMessage,
  onRetryStatus,
}: SupportChatProps) {
  const [messages, setMessages] = useState<LocalMessage[]>([initialMessage]);
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState(false);
  const [privacyVisible, setPrivacyVisible] = useState(true);
  const [storageReady, setStorageReady] = useState(false);
  const [error, setError] = useState("");
  const [lastRequest, setLastRequest] = useState<ChatMessage[] | null>(null);
  const [copiedId, setCopiedId] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const pendingRef = useRef(false);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      try {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(isStoredMessage).slice(-40);
          if (valid.length > 0) setMessages(valid);
        }
      } catch {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }
    setConsent(sessionStorage.getItem(CONSENT_KEY) === "accepted");
    setPrivacyVisible(sessionStorage.getItem(CONSENT_KEY) !== "accepted");
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (storageReady) sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages));
  }, [messages, storageReady]);

  useEffect(() => {
    const summary = messages
      .filter((message) => message.id !== "welcome")
      .map((message) => `${message.role === "user" ? "Usuario" : "NEXUS AI"}: ${message.content}`)
      .join("\n\n")
      .slice(0, 3000);
    onConversationChange(summary);
  }, [messages, onConversationChange]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({ top: container.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (draft) textareaRef.current?.focus();
  }, [draft]);

  const requestReply = useCallback(async (requestMessages: ChatMessage[]) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setLoading(true);
    setError("");
    setLastRequest(requestMessages);
    const requestId = ++requestIdRef.current;

    try {
      const response = await fetch("/api/nexus-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: requestMessages }),
      });
      const result: unknown = await response.json().catch(() => null);

      if (!response.ok || isErrorResponse(result)) {
        setError(
          isErrorResponse(result)
            ? result.error.message
            : "No se pudo completar la solicitud. Inténtalo de nuevo.",
        );
        return;
      }

      const data = result as NexusChatResponse;
      if (!("reply" in data) || typeof data.reply !== "string") {
        setError("El servicio de IA devolvió una respuesta inválida. Inténtalo de nuevo.");
        return;
      }

      if (requestId === requestIdRef.current) {
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: data.reply,
            masked: data.masked,
            highImpact: data.highImpact,
          },
        ]);
        setLastRequest(null);
      }
    } catch {
      setError("No se pudo conectar con el servicio. Comprueba tu conexión e inténtalo de nuevo.");
    } finally {
      if (requestId === requestIdRef.current) {
        pendingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  function sendMessage() {
    const content = draft.trim();
    if (!content || pendingRef.current || !consent || serviceStatus !== "available") return;

    const userMessage: LocalMessage = { id: crypto.randomUUID(), role: "user", content };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    onDraftChange("");

    const requestMessages = conversation
      .filter((message) => message.id !== "welcome")
      .slice(-20)
      .map(({ role, content: messageContent }) => ({ role, content: messageContent }));
    void requestReply(requestMessages);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  function acceptPrivacy() {
    sessionStorage.setItem(CONSENT_KEY, "accepted");
    setConsent(true);
    setPrivacyVisible(false);
    textareaRef.current?.focus();
  }

  function resetConversation() {
    requestIdRef.current += 1;
    pendingRef.current = false;
    setMessages([initialMessage]);
    setLoading(false);
    setError("");
    setLastRequest(null);
    onDraftChange("");
    sessionStorage.removeItem(SESSION_KEY);
    textareaRef.current?.focus();
  }

  async function copyMessage(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(""), 1800);
    } catch {
      setError("No se pudo copiar la respuesta. Selecciónala y cópiala manualmente.");
    }
  }

  function rateMessage(id: string, feedback: "up" | "down") {
    setMessages((current) =>
      current.map((message) =>
        message.id === id
          ? { ...message, feedback: message.feedback === feedback ? undefined : feedback }
          : message,
      ),
    );
  }

  const composerDisabled =
    loading || !consent || serviceStatus !== "available" || draft.trim().length === 0;

  return (
    <section
      aria-label="Chat con NEXUS AI"
      className="flex min-h-[650px] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-panel lg:h-[720px]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Bot className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-success" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-semibold">NEXUS AI</h2>
            <p className="truncate text-xs text-muted-foreground">Asistente virtual de soporte</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetConversation}
          className="shrink-0 text-muted-foreground"
          aria-label="Reiniciar conversación"
        >
          <RotateCcw aria-hidden="true" />
          <span className="hidden sm:inline">Reiniciar</span>
        </Button>
      </div>

      <div className="flex items-start gap-2 border-b border-warning/20 bg-warning/10 px-4 py-2.5 text-xs leading-5 text-foreground sm:px-5">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <p>
          Estás conversando con una inteligencia artificial. Sus respuestas pueden contener errores.
        </p>
      </div>

      <div
        ref={scrollRef}
        className="chat-scroll flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-6"
        role="log"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.map((message) => (
          <article
            key={message.id}
            className={cn("flex gap-3", message.role === "user" && "justify-end")}
          >
            {message.role === "assistant" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet/15 text-violet">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
            <div
              className={cn(
                "min-w-0 max-w-[88%] sm:max-w-[82%]",
                message.role === "user" && "order-first",
              )}
            >
              <div className="mb-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                {message.role === "assistant" ? (
                  <>
                    <span className="font-medium text-violet">NEXUS AI</span>
                    <span aria-hidden="true">·</span>
                    <span>Respuesta generada por IA</span>
                  </>
                ) : (
                  <span>Tú</span>
                )}
              </div>
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-sm leading-6",
                  message.role === "user"
                    ? "rounded-br-md bg-primary text-primary-foreground"
                    : "rounded-tl-md border border-border bg-card text-card-foreground",
                )}
              >
                {message.role === "assistant" ? (
                  <div className="nexus-markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                        a: ({ children, href }) => (
                          <a href={href} target="_blank" rel="noreferrer">
                            {children}
                          </a>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>
                )}
              </div>

              {message.masked && (
                <div className="mt-2 flex items-start gap-2 rounded-lg bg-success/10 px-3 py-2 text-xs text-success">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Se ocultaron datos sensibles antes de enviar tu mensaje al proveedor de IA.
                  </span>
                </div>
              )}

              {message.highImpact && (
                <div className="mt-3 rounded-xl border border-warning/30 bg-warning/10 p-4">
                  <div className="flex items-start gap-2 text-xs leading-5 text-foreground">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                      aria-hidden="true"
                    />
                    <p>
                      Esta respuesta ha sido generada por inteligencia artificial y tiene carácter
                      exclusivamente informativo. Las decisiones relacionadas con este asunto deben
                      ser evaluadas y tomadas por una persona autorizada.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onOpenHuman}
                    className="mt-3 bg-transparent"
                  >
                    <UserRound aria-hidden="true" /> Hablar con una persona
                  </Button>
                </div>
              )}

              {message.role === "assistant" && message.id !== "welcome" && (
                <div className="mt-2 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void copyMessage(message.id, message.content)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    aria-label="Copiar respuesta"
                  >
                    {copiedId === message.id ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedId === message.id ? "Copiado" : "Copiar"}
                  </button>
                  <span className="mx-1 h-3 w-px bg-border" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => rateMessage(message.id, "up")}
                    aria-label="Valorar respuesta positivamente"
                    aria-pressed={message.feedback === "up"}
                    className={cn(
                      "rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-success focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      message.feedback === "up" && "bg-success/10 text-success",
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => rateMessage(message.id, "down")}
                    aria-label="Valorar respuesta negativamente"
                    aria-pressed={message.feedback === "down"}
                    className={cn(
                      "rounded-md p-2 text-muted-foreground transition hover:bg-accent hover:text-destructive focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                      message.feedback === "down" && "bg-destructive/10 text-destructive",
                    )}
                  >
                    <ThumbsDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            {message.role === "user" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                <UserRound className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
          </article>
        ))}

        {loading && (
          <div className="flex items-center gap-3" role="status">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet/15 text-violet">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="flex items-center gap-3 rounded-2xl rounded-tl-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
              <span>NEXUS AI está pensando...</span>
              <span className="thinking-dots flex gap-1" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 p-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-destructive"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">No pudimos obtener una respuesta</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{error}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {lastRequest && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void requestReply(lastRequest)}
                      disabled={loading}
                    >
                      <RefreshCw aria-hidden="true" /> Reintentar
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={onOpenHuman}>
                    Soporte humano
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border bg-background/50 p-4 sm:p-5">
        {privacyVisible && !consent ? (
          <div className="mb-4 rounded-xl border border-primary/25 bg-primary/10 p-4">
            <div className="flex items-start gap-3">
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold">Tu privacidad, antes de empezar</h3>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Tus mensajes se procesan con NVIDIA Nemotron a través de OpenRouter, un proveedor
                  externo; el endpoint gratuito puede registrar solicitudes. No guardamos
                  conversaciones en el servidor: solo permanecen en esta sesión del navegador. No
                  envíes contraseñas, datos financieros ni información confidencial.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" onClick={acceptPrivacy}>
                    Aceptar y usar el chat
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setPrivacyVisible(false);
                      document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    No aceptar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {!consent && !privacyVisible && (
          <div className="mb-3 flex flex-col gap-2 rounded-lg bg-card px-3 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              El chat está desactivado. Las preguntas frecuentes y el soporte humano siguen
              disponibles.
            </span>
            <button
              type="button"
              onClick={() => setPrivacyVisible(true)}
              className="text-left font-medium text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              Revisar privacidad
            </button>
          </div>
        )}

        {serviceStatus === "unavailable" && (
          <div
            className="mb-3 flex items-start justify-between gap-3 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-xs"
            role="status"
          >
            <span className="leading-5 text-muted-foreground">{statusMessage}</span>
            <button
              type="button"
              onClick={onRetryStatus}
              className="shrink-0 font-medium text-primary hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              Reintentar
            </button>
          </div>
        )}

        <div className="relative">
          <label htmlFor="nexus-message" className="sr-only">
            Escribe tu mensaje para NEXUS AI
          </label>
          <textarea
            ref={textareaRef}
            id="nexus-message"
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={2000}
            rows={2}
            disabled={!consent || serviceStatus !== "available"}
            placeholder={
              consent
                ? "Escribe tu pregunta aquí..."
                : "Acepta el aviso de privacidad para escribir"
            }
            className="max-h-36 min-h-14 w-full resize-none rounded-xl border border-input bg-card py-4 pl-4 pr-14 text-sm leading-6 outline-hidden transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
          <Button
            type="button"
            size="icon"
            onClick={sendMessage}
            disabled={composerDisabled}
            className="absolute bottom-2.5 right-2.5 h-9 w-9 rounded-lg"
            aria-label="Enviar mensaje"
          >
            <Send aria-hidden="true" />
          </Button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Enter para enviar · Shift +
            Enter para una nueva línea
          </span>
          {draft.length > 1800 && <span>{draft.length}/2000</span>}
        </div>
      </div>
    </section>
  );
}
