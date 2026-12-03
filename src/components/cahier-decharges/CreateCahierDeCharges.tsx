import { useState, useCallback } from "react";
import { FileText, Upload, AlertCircle, CheckCircle, X, Save, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

// Types for the cahier des charges analysis result
type AnalysisResult = {
  id: string;
  project_id: string;
  title: string;
  general_information: {
    project_name: string;
    client: string;
    location: string;
    project_date: string;
    budget: string;
    description: string;
  };
  objectives: string[];
  scope: {
    in_scope: string[];
    out_of_scope: string[];
    description: string;
  };
  functional_requirements: {
    id: string;
    title: string;
    description: string;
    priority: "élevé" | "moyen" | "faible";
  }[];
  technical_requirements: {
    id: string;
    title: string;
    description: string;
    category: "structure" | "mécanique" | "électricité" | "géo" | "équipement" | "ambiance";
  }[];
  constraints: {
    id: string;
    title: string;
    description: string;
    type: "réglementaire" | "financière" | "temporaire" | "technique" | "materiel" | "société";
  }[];
  timeline: {
    phases: {
      phase: string;
      start: string;
      end: string;
      duration: string;
      deliverables: string;
    }[];
    overall_duration_months: number;
  };
  deliverables: {
    id: string;
    title: string;
    description: string;
    acceptance_criteria: string;
    format: string;
  }[];
  risks: {
    id: string;
    title: string;
    description: string;
    severity: "critique" | "modéré" | "faible";
  }[];
  analysis_status: "pending" | "completed" | "error";
  created_at: string;
  updated_at: string;
};

export function CreateCahierDeCharges({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  // Trigger IA generation with Algerian norms
  const generateCahier = useCallback(async () => {
    setGenerating(true);
    setError(null);
    setSuccess(null);

    try {
      // Call the API to generate cahier des charges
      const res = await fetch("/api/cahier-decharges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId,
          title: `${projectName} - Cahier des charges`,
        }),
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || `Erreur ${res.status}`);
      }

      const data = await res.json() as AnalysisResult;
      setGenerating(false);
      setSuccess("Cahier des charges généré avec succès !");

      // Save to project
      await saveToProject(projectId, data);

      // Navigate back to reports or cahier de charges tab
      setTimeout(() => {
        navigate({ to: "/projects/$projectId", params: { projectId } });
      }, 1500);
    } catch (e) {
      setGenerating(false);
      setError(e instanceof Error ? e.message : "Erreur inattendue");
    }
  }, [projectId, projectName, navigate]);

  // Save to Supabase
  const saveToProject = useCallback(async (pid: string, data: AnalysisResult) => {
    try {
      const res = await fetch("/api/cahier-decharges/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectId: pid, cahierId: data.id }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Erreur sauvegarde");
      }
      return await res.json();
    } catch (e) {
      console.error("Save error:", e);
      throw e;
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <FileText className="h-5 w-5 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">Nouveau Cahier de Charges</h1>
          <p className="text-muted-foreground text-sm">
            Générez un cahier des charges structuré pour le projet {projectName}
            en intégrant les normes de construction algériennes.
          </p>
        </div>
      </div>

      {/* Generation section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Génération IA du Cahier des Charges
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Project info preview */}
            <div className="bg-card p-3 rounded-md">
              <p className="font-medium text-sm">Projet :</p>
              <p className="font-display font-bold text-primary">{projectName}</p>
            </div>

            {/* Generation action */}
            {generating ? (
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="font-medium">Génération en cours...</p>
                  <p className="text-sm text-muted-foreground">
                    L'IA analyse les normes algériennes en cours...
                  </p>
                </div>
              </div>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={generateCahier}
                disabled={loading}
              >
                <Save className="h-4 w-4 mr-2" />
                Générer le Cahier des Charges IA
              </Button>
            )}

            {/* Error/Success messages */}
            {error && (
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <p className="text-sm text-destructive">{error}</p>
                </CardContent>
              </Card>
            )}

            {success && (
              <Card>
                <CardContent className="flex items-center gap-3 p-4">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <p className="text-sm text-green-600">{success}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
