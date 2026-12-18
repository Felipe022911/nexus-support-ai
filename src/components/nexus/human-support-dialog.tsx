import { useState, type FormEvent } from "react";
import { CheckCircle2, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supportCategories } from "./nexus-data";

type HumanSupportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSummary: string;
};

export function HumanSupportDialog({
  open,
  onOpenChange,
  initialSummary,
}: HumanSupportDialogProps) {
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent) return;
    setSubmitted(true);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-border bg-surface p-0 text-foreground sm:rounded-2xl">
        <div className="border-b border-border bg-card px-6 py-5 pr-12">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </div>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Hablar con una persona</DialogTitle>
            <DialogDescription>
              Prepara un resumen para el equipo de soporte. Ningún dato sale de este formulario.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-5 px-6 py-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <label htmlFor="support-name" className="text-sm font-medium">
                Nombre
              </label>
              <input
                id="support-name"
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                className="h-11 rounded-lg border border-input bg-background px-3 text-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Tu nombre"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="support-email" className="text-sm font-medium">
                Correo
              </label>
              <input
                id="support-email"
                name="email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                className="h-11 rounded-lg border border-input bg-background px-3 text-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="tu@correo.com"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label htmlFor="support-category" className="text-sm font-medium">
              Categoría
            </label>
            <select
              id="support-category"
              name="category"
              required
              defaultValue=""
              className="h-11 rounded-lg border border-input bg-background px-3 text-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="" disabled>
                Selecciona una categoría
              </option>
              {supportCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label htmlFor="support-description" className="text-sm font-medium">
              Descripción
            </label>
            <textarea
              id="support-description"
              name="description"
              required
              maxLength={2000}
              rows={4}
              className="resize-none rounded-lg border border-input bg-background px-3 py-3 text-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Explica qué necesitas y qué has intentado hasta ahora"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="support-summary" className="text-sm font-medium">
              Resumen de la conversación <span className="text-muted-foreground">(editable)</span>
            </label>
            <textarea
              id="support-summary"
              name="summary"
              defaultValue={initialSummary}
              maxLength={3000}
              rows={4}
              className="resize-none rounded-lg border border-input bg-background px-3 py-3 text-sm outline-hidden transition focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Todavía no hay mensajes en la conversación."
            />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-4">
            <Checkbox
              id="support-consent"
              checked={consent}
              onCheckedChange={(checked) => setConsent(checked === true)}
              required
              className="mt-0.5"
            />
            <label
              htmlFor="support-consent"
              className="cursor-pointer text-xs leading-5 text-muted-foreground"
            >
              Consiento que los datos introducidos se utilicen para preparar esta solicitud de
              soporte. Entiendo que esta demo no los envía ni los almacena.
            </label>
          </div>

          {submitted && (
            <div
              role="status"
              className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-warning" aria-hidden="true" />
              <p>
                <strong>Esta es una demostración.</strong> Tu solicitud todavía no se ha enviado a
                un agente real.
              </p>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
              No se crea ningún ticket.
            </p>
            <Button type="submit" disabled={!consent} className="h-11 rounded-lg px-6">
              {submitted ? "Demostración completada" : "Preparar solicitud"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
