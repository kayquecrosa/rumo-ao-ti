export const CERTIFICATIONS = [
  {
    slug: "aws-dio",
    title: "Bootcamp AWS Cibersegurança (DIO)",
    detail: "Gratuito. Inscrição até 31/12/2026.",
    url: "https://www.dio.me/bootcamp/aws-ciberseguranca",
  },
  {
    slug: "google-ux",
    title: "Google UX Design Certificate (Coursera)",
    detail: "Versão em português. Peça o auxílio financeiro na página do curso.",
    url: "https://www.coursera.org/professional-certificates/google-ux-design",
  },
  {
    slug: "aws-ai",
    title: "AWS Certified AI Practitioner",
    detail: "Prova de US$ 100. Não exige programação.",
    url: "https://aws.amazon.com/certification/certified-ai-practitioner/",
  },
] as const;

export const CERTIFICATION_STATUSES = [
  { value: "todo", label: "A fazer" },
  { value: "enrolled", label: "Inscrito" },
  { value: "done", label: "Concluído" },
] as const;

export type CertificationStatus = (typeof CERTIFICATION_STATUSES)[number]["value"];
