export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_usage: {
        Row: {
          analysis_count: number
          created_at: string
          period_start: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_count?: number
          created_at?: string
          period_start: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_count?: number
          created_at?: string
          period_start?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cahier_versions: {
        Row: {
          cahier_id: string
          created_at: string
          id: string
          snapshot: NonNullable<Json>
          user_id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          cahier_id: string
          created_at?: string
          id?: string
          snapshot: NonNullable<Json>
          user_id: string
          version_number: number
        }
        Update: {
          cahier_id?: string
          created_at?: string
          id?: string
          snapshot?: NonNullable<Json>
          user_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "cahier_versions_cahier_id_fkey"
            columns: ["cahier_id"]
            isOneToOne: false
            referencedRelation: "cahiers_decharges"
            referencedColumns: ["id"]
          },
        ]
      }
      cahiers_decharges: {
        Row: {
          analysis_status: string | null
          constraints: string | null
          country_code: string | null
          created_at: string
          deliverables: string | null
          document_status: string
          domain: string | null
          functional_requirements: string | null
          general_information: string | null
          id: string
          language: string
          normative_matrix: NonNullable<Json>
          objectives: string | null
          project_id: string
          project_inputs: NonNullable<Json>
          scope: string | null
          source_document_id: string | null
          structured_parts: NonNullable<Json>
          summary: string | null
          technical_requirements: string | null
          timeline: string | null
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_status?: string | null
          constraints?: string | null
          country_code?: string | null
          created_at?: string
          deliverables?: string | null
          document_status?: string
          domain?: string | null
          functional_requirements?: string | null
          general_information?: string | null
          id?: string
          language?: string
          normative_matrix?: NonNullable<Json>
          objectives?: string | null
          project_id: string
          project_inputs?: NonNullable<Json>
          scope?: string | null
          source_document_id?: string | null
          structured_parts?: NonNullable<Json>
          summary?: string | null
          technical_requirements?: string | null
          timeline?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_status?: string | null
          constraints?: string | null
          country_code?: string | null
          created_at?: string
          deliverables?: string | null
          document_status?: string
          domain?: string | null
          functional_requirements?: string | null
          general_information?: string | null
          id?: string
          language?: string
          normative_matrix?: NonNullable<Json>
          objectives?: string | null
          project_id?: string
          project_inputs?: NonNullable<Json>
          scope?: string | null
          source_document_id?: string | null
          structured_parts?: NonNullable<Json>
          summary?: string | null
          technical_requirements?: string | null
          timeline?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      document_groups: {
        Row: { created_at: string; id: string; project_id: string; user_id: string }
        Insert: { created_at?: string; id?: string; project_id: string; user_id?: string }
        Update: { created_at?: string; id?: string; project_id?: string; user_id?: string }
        Relationships: [{ foreignKeyName: "document_groups_project_id_fkey"; columns: ["project_id"]; isOneToOne: false; referencedRelation: "projects"; referencedColumns: ["id"] }]
      }
      documents: {
        Row: {
          created_at: string
          extracted_text: string | null
          id: string
          kind: string
          mime: string
          name: string
          project_id: string
          size: number
          storage_path: string
          user_id: string
          version_group_id: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extracted_text?: string | null
          id?: string
          kind?: string
          mime: string
          name: string
          project_id: string
          size?: number
          storage_path: string
          user_id?: string
          version_group_id: string
          version_number?: number
        }
        Update: {
          created_at?: string
          extracted_text?: string | null
          id?: string
          kind?: string
          mime?: string
          name?: string
          project_id?: string
          size?: number
          storage_path?: string
          user_id?: string
          version_group_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "documents_version_group_fkey"
            columns: ["version_group_id"]
            isOneToOne: false
            referencedRelation: "document_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      normative_references: {
        Row: {
          country_codes: string[]
          created_at: string
          domains: string[]
          edition: string | null
          id: string
          identity_checked_on: string | null
          identity_status: string
          issuer: string
          license_note: string
          reference_code: string
          source_note: string
          source_url: string
          title: string
          validity_checked_on: string | null
          validity_status: string
        }
        ComputedFields: never
        Insert: {
          country_codes?: string[]
          created_at?: string
          domains: string[]
          edition?: string | null
          id?: string
          identity_checked_on?: string | null
          identity_status?: string
          issuer: string
          license_note?: string
          reference_code: string
          source_note: string
          source_url: string
          title: string
          validity_checked_on?: string | null
          validity_status?: string
        }
        Update: {
          country_codes?: string[]
          created_at?: string
          domains?: string[]
          edition?: string | null
          id?: string
          identity_checked_on?: string | null
          identity_status?: string
          issuer?: string
          license_note?: string
          reference_code?: string
          source_note?: string
          source_url?: string
          title?: string
          validity_checked_on?: string | null
          validity_status?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          name: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          content: string
          created_at: string
          id: string
          project_id: string
          question: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          project_id: string
          question?: string
          title: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          project_id?: string
          question?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          payment_id: string | null
          payment_provider: string
          plan: string
          status: string
          trial_ends_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at?: string
          id?: string
          payment_id?: string | null
          payment_provider?: string
          plan?: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          payment_id?: string | null
          payment_provider?: string
          plan?: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      consume_ai_analysis: {
        Args: { p_limit: number; p_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
