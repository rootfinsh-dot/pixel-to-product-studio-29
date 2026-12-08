import { createFileRoute } from "@tanstack/react-router";
import { CahierDeCharges } from "@/components/cahier-decharges/CahierDeCharges";
import { CahierGeneratorForm } from "@/components/cahier-decharges/CahierGeneratorForm";
import { useState } from "react";
import { Sparkles, FileText } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/projects/cahier-decharges")({
  head: () => ({
    meta: [
      { title: "Générateur de cahiers des charges — BATI DOC AI" },
      { name: "description", content: "Préparer et analyser un cahier des charges BTP." },
      { property: "og:title", content: "Générateur de cahiers des charges — BATI DOC AI" },
      { property: "og:description", content: "Préparer et analyser un cahier des charges BTP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CahierDeChargesRoute,
});

function CahierDeChargesRoute() {
  const [generatedData, setGeneratedData] = useState<any>(null);

  return (
    <div className="container mx-auto p-6 space-y-8 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Sparkles className="w-6 h-6" />
            </div>
            Cahier des Charges & Normes BTP
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Générez intelligemment votre cahier des charges à partir de vos données ou analysez vos
            documents existants.
          </p>
        </div>
      </div>

      <Tabs defaultValue="generator" className="space-y-6">
        <TabsList className="bg-slate-900/80 border border-white/10 p-1.5 rounded-xl">
          <TabsTrigger
            value="generator"
            className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white"
          >
            <Sparkles className="w-4 h-4 mr-2" /> Générateur Intelligent
          </TabsTrigger>
          <TabsTrigger
            value="analyzer"
            className="rounded-lg data-[state=active]:bg-indigo-600 data-[state=active]:text-white"
          >
            <FileText className="w-4 h-4 mr-2" /> Analyseur de Fichiers
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generator" className="space-y-6">
          <CahierGeneratorForm onGenerated={(data) => setGeneratedData(data)} />

          {generatedData && (
            <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 backdrop-blur-xl p-6 shadow-2xl space-y-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> Résultat Généré avec Succès
              </h3>
              <pre className="p-4 rounded-xl bg-slate-950/80 text-indigo-200 text-xs overflow-x-auto border border-white/5 font-mono">
                {JSON.stringify(generatedData, null, 2)}
              </pre>
            </div>
          )}
        </TabsContent>

        <TabsContent value="analyzer">
          <CahierDeCharges />
        </TabsContent>
      </Tabs>
    </div>
  );
}
