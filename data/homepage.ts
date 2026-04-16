import { lawSections } from "@/data/lawDocument";

export type OpinionField = {
  readonly label: string;
  readonly name: string;
  readonly placeholder: string;
  readonly type?: "text" | "email" | "tel";
};

export const homepageContent = {
  hero: {
    eyebrow: "Consulta nacional 2026",
    title: "Comisión permanente de Ecosocialismo",
    description: "Consulta Nacional de la LEY ORGÁNICA PARA LA GESTIÓN INTEGRAL CONTRA LA CRISIS CLIMÁTICA.",
    primaryAction: "Leer propuesta",
    secondaryAction: "Participar",
  },
  summary:
    "La propuesta crea un marco legal para responder integralmente a la crisis climática, articulando adaptación, mitigación, financiamiento, información pública, participación popular y protección de la soberanía nacional.",
  lawSections,
  opinion: {
    highlight: "El futuro depende de las decisiones que tomemos hoy.",
    title: "Comparte tu opinión",
    description:
      "Queremos conocer tus opiniones y sugerencias sobre este proyecto. Tu participación es clave para construir un futuro sostenible.",
    fields: [
      {
        label: "Nombre",
        name: "name",
        placeholder: "Ingresa tu nombre",
        type: "text",
      },
      {
        label: "Apellido",
        name: "lastName",
        placeholder: "Ingresa tu apellido",
        type: "text",
      },
      {
        label: "Cédula",
        name: "documentId",
        placeholder: "Ej. V-12345678",
        type: "text",
      },
      {
        label: "Teléfono",
        name: "phone",
        placeholder: "Ej. 0412-0000000",
        type: "tel",
      },
      {
        label: "Organización",
        name: "organization",
        placeholder: "Nombre de la organización o colectivo",
        type: "text",
      },
    ] satisfies ReadonlyArray<OpinionField>,
    stateLabel: "Estado",
    statePlaceholder: "Selecciona el estado desde donde participas",
    stateSearchPlaceholder: "Buscar estado...",
    richTextLabel: "Aporte u opinión a la ley",
    richTextPlaceholder: "Escribe aquí tu aporte, sugerencia o comentario sobre la ley...",
    formattingLabel: "Formato",
    submitLabel: "Enviar comentario",
  },
} as const;