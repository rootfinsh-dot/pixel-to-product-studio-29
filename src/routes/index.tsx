import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  FileSearch,
  FileText,
  FolderKanban,
  HardHat,
  Layers3,
  Ruler,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BATI DOC AI — L’assistant documentaire des professionnels du BTP" },
      {
        name: "description",
        content:
          "Centralisez vos projets, analysez vos documents de chantier avec l’IA et retrouvez vos réponses dans des rapports PDF.",
      },
      { property: "og:title", content: "BATI DOC AI — L’assistant documentaire des professionnels du BTP" },
      {
        property: "og:description",
        content: "Projets, documents, analyses IA et rapports PDF pour les professionnels du BTP.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  {
    icon: FolderKanban,
    title: "Un espace par projet",
    description: "Retrouvez au même endroit vos fichiers, vos échanges et les rapports générés.",
  },
  {
    icon: FileSearch,
    title: "Des documents à explorer",
    description: "Ajoutez plans, PDF, devis et pièces écrites pour interroger leur contenu.",
  },
  {
    icon: Ruler,
    title: "Une aide pour vos analyses",
    description: "Demandez des synthèses, des comparaisons ou des repères sur les quantités et surfaces.",
  },
  {
    icon: FileText,
    title: "Des réponses à conserver",
    description: "Vos analyses sont enregistrées et peuvent être exportées en rapport PDF.",
  },
];

function Home() {
  return (
    <div className="min-h-dvh bg-background">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:shadow-lg">
        Aller au contenu
      </a>
      <header className="border-b border-border bg-background/95">
        <nav aria-label="Navigation principale" className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true">
            <HardHat className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">BATI DOC AI</span>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/auth" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Connexion</Link>
            <Link to="/projects" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Mes projets</Link>
            <Link to="/auth" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Créer mon espace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <main id="contenu">
        <section className="blueprint overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-24">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background/90 px-3 py-1.5 font-mono text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" /> Espace de travail pour le BTP
              </p>
              <h1 className="mt-6 max-w-2xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Vos documents de chantier. <span className="text-primary">Mieux exploités.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                BATI DOC AI vous aide à organiser vos pièces projet, à en comprendre le contenu et à transformer vos questions en analyses faciles à retrouver.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to="/auth" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-sm hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Démarrer avec BATI DOC AI <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="#fonctionnalites" className="inline-flex min-h-12 items-center justify-center rounded-md border border-border bg-background px-5 py-3 font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  Découvrir les fonctionnalités
                </a>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Pour les architectes, ingénieurs et équipes d’études.</p>
            </div>

            <div className="mx-auto w-full max-w-lg" aria-hidden="true">
              <div className="rounded-xl border border-border bg-card p-3 shadow-xl sm:p-4">
                <div className="flex items-center justify-between border-b border-border px-2 pb-4">
                  <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-primary"><Layers3 className="h-4 w-4" /></span><div><p className="text-xs text-muted-foreground">PROJET</p><p className="font-display font-bold">Résidence — Lot structure</p></div></div>
                  <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">Espace projet</span>
                </div>
                <div className="grid gap-3 p-2 pt-4 sm:grid-cols-[.8fr_1.2fr]">
                  <div className="rounded-lg border border-border bg-background p-3">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Documents</p>
                    <div className="space-y-2"><DocumentRow name="Plan de structure.pdf" /><DocumentRow name="Quantitatif — v2.pdf" /><DocumentRow name="CCTP gros œuvre.pdf" /></div>
                  </div>
                  <div className="rounded-lg bg-muted/70 p-3">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Analyse enregistrée</p>
                    <div className="rounded-md border border-border bg-card p-3"><p className="text-sm font-semibold">Synthèse des pièces</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Les documents du projet sont regroupés. Posez une question pour examiner leur contenu et retrouver les éléments utiles.</p><div className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Rapport disponible en PDF</div></div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-muted-foreground">Un aperçu illustratif de votre espace de travail</p>
            </div>
          </div>
        </section>

        <section id="fonctionnalites" aria-labelledby="features-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl"><p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">Du dossier à l’analyse</p><h2 id="features-title" className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Les outils pour garder le fil de vos projets</h2><p className="mt-4 text-muted-foreground">Un espace clair pour travailler avec vos documents et retrouver les résultats de vos échanges.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/40">
                <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
          <aside className="mt-8 flex gap-3 rounded-lg border border-border bg-muted/50 p-4 text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><p>Les analyses assistées facilitent l’exploration de vos pièces. Vérifiez les informations importantes à partir des documents du projet et de votre expertise métier.</p></aside>
        </section>

        <section className="border-t border-border bg-secondary text-secondary-foreground">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div><h2 className="font-display text-2xl font-bold">Prêt à retrouver vos projets au même endroit ?</h2><p className="mt-2 text-sm text-secondary-foreground/90">Créez votre espace et commencez avec vos documents.</p></div>
            <Link to="/auth" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary">Créer mon espace <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-5 text-sm text-muted-foreground sm:px-6"><HardHat className="h-4 w-4" aria-hidden="true" /><span className="font-semibold text-foreground">BATI DOC AI</span><span>· L’assistant documentaire pour le BTP</span></footer>
    </div>
  );
}

function DocumentRow({ name }: { name: string }) {
  return <div className="flex min-w-0 items-center gap-2 rounded-md border border-border bg-card px-2 py-2"><FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><span className="truncate text-xs">{name}</span></div>;
}
