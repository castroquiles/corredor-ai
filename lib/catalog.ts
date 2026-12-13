// Curated catalog. Every entry records where the information came from and when it was checked.
// Rule: never add a date, amount or eligibility rule that the source does not state.
export type Lang = "es" | "en";
export type Text = Record<Lang, string>;
export type Kind = "funding" | "learning" | "fellowship" | "competition";
export type Role = "entrepreneur" | "student" | "researcher" | "government" | "business" | "educator" | "investor" | "civil";
export type Interest = "startup" | "skills" | "research" | "cloud" | "impact" | "investment";

export interface Opportunity {
  id: string;
  kind: Kind;
  title: string;
  org: string;
  summary: Text;
  value?: Text;
  /** ISO 8601 with offset. Omit when the source gives no date. */
  deadline?: string;
  /** "open" needs a deadline or a source stating rolling intake; "watch" means no current call. */
  intake: "dated" | "rolling" | "watch";
  /** null: the source page does not give a country list, so the user must confirm. "all": open regardless of country. */
  countries: string[] | null | "all";
  roles: Role[];
  interests: Interest[];
  requirements: Text;
  url: string;
  source: "official" | "secondary";
  verified: string;
}

export const CATALOG: Opportunity[] = [
  {
    id: "mozilla-fellowship-2027", kind: "fellowship", title: "Mozilla Fellowship 2027–2028", org: "Mozilla Foundation",
    summary: {
      es: "Beca para personas que construyen tecnología de interés público. El primer paso es una carta de intención.",
      en: "Fellowship for people building public-interest technology. The first step is a letter of intent.",
    },
    value: { es: "USD 100.000 o 125.000 en total, según la modalidad", en: "USD 100,000 or 125,000 total, by track" },
    deadline: "2026-12-17T23:59:00-08:00", intake: "dated", countries: null,
    roles: ["entrepreneur", "researcher", "civil"], interests: ["impact", "research"],
    requirements: {
      es: "Los países elegibles no aparecen en la página de la convocatoria: revisa las preguntas frecuentes y las bases.",
      en: "Eligible countries are not listed on the call page: check the FAQs and full request for proposals.",
    },
    url: "https://www.mozillafoundation.org/en/what-we-do/grantmaking/fellowship/2027-call-for-applications/",
    source: "official", verified: "2026-12-12",
  },
  {
    id: "imagine-cup-2027", kind: "competition", title: "Imagine Cup 2027", org: "Microsoft",
    summary: {
      es: "Competencia para startups en etapa temprana, con una categoría para startups estudiantiles.",
      en: "Competition for early-stage startups, with a category for student-founded ventures.",
    },
    value: { es: "Primer lugar: USD 250.000 en efectivo y créditos", en: "First place: USD 250,000 cash plus credits" },
    deadline: "2027-02-28T23:59:00Z", intake: "dated", countries: null,
    roles: ["entrepreneur", "student"], interests: ["startup", "cloud"],
    requirements: {
      es: "La portada no detalla la elegibilidad ni la hora de cierre. Confírmalas en las reglas oficiales.",
      en: "The landing page does not detail eligibility or closing time. Confirm both in the official rules.",
    },
    url: "https://imaginecup.microsoft.com/en-us", source: "official", verified: "2026-12-12",
  },
  {
    id: "emprende-conciencia-2027", kind: "competition", title: "Emprendé ConCiencia 2027", org: "Fundación INVAP",
    summary: {
      es: "Concurso para proyectos donde la ciencia o la tecnología resuelven una necesidad concreta. No exige empresa registrada.",
      en: "Contest for projects where science or technology address a concrete need. No registered company required.",
    },
    deadline: "2027-03-29T23:59:00-03:00", intake: "dated",
    countries: ["AR", "BO", "BR", "CL", "CO", "MX", "PY", "PE", "UY"],
    roles: ["entrepreneur", "researcher", "student"], interests: ["startup", "research", "impact"],
    requirements: {
      es: "Mayores de 18 años con residencia legal en un país participante y que hablen español.",
      en: "Over 18, legally resident in a participating country, Spanish speaking.",
    },
    url: "https://impactotic.co/ciencia/convocatoria-emprende-conciencia-2027/",
    source: "secondary", verified: "2026-12-12",
  },
  {
    id: "google-cloud-startups", kind: "funding", title: "Google for Startups Cloud Program", org: "Google Cloud",
    summary: { es: "Créditos de nube para startups con inversión verificable.", en: "Cloud credits for venture-backed startups." },
    value: { es: "Hasta USD 350.000 en créditos en dos años para startups de IA", en: "Up to USD 350,000 in credits over two years for AI startups" },
    intake: "rolling", countries: null, roles: ["entrepreneur", "business"], interests: ["startup", "cloud"],
    requirements: {
      es: "Requiere inversión verificable de pre-semilla a Serie A, sitio web activo y correo del mismo dominio.",
      en: "Needs verifiable pre-seed to Series A funding, a live website and a matching business email.",
    },
    url: "https://cloud.google.com/startup", source: "official", verified: "2026-12-12",
  },
  {
    id: "fapesp-pipe", kind: "funding", title: "PIPE, Fase 1", org: "FAPESP",
    summary: { es: "Apoyo a investigación innovadora en pequeñas empresas. Admite envíos en cualquier momento.", en: "Support for innovative research in small businesses. Accepts proposals at any time." },
    intake: "rolling", countries: ["BR"], roles: ["entrepreneur", "researcher", "business"], interests: ["startup", "research"],
    requirements: {
      es: "Programa de la agencia de São Paulo. Confirma los requisitos de sede y equipo en las bases.",
      en: "Run by the São Paulo state agency. Confirm location and team requirements in the rules.",
    },
    url: "https://fapesp.br/pipe/chamadas", source: "official", verified: "2026-12-12",
  },
  {
    id: "idb-lab-vc", kind: "funding", title: "IDB Lab: Venture Capital Funds", org: "IDB Lab",
    summary: { es: "Inversión en fondos de capital emprendedor. Recibe propuestas todo el año. El corte para 2027 fue el 31 de octubre de 2026.", en: "Investment in venture capital funds. Accepts proposals year-round. The cutoff for 2027 consideration was 31 October 2026." },
    intake: "rolling", countries: null, roles: ["investor"], interests: ["investment"],
    requirements: {
      es: "Para gestores de fondos: tamaño mínimo de USD 20 millones y 80% invertido en América Latina y el Caribe.",
      en: "For fund managers: minimum fund size USD 20M with 80% invested in Latin America and the Caribbean.",
    },
    url: "https://www.iadb.org/en/home/calls-proposals/venture-capital-funds", source: "official", verified: "2026-12-12",
  },
  {
    id: "startup-chile", kind: "funding", title: "Start-Up Chile: Build, Ignite, Growth", org: "Corfo",
    summary: { es: "Sin convocatoria abierta hoy. La última cerró el 24 de noviembre de 2026 y no hay fecha publicada para la próxima.", en: "No open call today. The last one closed on 24 November 2026 and no next date is published." },
    value: { es: "Hasta CLP 15, 50 o 75 millones según la línea", en: "Up to CLP 15, 50 or 75 million by line" },
    intake: "watch", countries: "all", roles: ["entrepreneur"], interests: ["startup"],
    requirements: {
      es: "Personas chilenas o extranjeras mayores de 18, o empresas constituidas en Chile.",
      en: "Chilean or foreign individuals over 18, or companies incorporated in Chile.",
    },
    url: "https://www.corfo.gob.cl/sites/cpp/programa/startup-chile/", source: "official", verified: "2026-12-12",
  },
  {
    id: "elap-canada", kind: "fellowship", title: "Emerging Leaders in the Americas (ELAP)", org: "Global Affairs Canada",
    summary: { es: "Estancias cortas en Canadá. El ciclo 2026–27 ya cerró. Postulan las instituciones canadienses, no los estudiantes.", en: "Short study stays in Canada. The 2026–27 cycle is closed. Canadian institutions apply, not students." },
    value: { es: "CAD 8.600 o 12.400 según la duración", en: "CAD 8,600 or 12,400 by duration" },
    intake: "watch",
    countries: ["AG","AR","BS","BB","BZ","BO","BR","CL","CO","CR","CU","DM","DO","EC","SV","GD","GT","GY","HT","HN","JM","MX","NI","PA","PY","PE","KN","LC","VC","SR","TT","UY","VE"],
    roles: ["student", "educator"], interests: ["skills", "research"],
    requirements: {
      es: "Pide a tu universidad que busque una institución canadiense socia antes del próximo ciclo.",
      en: "Ask your university to line up a Canadian partner institution before the next cycle.",
    },
    url: "https://www.educanada.ca/scholarships-bourses/can/institutions/elap-pfla.aspx?lang=eng",
    source: "official", verified: "2026-12-12",
  },
  {
    id: "elements-of-ai", kind: "learning", title: "Elements of AI", org: "University of Helsinki, MinnaLearn",
    summary: { es: "Curso introductorio en línea, gratuito y a tu ritmo. No requiere programar.", en: "Free, self-paced online introduction. No programming needed." },
    value: { es: "Gratis", en: "Free" }, intake: "rolling", countries: "all",
    roles: ["entrepreneur","student","researcher","government","business","educator","investor","civil"], interests: ["skills"],
    requirements: { es: "Revisa en el sitio qué idiomas están disponibles.", en: "Check the site for available languages." },
    url: "https://www.elementsofai.com/", source: "official", verified: "2026-12-12",
  },
  {
    id: "ms-learn-ai", kind: "learning", title: "Introducción a los conceptos de inteligencia artificial", org: "Microsoft Learn",
    summary: { es: "Módulo de 40 minutos para principiantes, en español.", en: "40-minute beginner module, in Spanish." },
    intake: "rolling", countries: "all",
    roles: ["entrepreneur","student","government","business","educator","civil"], interests: ["skills", "cloud"],
    requirements: { es: "La página no indica requisitos ni costo.", en: "The page states no requirements or cost." },
    url: "https://learn.microsoft.com/es-es/training/modules/get-started-ai-fundamentals/", source: "official", verified: "2026-12-12",
  },
  {
    id: "grow-google-es", kind: "learning", title: "Cursos de IA de Grow with Google", org: "Google",
    summary: { es: "Selección de cursos para principiantes, incluido uno gratuito de 2 horas sobre IA y productividad.", en: "Beginner courses, including a free 2-hour course on AI and productivity (Spanish page)." },
    intake: "rolling", countries: null,
    roles: ["entrepreneur","student","business","educator"], interests: ["skills"],
    requirements: { es: "Algunos cursos tienen costo o condiciones de suscripción. Léelas antes de inscribirte.", en: "Some courses cost money or carry subscription terms. Read them before enrolling." },
    url: "https://grow.google/intl/es/ai-opportunity/", source: "official", verified: "2026-12-12",
  },
  {
    id: "amerinli", kind: "learning", title: "AmeriNLI", org: "GENIA Americas",
    summary: { es: "Aporta ejemplos en tu variedad de español a un conjunto de datos abierto de la región.", en: "Contribute examples in your variety of Spanish to an open regional dataset." },
    intake: "rolling", countries: "all",
    roles: ["student","researcher","educator","civil"], interests: ["research", "skills", "impact"],
    requirements: { es: "Cuenta de GitHub. Proyecto en etapa temprana.", en: "A GitHub account. Early-stage project." },
    url: "https://github.com/GENIA-Americas/multimodal-ai-americas", source: "official", verified: "2026-12-12",
  },
];
