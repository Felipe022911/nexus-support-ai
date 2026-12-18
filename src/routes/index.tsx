import { createFileRoute } from "@tanstack/react-router";

import { NexusSupportApp } from "@/components/nexus/nexus-support-app";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NEXUS SUPPORT AI | Centro de soporte inteligente" },
      {
        name: "description",
        content:
          "Resuelve tus dudas con NEXUS AI, consulta preguntas frecuentes y accede a soporte humano en un centro de ayuda seguro y transparente.",
      },
      { property: "og:title", content: "NEXUS SUPPORT AI | Centro de soporte inteligente" },
      {
        property: "og:description",
        content:
          "Atención al cliente con IA responsable, protección de datos y supervisión humana.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NexusSupportApp,
});
