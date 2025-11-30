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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      action_history: {
        Row: {
          action_type: string
          created_at: string
          description: string
          id: string
          metadata: Json | null
          tenant_id: string
          user_id: string | null
        }
        Insert: {
          action_type: string
          created_at?: string
          description: string
          id?: string
          metadata?: Json | null
          tenant_id: string
          user_id?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          description?: string
          id?: string
          metadata?: Json | null
          tenant_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "action_history_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_configurations: {
        Row: {
          ask_name_on_first_contact: boolean
          business_description: string | null
          business_name: string | null
          created_at: string
          id: string
          language_detection_enabled: boolean
          max_tokens: number | null
          operating_hours: Json | null
          services: Json | null
          system_prompt: string
          temperature: number | null
          tenant_id: string
          updated_at: string
        }
        Insert: {
          ask_name_on_first_contact?: boolean
          business_description?: string | null
          business_name?: string | null
          created_at?: string
          id?: string
          language_detection_enabled?: boolean
          max_tokens?: number | null
          operating_hours?: Json | null
          services?: Json | null
          system_prompt?: string
          temperature?: number | null
          tenant_id: string
          updated_at?: string
        }
        Update: {
          ask_name_on_first_contact?: boolean
          business_description?: string | null
          business_name?: string | null
          created_at?: string
          id?: string
          language_detection_enabled?: boolean
          max_tokens?: number | null
          operating_hours?: Json | null
          services?: Json | null
          system_prompt?: string
          temperature?: number | null
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_configurations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          contact_id: string
          conversation_id: string
          created_at: string
          id: string
          notes: string | null
          scheduled_for: string
          service_type: string | null
          status: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          contact_id: string
          conversation_id: string
          created_at?: string
          id?: string
          notes?: string | null
          scheduled_for: string
          service_type?: string | null
          status?: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          contact_id?: string
          conversation_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          scheduled_for?: string
          service_type?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_tag_relations: {
        Row: {
          contact_id: string
          created_at: string
          tag_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          tag_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_tag_relations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_tag_relations_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "conversation_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          last_interaction_at: string | null
          name: string | null
          notes: string | null
          phone_number: string
          tags: string[] | null
          tenant_id: string
          updated_at: string
          whatsapp_id: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          last_interaction_at?: string | null
          name?: string | null
          notes?: string | null
          phone_number: string
          tags?: string[] | null
          tenant_id: string
          updated_at?: string
          whatsapp_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          last_interaction_at?: string | null
          name?: string | null
          notes?: string | null
          phone_number?: string
          tags?: string[] | null
          tenant_id?: string
          updated_at?: string
          whatsapp_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contacts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_contexts: {
        Row: {
          ai_summary: string | null
          appointment_suggested: boolean | null
          conversation_id: string
          created_at: string
          customer_case_type: string | null
          customer_language: string | null
          customer_name: string | null
          customer_needs: Json | null
          customer_objective: string | null
          first_interaction_at: string | null
          id: string
          key_topics: string[] | null
          last_ai_response_at: string | null
          questions_asked: Json | null
          sentiment: string | null
          services_recommended: Json | null
          summary_last_updated_at: string | null
          updated_at: string
        }
        Insert: {
          ai_summary?: string | null
          appointment_suggested?: boolean | null
          conversation_id: string
          created_at?: string
          customer_case_type?: string | null
          customer_language?: string | null
          customer_name?: string | null
          customer_needs?: Json | null
          customer_objective?: string | null
          first_interaction_at?: string | null
          id?: string
          key_topics?: string[] | null
          last_ai_response_at?: string | null
          questions_asked?: Json | null
          sentiment?: string | null
          services_recommended?: Json | null
          summary_last_updated_at?: string | null
          updated_at?: string
        }
        Update: {
          ai_summary?: string | null
          appointment_suggested?: boolean | null
          conversation_id?: string
          created_at?: string
          customer_case_type?: string | null
          customer_language?: string | null
          customer_name?: string | null
          customer_needs?: Json | null
          customer_objective?: string | null
          first_interaction_at?: string | null
          id?: string
          key_topics?: string[] | null
          last_ai_response_at?: string | null
          questions_asked?: Json | null
          sentiment?: string | null
          services_recommended?: Json | null
          summary_last_updated_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_contexts_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: true
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_tag_relations: {
        Row: {
          conversation_id: string
          created_at: string
          created_by: string | null
          tag_id: string
        }
        Insert: {
          conversation_id: string
          created_at?: string
          created_by?: string | null
          tag_id: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          created_by?: string | null
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_tag_relations_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_tag_relations_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "conversation_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_tags: {
        Row: {
          category: string | null
          color: string | null
          created_at: string
          id: string
          name: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          color?: string | null
          created_at?: string
          id?: string
          name: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_tags_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          assigned_to: string | null
          contact_id: string
          created_at: string
          evolution_instance_id: string | null
          id: string
          is_ai_active: boolean
          last_message: string | null
          last_message_at: string | null
          phone_number: string
          provider: Database["public"]["Enums"]["message_provider"]
          status: Database["public"]["Enums"]["conversation_status"]
          tenant_id: string
          unread_count: number
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          contact_id: string
          created_at?: string
          evolution_instance_id?: string | null
          id?: string
          is_ai_active?: boolean
          last_message?: string | null
          last_message_at?: string | null
          phone_number: string
          provider?: Database["public"]["Enums"]["message_provider"]
          status?: Database["public"]["Enums"]["conversation_status"]
          tenant_id: string
          unread_count?: number
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          contact_id?: string
          created_at?: string
          evolution_instance_id?: string | null
          id?: string
          is_ai_active?: boolean
          last_message?: string | null
          last_message_at?: string | null
          phone_number?: string
          provider?: Database["public"]["Enums"]["message_provider"]
          status?: Database["public"]["Enums"]["conversation_status"]
          tenant_id?: string
          unread_count?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_evolution_instance_id_fkey"
            columns: ["evolution_instance_id"]
            isOneToOne: false
            referencedRelation: "evolution_instances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      evolution_instances: {
        Row: {
          api_key: string
          connection_state: string | null
          created_at: string | null
          display_name: string | null
          error_message: string | null
          id: string
          instance_id: string | null
          instance_name: string
          last_connected_at: string | null
          last_webhook_received_at: string | null
          phone_number: string | null
          qr_code: string | null
          qr_code_updated_at: string | null
          status: string
          tenant_id: string
          updated_at: string | null
          webhook_configured: boolean | null
        }
        Insert: {
          api_key: string
          connection_state?: string | null
          created_at?: string | null
          display_name?: string | null
          error_message?: string | null
          id?: string
          instance_id?: string | null
          instance_name: string
          last_connected_at?: string | null
          last_webhook_received_at?: string | null
          phone_number?: string | null
          qr_code?: string | null
          qr_code_updated_at?: string | null
          status?: string
          tenant_id: string
          updated_at?: string | null
          webhook_configured?: boolean | null
        }
        Update: {
          api_key?: string
          connection_state?: string | null
          created_at?: string | null
          display_name?: string | null
          error_message?: string | null
          id?: string
          instance_id?: string | null
          instance_name?: string
          last_connected_at?: string | null
          last_webhook_received_at?: string | null
          phone_number?: string | null
          qr_code?: string | null
          qr_code_updated_at?: string | null
          status?: string
          tenant_id?: string
          updated_at?: string | null
          webhook_configured?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "evolution_instances_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      evolution_webhook_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          event_type: string
          id: string
          instance_name: string
          payload: Json
          processed: boolean | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          instance_name: string
          payload: Json
          processed?: boolean | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          instance_name?: string
          payload?: Json
          processed?: boolean | null
        }
        Relationships: []
      }
      invitations: {
        Row: {
          accepted: boolean | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
        }
        Insert: {
          accepted?: boolean | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
        }
        Update: {
          accepted?: boolean | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          evolution_instance_name: string | null
          evolution_message_id: string | null
          id: string
          is_read: boolean
          media_metadata: Json | null
          media_url: string | null
          message_type: Database["public"]["Enums"]["message_type"]
          meta_message_id: string | null
          meta_waba_id: string | null
          provider: Database["public"]["Enums"]["message_provider"]
          sender_id: string | null
          sender_type: Database["public"]["Enums"]["sender_type"]
          sent_at: string
          tenant_id: string
          transcription: string | null
          twilio_error_code: number | null
          twilio_error_message: string | null
          twilio_message_sid: string | null
          twilio_price: number | null
          twilio_price_unit: string | null
          twilio_status: string | null
        }
        Insert: {
          content: string
          conversation_id: string
          evolution_instance_name?: string | null
          evolution_message_id?: string | null
          id?: string
          is_read?: boolean
          media_metadata?: Json | null
          media_url?: string | null
          message_type?: Database["public"]["Enums"]["message_type"]
          meta_message_id?: string | null
          meta_waba_id?: string | null
          provider?: Database["public"]["Enums"]["message_provider"]
          sender_id?: string | null
          sender_type: Database["public"]["Enums"]["sender_type"]
          sent_at?: string
          tenant_id: string
          transcription?: string | null
          twilio_error_code?: number | null
          twilio_error_message?: string | null
          twilio_message_sid?: string | null
          twilio_price?: number | null
          twilio_price_unit?: string | null
          twilio_status?: string | null
        }
        Update: {
          content?: string
          conversation_id?: string
          evolution_instance_name?: string | null
          evolution_message_id?: string | null
          id?: string
          is_read?: boolean
          media_metadata?: Json | null
          media_url?: string | null
          message_type?: Database["public"]["Enums"]["message_type"]
          meta_message_id?: string | null
          meta_waba_id?: string | null
          provider?: Database["public"]["Enums"]["message_provider"]
          sender_id?: string | null
          sender_type?: Database["public"]["Enums"]["sender_type"]
          sent_at?: string
          tenant_id?: string
          transcription?: string | null
          twilio_error_code?: number | null
          twilio_error_message?: string | null
          twilio_message_sid?: string | null
          twilio_price?: number | null
          twilio_price_unit?: string | null
          twilio_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_business_accounts: {
        Row: {
          access_token_vault_id: string | null
          business_name: string | null
          config_id: string | null
          created_at: string
          display_phone_number: string
          error_message: string | null
          id: string
          metadata: Json | null
          phone_number_id: string
          status: string
          tenant_id: string
          token_expires_at: string | null
          updated_at: string
          waba_id: string
        }
        Insert: {
          access_token_vault_id?: string | null
          business_name?: string | null
          config_id?: string | null
          created_at?: string
          display_phone_number: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          phone_number_id: string
          status?: string
          tenant_id: string
          token_expires_at?: string | null
          updated_at?: string
          waba_id: string
        }
        Update: {
          access_token_vault_id?: string | null
          business_name?: string | null
          config_id?: string | null
          created_at?: string
          display_phone_number?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          phone_number_id?: string
          status?: string
          tenant_id?: string
          token_expires_at?: string | null
          updated_at?: string
          waba_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_business_accounts_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          id: string
          meta_account_id: string | null
          processed: boolean
          processed_at: string | null
          raw_payload: Json
          tenant_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          id?: string
          meta_account_id?: string | null
          processed?: boolean
          processed_at?: string | null
          raw_payload: Json
          tenant_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          id?: string
          meta_account_id?: string | null
          processed?: boolean
          processed_at?: string | null
          raw_payload?: Json
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_webhook_events_meta_account_id_fkey"
            columns: ["meta_account_id"]
            isOneToOne: false
            referencedRelation: "meta_business_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_webhook_events_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          tenant_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          tenant_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          tenant_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string
          current_month_conversations: number
          current_period_end: string
          current_period_start: string
          has_advanced_ai: boolean
          has_auto_scheduling: boolean
          has_pricing_info: boolean
          has_priority_support: boolean
          id: string
          monthly_conversation_limit: number
          plan_type: Database["public"]["Enums"]["subscription_plan"]
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          tenant_id: string
          trial_ends_at: string | null
          trial_phone_number: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          current_month_conversations?: number
          current_period_end: string
          current_period_start: string
          has_advanced_ai?: boolean
          has_auto_scheduling?: boolean
          has_pricing_info?: boolean
          has_priority_support?: boolean
          id?: string
          monthly_conversation_limit: number
          plan_type?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tenant_id: string
          trial_ends_at?: string | null
          trial_phone_number?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_month_conversations?: number
          current_period_end?: string
          current_period_start?: string
          has_advanced_ai?: boolean
          has_auto_scheduling?: boolean
          has_pricing_info?: boolean
          has_priority_support?: boolean
          id?: string
          monthly_conversation_limit?: number
          plan_type?: Database["public"]["Enums"]["subscription_plan"]
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          tenant_id?: string
          trial_ends_at?: string | null
          trial_phone_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: true
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          evolution_customer_id: string | null
          id: string
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          evolution_customer_id?: string | null
          id?: string
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          evolution_customer_id?: string | null
          id?: string
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      usage_logs: {
        Row: {
          agent_messages: number
          ai_messages: number
          billing_month: string
          conversation_id: string
          conversation_started_at: string
          created_at: string
          id: string
          message_count: number
          tenant_id: string
        }
        Insert: {
          agent_messages?: number
          ai_messages?: number
          billing_month: string
          conversation_id: string
          conversation_started_at?: string
          created_at?: string
          id?: string
          message_count?: number
          tenant_id: string
        }
        Update: {
          agent_messages?: number
          ai_messages?: number
          billing_month?: string
          conversation_id?: string
          conversation_started_at?: string
          created_at?: string
          id?: string
          message_count?: number
          tenant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_logs_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_logs_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          tenant_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          tenant_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      ai_performance_metrics: {
        Row: {
          ai_messages: number | null
          avg_response_time_seconds: number | null
          conversations_handled: number | null
          customer_messages: number | null
          date: string | null
          tenant_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_conversation_limit: {
        Args: { _tenant_id: string }
        Returns: boolean
      }
      get_user_tenant_id: { Args: { _user_id: string }; Returns: string }
      has_role_in_tenant: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _tenant_id: string
          _user_id: string
        }
        Returns: boolean
      }
      increment_conversation_count: {
        Args: { _tenant_id: string }
        Returns: undefined
      }
      reset_monthly_conversation_count: {
        Args: { _tenant_id: string }
        Returns: undefined
      }
      user_belongs_to_tenant: {
        Args: { _tenant_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "owner" | "admin" | "atendente"
      conversation_status: "active" | "pending" | "closed"
      message_provider: "twilio" | "meta" | "evolution"
      message_type: "text" | "image" | "audio" | "video" | "document"
      sender_type: "customer" | "ai" | "agent"
      subscription_plan: "small_business" | "professional" | "enterprise"
      subscription_status: "active" | "past_due" | "canceled" | "trialing"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["owner", "admin", "atendente"],
      conversation_status: ["active", "pending", "closed"],
      message_provider: ["twilio", "meta", "evolution"],
      message_type: ["text", "image", "audio", "video", "document"],
      sender_type: ["customer", "ai", "agent"],
      subscription_plan: ["small_business", "professional", "enterprise"],
      subscription_status: ["active", "past_due", "canceled", "trialing"],
    },
  },
} as const
