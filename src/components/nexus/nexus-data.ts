export const supportCategories = [
  {
    id: "cuenta",
    label: "Cuenta",
    description: "Acceso, perfil y seguridad",
    question: "Necesito ayuda con el acceso a mi cuenta.",
    icon: "user",
  },
  {
    id: "pagos",
    label: "Pagos y facturación",
    description: "Cargos, recibos y métodos de pago",
    question: "Tengo una duda sobre un pago o una factura.",
    icon: "card",
  },
  {
    id: "tecnico",
    label: "Problemas técnicos",
    description: "Errores, fallos y rendimiento",
    question: "Estoy teniendo un problema técnico y necesito ayuda para diagnosticarlo.",
    icon: "wrench",
  },
  {
    id: "pedidos",
    label: "Pedidos",
    description: "Seguimiento y modificaciones",
    question: "¿Cómo puedo consultar el estado de mi pedido?",
    icon: "package",
  },
  {
    id: "otros",
    label: "Otros",
    description: "Cualquier otra consulta",
    question: "Tengo una consulta que no encaja en las demás categorías.",
    icon: "message",
  },
] as const;

export const faqs = [
  {
    question: "¿Cómo empiezo una conversación con NEXUS AI?",
    answer:
      "Acepta el aviso de privacidad, escribe tu pregunta en el recuadro inferior y pulsa Enter. Evita incluir contraseñas, datos financieros o información confidencial.",
  },
  {
    question: "¿Dónde se guarda mi conversación?",
    answer:
      "En esta demostración no se guarda en un servidor. El historial permanece únicamente en la sesión de tu navegador y puedes borrarlo con el botón Reiniciar.",
  },
  {
    question: "¿Qué hago si la IA no resuelve mi problema?",
    answer:
      "Puedes abrir el formulario «Hablar con una persona». En esta versión académica el formulario es una demostración y no envía solicitudes a agentes reales.",
  },
  {
    question: "¿Puedo fiarme de una respuesta sobre pagos o salud?",
    answer:
      "Las respuestas son informativas y pueden contener errores. Las decisiones de alto impacto deben revisarlas y tomarlas personas autorizadas.",
  },
  {
    question: "¿Por qué se ocultan algunos datos?",
    answer:
      "El servidor detecta y enmascara ciertos datos sensibles antes de contactar con el proveedor de IA. Aun así, no debes enviar información privada.",
  },
];
