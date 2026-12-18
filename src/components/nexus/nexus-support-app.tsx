import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HelpCircle,
  LifeBuoy,
  MessageSquareText,
  Moon,
  Package,
  RefreshCw,
  Sun,
  UserRound,
  Wrench,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { HumanSupportDialog } from "./human-support-dialog";
import { faqs, supportCategories } from "./nexus-data";
import { NexusLogo } from "./nexus-logo";
import { SupportChat, type ServiceStatus } from "./support-chat";
import { cn } from "@/lib/utils";

const categoryIcons = {
  user: UserRound,
  card: CreditCard,
  wrench: Wrench,
  package: Package,
  message: MessageSquareText,
};

export function NexusSupportApp() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [serviceStatus, setServiceStatus] = useState<ServiceStatus>("checking");
  const [statusMessage, setStatusMessage] = useState("Comprobando disponibilidad de la IA...");
  const [draft, setDraft] = useState("");
  const [humanOpen, setHumanOpen] = useState(false);
  const [conversationSummary, setConversationSummary] = useState("");

  useEffect(() => {
    const savedTheme = localStorage.getItem("nexus-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
  }, []);

  const checkStatus = useCallback(async () => {
    setServiceStatus("checking");
    setStatusMessage("Comprobando disponibilidad de la IA...");
    try {
      const response = await fetch("/api/nexus-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "status" }),
      });
      const body: unknown = await response.json().catch(() => null);
      if (response.ok) {
        setServiceStatus("available");
        setStatusMessage("IA disponible");
        return;
      }
      const message =
        body && typeof body === "object" ? (body as Record<string, unknown>)["error"] : undefined;
      const text =
        message && typeof message === "object"
          ? (message as Record<string, unknown>)["message"]
          : undefined;
      setServiceStatus("unavailable");
      setStatusMessage(
        typeof text === "string" ? text : "La IA no está disponible en este momento.",
      );
    } catch {
      setServiceStatus("unavailable");
      setStatusMessage("No se pudo comprobar el estado del servicio de IA.");
    }
  }, []);

  useEffect(() => {
    void checkStatus();
  }, [checkStatus]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    localStorage.setItem("nexus-theme", nextTheme);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <NexusLogo className="h-11 w-11 shrink-0" />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold tracking-tight sm:text-lg">
                NEXUS <span className="text-primary">SUPPORT AI</span>
              </p>
              <p className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground sm:block">
                Centro de ayuda inteligente
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className={cn(
                "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium md:flex",
                serviceStatus === "available" && "border-success/25 bg-success/10 text-success",
                serviceStatus === "checking" && "border-border bg-card text-muted-foreground",
                serviceStatus === "unavailable" && "border-warning/25 bg-warning/10 text-warning",
              )}
              role="status"
              title={statusMessage}
            >
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  serviceStatus === "available"
                    ? "bg-success"
                    : serviceStatus === "checking"
                      ? "animate-pulse bg-muted-foreground"
                      : "bg-warning",
                )}
              />
              {serviceStatus === "available"
                ? "IA disponible"
                : serviceStatus === "checking"
                  ? "Comprobando IA"
                  : "IA no disponible"}
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}
              className="rounded-full"
            >
              {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
            </Button>
            <Button
              onClick={() => setHumanOpen(true)}
              className="hidden rounded-full sm:inline-flex"
            >
              <LifeBuoy aria-hidden="true" /> Hablar con una persona
            </Button>
            <Button
              onClick={() => setHumanOpen(true)}
              size="icon"
              className="rounded-full sm:hidden"
              aria-label="Hablar con una persona"
            >
              <LifeBuoy aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main
        id="main-content"
        className="relative mx-auto max-w-[1480px] px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:px-8"
      >
        <div className="nexus-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-96" />
        <section className="mb-8 max-w-3xl sm:mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Soporte claro, seguro y con supervisión humana
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.035em] sm:text-5xl">
            ¿En qué podemos <span className="text-gradient">ayudarte?</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Resuelve tus dudas con NEXUS AI, explora las preguntas frecuentes o prepara una consulta
            para una persona de soporte.
          </p>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)] xl:gap-8">
          <aside className="space-y-6 lg:sticky lg:top-28">
            <section
              className="rounded-2xl border border-border bg-surface p-4 shadow-panel"
              aria-labelledby="categories-title"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <h2 id="categories-title" className="font-display text-sm font-semibold">
                  Categorías de soporte
                </h2>
                <HelpCircle className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                {supportCategories.map((category) => {
                  const Icon = categoryIcons[category.icon];
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setDraft(category.question)}
                      className="group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3 text-left transition hover:bg-card focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground transition group-hover:bg-primary/15 group-hover:text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{category.label}</span>
                        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                          {category.description}
                        </span>
                      </span>
                      <ArrowRight
                        className="h-4 w-4 text-muted-foreground opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              id="faq"
              className="scroll-mt-28 rounded-2xl border border-border bg-surface p-5 shadow-panel"
              aria-labelledby="faq-title"
            >
              <div className="mb-1">
                <h2 id="faq-title" className="font-display text-sm font-semibold">
                  Preguntas frecuentes
                </h2>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Contenido genérico de ejemplo
                </p>
              </div>
              <Accordion type="single" collapsible>
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={faq.question}
                    value={`faq-${index}`}
                    className="last:border-b-0"
                  >
                    <AccordionTrigger className="py-3 text-xs leading-5 hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs leading-5 text-muted-foreground">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>

            <button
              type="button"
              onClick={() => setHumanOpen(true)}
              className="group flex w-full items-center gap-3 rounded-2xl border border-violet/25 bg-violet/10 p-4 text-left transition hover:border-violet/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet/15 text-violet">
                <LifeBuoy className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">¿Necesitas atención humana?</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Prepara tu solicitud de soporte
                </span>
              </span>
              <ArrowRight
                className="h-4 w-4 text-violet transition group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </aside>

          <SupportChat
            draft={draft}
            onDraftChange={setDraft}
            onOpenHuman={() => setHumanOpen(true)}
            onConversationChange={setConversationSummary}
            serviceStatus={serviceStatus}
            statusMessage={statusMessage}
            onRetryStatus={() => void checkStatus()}
          />
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>NEXUS SUPPORT AI · Proyecto académico</p>
          <p>Sin registro · Sin base de datos · Historial solo en esta sesión</p>
        </div>
      </footer>

      {humanOpen && (
        <HumanSupportDialog
          open={humanOpen}
          onOpenChange={setHumanOpen}
          initialSummary={conversationSummary}
        />
      )}
    </div>
  );
}
