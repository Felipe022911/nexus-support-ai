export type KnowledgeSource = {
  title: string;
  url: string;
};

// Futuro punto de integración RAG. No se recuperan ni inventan fuentes en esta demo.
export const configuredKnowledgeSources: KnowledgeSource[] = [];

export function buildSourcesSection() {
  if (configuredKnowledgeSources.length === 0) {
    return "**📚 Fuentes y referencias**\nNo se encontraron referencias verificables para esta respuesta. La información proporcionada se basa en el conocimiento general de la IA.";
  }

  const links = configuredKnowledgeSources.map((source) => `- [${source.title}](${source.url})`);
  return `**📚 Fuentes y referencias**\n${links.join("\n")}`;
}
