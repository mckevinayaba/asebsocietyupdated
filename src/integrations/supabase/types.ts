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
      account_restrictions: {
        Row: {
          created_at: string
          created_by: string
          ends_at: string | null
          id: string
          level: string
          message_to_user: string
          reason: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          ends_at?: string | null
          id?: string
          level: string
          message_to_user?: string
          reason: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          ends_at?: string | null
          id?: string
          level?: string
          message_to_user?: string
          reason?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_restrictions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id?: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmarks: {
        Row: {
          content_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          content_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_memberships: {
        Row: {
          circle_key: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          circle_key: string
          joined_at?: string
          user_id: string
        }
        Update: {
          circle_key?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          attribution: string
          author_id: string
          body: string
          chapter_id: string | null
          consent_edit: boolean
          consent_publish: boolean
          country: string
          created_at: string
          details: NonNullable<Json>
          evidence_class: string
          featured: boolean
          hidden_by_moderator: boolean
          id: string
          kind: string
          media: NonNullable<Json>
          parent_id: string | null
          published_at: string | null
          repost_of: string | null
          scheduled_for: string | null
          slug: string
          status: string
          summary: string
          title: string
          topics: string[]
          updated_at: string
          visibility: string
          voices_category: string | null
          content_fingerprint: string | null
          content_is_live: boolean | null
        }
        ComputedFields: "content_fingerprint" | "content_is_live"
        Insert: {
          attribution?: string
          author_id?: string
          body: string
          chapter_id?: string | null
          consent_edit?: boolean
          consent_publish?: boolean
          country?: string
          created_at?: string
          details?: NonNullable<Json>
          evidence_class?: string
          featured?: boolean
          hidden_by_moderator?: boolean
          id?: string
          kind: string
          media?: NonNullable<Json>
          parent_id?: string | null
          published_at?: string | null
          repost_of?: string | null
          scheduled_for?: string | null
          slug: string
          status?: string
          summary?: string
          title?: string
          topics?: string[]
          updated_at?: string
          visibility?: string
          voices_category?: string | null
        }
        Update: {
          attribution?: string
          author_id?: string
          body?: string
          chapter_id?: string | null
          consent_edit?: boolean
          consent_publish?: boolean
          country?: string
          created_at?: string
          details?: NonNullable<Json>
          evidence_class?: string
          featured?: boolean
          hidden_by_moderator?: boolean
          id?: string
          kind?: string
          media?: NonNullable<Json>
          parent_id?: string | null
          published_at?: string | null
          repost_of?: string | null
          scheduled_for?: string | null
          slug?: string
          status?: string
          summary?: string
          title?: string
          topics?: string[]
          updated_at?: string
          visibility?: string
          voices_category?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_items_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "playbook_chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_repost_of_fkey"
            columns: ["repost_of"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_items_voices_category_fkey"
            columns: ["voices_category"]
            isOneToOne: false
            referencedRelation: "voices_categories"
            referencedColumns: ["key"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_id: string
          created_at: string
          detail: string
          id: string
          reason: string
          reporter_id: string
          resolution_note: string
          status: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          detail?: string
          id?: string
          reason: string
          reporter_id?: string
          resolution_note?: string
          status?: string
        }
        Update: {
          content_id?: string
          created_at?: string
          detail?: string
          id?: string
          reason?: string
          reporter_id?: string
          resolution_note?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_reports_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          body: string
          content_id: string
          created_at: string
          editor_id: string | null
          id: number
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          content_id: string
          created_at?: string
          editor_id?: string | null
          id?: never
          status: string
          title: string
        }
        Update: {
          body?: string
          content_id?: string
          created_at?: string
          editor_id?: string | null
          id?: never
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_revisions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      editorial_reviews: {
        Row: {
          assignee_id: string | null
          content_id: string
          created_at: string
          decision: string
          id: string
          message_to_author: string
          private_note: string
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          content_id: string
          created_at?: string
          decision: string
          id?: string
          message_to_author?: string
          private_note?: string
          reviewer_id?: string
        }
        Update: {
          assignee_id?: string | null
          content_id?: string
          created_at?: string
          decision?: string
          id?: string
          message_to_author?: string
          private_note?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "editorial_reviews_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string
          follower_id: string
          target_key: string
          target_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id?: string
          target_key: string
          target_type: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          target_key?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_pitches: {
        Row: {
          consent: boolean
          contact_email: string
          id: string
          inquiry_type: string
          payload: NonNullable<Json>
          source_page: string
          status: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          contact_email: string
          id?: string
          inquiry_type?: string
          payload: NonNullable<Json>
          source_page?: string
          status?: string
          submitted_at?: string
        }
        Update: {
          consent?: boolean
          contact_email?: string
          id?: string
          inquiry_type?: string
          payload?: NonNullable<Json>
          source_page?: string
          status?: string
          submitted_at?: string
        }
        Relationships: []
      }
      lexicon_concepts: {
        Row: {
          created_at: string
          id: string
          key: string
          position: number
          theme: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          position?: number
          theme: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          position?: number
          theme?: string
        }
        Relationships: []
      }
      lexicon_term_chapters: {
        Row: {
          chapter_id: string
          term_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          term_id: string
        }
        Update: {
          chapter_id?: string
          term_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lexicon_term_chapters_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "playbook_chapters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lexicon_term_chapters_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "lexicon_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      lexicon_term_versions: {
        Row: {
          based_on: string[]
          change_note: string
          created_at: string
          definition: string
          editor_id: string | null
          editorial_note: string
          example: string
          explanation: string
          id: string
          published_at: string | null
          references_list: NonNullable<Json>
          related_concepts: string[]
          state: string
          term_id: string
          usage_note: string
          version: number
          why_it_matters: string
        }
        ComputedFields: never
        Insert: {
          based_on?: string[]
          change_note?: string
          created_at?: string
          definition: string
          editor_id?: string | null
          editorial_note?: string
          example?: string
          explanation?: string
          id?: string
          published_at?: string | null
          references_list?: NonNullable<Json>
          related_concepts?: string[]
          state?: string
          term_id: string
          usage_note?: string
          version: number
          why_it_matters?: string
        }
        Update: {
          based_on?: string[]
          change_note?: string
          created_at?: string
          definition?: string
          editor_id?: string | null
          editorial_note?: string
          example?: string
          explanation?: string
          id?: string
          published_at?: string | null
          references_list?: NonNullable<Json>
          related_concepts?: string[]
          state?: string
          term_id?: string
          usage_note?: string
          version?: number
          why_it_matters?: string
        }
        Relationships: [
          {
            foreignKeyName: "lexicon_term_versions_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "lexicon_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      lexicon_terms: {
        Row: {
          concept_id: string
          created_at: string
          id: string
          language: string
          last_reviewed_on: string | null
          next_review_on: string | null
          published_version: number | null
          slug: string
          status: string
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          concept_id: string
          created_at?: string
          id?: string
          language?: string
          last_reviewed_on?: string | null
          next_review_on?: string | null
          published_version?: number | null
          slug: string
          status?: string
          term: string
          updated_at?: string
        }
        Update: {
          concept_id?: string
          created_at?: string
          id?: string
          language?: string
          last_reviewed_on?: string | null
          next_review_on?: string | null
          published_version?: number | null
          slug?: string
          status?: string
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lexicon_terms_concept_id_fkey"
            columns: ["concept_id"]
            isOneToOne: false
            referencedRelation: "lexicon_concepts"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_applications: {
        Row: {
          city: string
          code_accepted: boolean
          country: string
          created_at: string
          email: string
          focus_areas: string
          id: string
          intent: string
          job_title: string
          membership_type: string
          name: string
          operating_countries: string
          organisation: string
          phone: string
          profile_url: string
          registry_slug: string | null
          review_stage: string
          role: string
          status: string
          work_description: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          code_accepted: boolean
          country: string
          created_at?: string
          email: string
          focus_areas?: string
          id?: string
          intent?: string
          job_title?: string
          membership_type: string
          name: string
          operating_countries?: string
          organisation?: string
          phone?: string
          profile_url?: string
          registry_slug?: string | null
          review_stage?: string
          role: string
          status?: string
          work_description?: string
        }
        Update: {
          city?: string
          code_accepted?: boolean
          country?: string
          created_at?: string
          email?: string
          focus_areas?: string
          id?: string
          intent?: string
          job_title?: string
          membership_type?: string
          name?: string
          operating_countries?: string
          organisation?: string
          phone?: string
          profile_url?: string
          registry_slug?: string | null
          review_stage?: string
          role?: string
          status?: string
          work_description?: string
        }
        Relationships: []
      }
      moderation_appeals: {
        Row: {
          author_id: string
          content_id: string
          created_at: string
          id: string
          message: string
          resolution_note: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content_id: string
          created_at?: string
          id?: string
          message?: string
          resolution_note?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          author_id?: string
          content_id?: string
          created_at?: string
          id?: string
          message?: string
          resolution_note?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "moderation_appeals_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "moderation_appeals_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      moderation_assessments: {
        Row: {
          applied: boolean
          categories: string[]
          content_id: string
          created_at: string
          decision: string
          fingerprint: string
          id: number
          model: string
          provider: string
          public_reason: string
          rule_hits: NonNullable<Json>
          scores: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          applied?: boolean
          categories?: string[]
          content_id: string
          created_at?: string
          decision: string
          fingerprint: string
          id?: never
          model?: string
          provider: string
          public_reason?: string
          rule_hits?: NonNullable<Json>
          scores?: NonNullable<Json>
        }
        Update: {
          applied?: boolean
          categories?: string[]
          content_id?: string
          created_at?: string
          decision?: string
          fingerprint?: string
          id?: never
          model?: string
          provider?: string
          public_reason?: string
          rule_hits?: NonNullable<Json>
          scores?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "moderation_assessments_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_consents: {
        Row: {
          confirmed_at: string | null
          consent_version: string
          consented_at: string
          email: string
          id: string
          provider_reference: string | null
          provider_status: string
          source_page: string
          suppressed_at: string | null
          suppressed_reason: string | null
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          confirmed_at?: string | null
          consent_version: string
          consented_at?: string
          email: string
          id?: string
          provider_reference?: string | null
          provider_status?: string
          source_page: string
          suppressed_at?: string | null
          suppressed_reason?: string | null
          withdrawn_at?: string | null
        }
        Update: {
          confirmed_at?: string | null
          consent_version?: string
          consented_at?: string
          email?: string
          id?: string
          provider_reference?: string | null
          provider_status?: string
          source_page?: string
          suppressed_at?: string | null
          suppressed_reason?: string | null
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          actor_id: string | null
          content_id: string | null
          created_at: string
          id: number
          kind: string
          message: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          content_id?: string | null
          created_at?: string
          id?: never
          kind: string
          message?: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          content_id?: string | null
          created_at?: string
          id?: never
          kind?: string
          message?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partnership_enquiries: {
        Row: {
          consent: boolean
          contact_email: string
          id: string
          inquiry_type: string
          origin_recorded: boolean
          payload: NonNullable<Json>
          source_page: string
          status: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          contact_email: string
          id?: string
          inquiry_type: string
          origin_recorded?: boolean
          payload: NonNullable<Json>
          source_page: string
          status?: string
          submitted_at?: string
        }
        Update: {
          consent?: boolean
          contact_email?: string
          id?: string
          inquiry_type?: string
          origin_recorded?: boolean
          payload?: NonNullable<Json>
          source_page?: string
          status?: string
          submitted_at?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      playbook_chapter_versions: {
        Row: {
          body: string
          chapter_id: string
          created_at: string
          editor_id: string
          id: string
          note: string
          published: boolean
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          chapter_id: string
          created_at?: string
          editor_id?: string
          id?: string
          note?: string
          published?: boolean
          version: number
        }
        Update: {
          body?: string
          chapter_id?: string
          created_at?: string
          editor_id?: string
          id?: string
          note?: string
          published?: boolean
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "playbook_chapter_versions_chapter_id_fkey"
            columns: ["chapter_id"]
            isOneToOne: false
            referencedRelation: "playbook_chapters"
            referencedColumns: ["id"]
          },
        ]
      }
      playbook_chapters: {
        Row: {
          contribution_call: string
          current_version: number
          id: string
          introduction: string
          position: number
          questions: string[]
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contribution_call?: string
          current_version?: number
          id?: string
          introduction?: string
          position: number
          questions?: string[]
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          contribution_call?: string
          current_version?: number
          id?: string
          introduction?: string
          position?: number
          questions?: string[]
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string
          countries_of_operation: string[]
          country: string
          created_at: string
          expertise: string[]
          field_roles: string[]
          guidelines_accepted_at: string | null
          headline: string
          home_preference: string
          id: string
          links: string[]
          name: string
          onboarded_at: string | null
          organisation: string
          participation_paths: string[]
          primary_role: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          bio?: string
          countries_of_operation?: string[]
          country?: string
          created_at?: string
          expertise?: string[]
          field_roles?: string[]
          guidelines_accepted_at?: string | null
          headline?: string
          home_preference?: string
          id: string
          links?: string[]
          name?: string
          onboarded_at?: string | null
          organisation?: string
          participation_paths?: string[]
          primary_role?: string
          visibility?: string
        }
        Update: {
          bio?: string
          countries_of_operation?: string[]
          country?: string
          created_at?: string
          expertise?: string[]
          field_roles?: string[]
          guidelines_accepted_at?: string | null
          headline?: string
          home_preference?: string
          id?: string
          links?: string[]
          name?: string
          onboarded_at?: string | null
          organisation?: string
          participation_paths?: string[]
          primary_role?: string
          visibility?: string
        }
        Relationships: []
      }
      programme_interests: {
        Row: {
          consent: boolean
          contact_email: string
          id: string
          inquiry_type: string
          payload: NonNullable<Json>
          source_page: string
          status: string
          submitted_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent?: boolean
          contact_email: string
          id?: string
          inquiry_type: string
          payload: NonNullable<Json>
          source_page: string
          status?: string
          submitted_at?: string
          user_id?: string | null
        }
        Update: {
          consent?: boolean
          contact_email?: string
          id?: string
          inquiry_type?: string
          payload?: NonNullable<Json>
          source_page?: string
          status?: string
          submitted_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "programme_interests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reactions: {
        Row: {
          content_id: string
          created_at: string
          kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          kind: string
          user_id?: string
        }
        Update: {
          content_id?: string
          created_at?: string
          kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      registry_submissions: {
        Row: {
          bio: string
          contact_email: string
          contact_name: string
          country: string
          created_at: string
          id: string
          name: string
          record_type: string
          role: string
          source_url: string
          status: string
        }
        ComputedFields: never
        Insert: {
          bio: string
          contact_email: string
          contact_name: string
          country: string
          created_at?: string
          id?: string
          name: string
          record_type: string
          role: string
          source_url: string
          status?: string
        }
        Update: {
          bio?: string
          contact_email?: string
          contact_name?: string
          country?: string
          created_at?: string
          id?: string
          name?: string
          record_type?: string
          role?: string
          source_url?: string
          status?: string
        }
        Relationships: []
      }
      secretariat_audit_log: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          detail: NonNullable<Json>
          id: number
          subject_id: string | null
          subject_type: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          subject_id?: string | null
          subject_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          subject_id?: string | null
          subject_type?: string | null
        }
        Relationships: []
      }
      secretariat_notes: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          subject_id: string
          subject_type: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string
          body: string
          created_at?: string
          id?: string
          subject_id: string
          subject_type: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          subject_id?: string
          subject_type?: string
        }
        Relationships: []
      }
      secretariat_roles: {
        Row: {
          granted_at: string
          granted_note: string
          role: Database["public"]["Enums"]["secretariat_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          granted_note?: string
          role: Database["public"]["Enums"]["secretariat_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_note?: string
          role?: Database["public"]["Enums"]["secretariat_role"]
          user_id?: string
        }
        Relationships: []
      }
      village_brief_checks: {
        Row: {
          addresses_compared: number
          checked_at: string
          checked_by: string
          id: string
          withdrawals_recorded: number
        }
        ComputedFields: never
        Insert: {
          addresses_compared: number
          checked_at?: string
          checked_by: string
          id?: string
          withdrawals_recorded: number
        }
        Update: {
          addresses_compared?: number
          checked_at?: string
          checked_by?: string
          id?: string
          withdrawals_recorded?: number
        }
        Relationships: []
      }
      village_brief_deliveries: {
        Row: {
          attempted_at: string | null
          consent_id: string
          message_id: string | null
          send_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string | null
          consent_id: string
          message_id?: string | null
          send_id: string
          status?: string
        }
        Update: {
          attempted_at?: string | null
          consent_id?: string
          message_id?: string | null
          send_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "village_brief_deliveries_consent_id_fkey"
            columns: ["consent_id"]
            isOneToOne: false
            referencedRelation: "newsletter_consents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "village_brief_deliveries_send_id_fkey"
            columns: ["send_id"]
            isOneToOne: false
            referencedRelation: "village_brief_sends"
            referencedColumns: ["id"]
          },
        ]
      }
      village_brief_gate_owner: {
        Row: {
          designated_at: string
          id: number
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          designated_at?: string
          id: number
          owner_id: string
        }
        Update: {
          designated_at?: string
          id?: number
          owner_id?: string
        }
        Relationships: []
      }
      village_brief_sends: {
        Row: {
          completed_at: string | null
          id: string
          issue_id: string
          recipients: number
          started_at: string
          started_by: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          issue_id: string
          recipients: number
          started_at?: string
          started_by: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          issue_id?: string
          recipients?: number
          started_at?: string
          started_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "village_brief_sends_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: true
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      voices_categories: {
        Row: {
          active: boolean
          description: string
          key: string
          name: string
          position: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          description?: string
          key: string
          name: string
          position?: number
        }
        Update: {
          active?: boolean
          description?: string
          key?: string
          name?: string
          position?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_edit_content: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_moderate: { Args: Record<PropertyKey, never>; Returns: boolean }
      community_mode: { Args: Record<PropertyKey, never>; Returns: string }
      content_authors: {
        Args: { ids: string[] }
        Returns: {
          content_id: string
          country: string
          display_name: string
          headline: string
          profile_id: string
        }[]
      }
      content_engagement: {
        Args: { ids: string[] }
        Returns: {
          appreciations: number
          content_id: string
          responses: number
          useful: number
        }[]
      }
      content_fingerprint: {
        Args: {
          item: Omit<
            Database["public"]["Tables"]["content_items"]["Row"],
            Database["public"]["Tables"]["content_items"]["ComputedFields"]
          >
        }
        Returns: string
      }
      content_is_live: {
        Args: {
          item: Omit<
            Database["public"]["Tables"]["content_items"]["Row"],
            Database["public"]["Tables"]["content_items"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      content_submitters: {
        Args: { ids: string[] }
        Returns: {
          author_id: string
          content_id: string
          email: string
          name: string
        }[]
      }
      follower_count: { Args: { profile_id: string }; Returns: number }
      has_staff_role: { Args: { roles: string[] }; Returns: boolean }
      is_community_kind: { Args: { kind: string }; Returns: boolean }
      is_content_author: { Args: { item: string }; Returns: boolean }
      is_live_content: { Args: { item: string }; Returns: boolean }
      is_secretariat: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_secretariat_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_verified_application_owner: {
        Args: { application_email: string }
        Returns: boolean
      }
      is_verified_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_village_brief_gate_owner: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      lexicon_create_term: {
        Args: {
          p_concept_key: string
          p_language: string
          p_slug: string
          p_term: string
          p_theme: string
        }
        Returns: string
      }
      lexicon_create_version: {
        Args: { p_fields: Json; p_term: string }
        Returns: number
      }
      lexicon_public_credits: {
        Args: { p_slug: string }
        Returns: {
          display_name: string
          profile_id: string
        }[]
      }
      lexicon_public_history: {
        Args: { p_slug: string }
        Returns: {
          change_note: string
          current: boolean
          definition: string
          published_at: string
          version: number
        }[]
      }
      lexicon_public_terms: {
        Args: { p_language?: string }
        Returns: {
          chapters: string[]
          concept: string
          definition: string
          example: string
          explanation: string
          language: string
          last_reviewed_on: string
          next_review_on: string
          published_at: string
          references_list: Json
          related_concepts: string[]
          slug: string
          status: string
          term: string
          theme: string
          usage_note: string
          version: number
          why_it_matters: string
        }[]
      }
      lexicon_publish_version: {
        Args: { p_expected: number; p_term: string; p_version: number }
        Returns: undefined
      }
      lexicon_require_editor: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      lexicon_save_draft: {
        Args: {
          p_fields: Json
          p_ready: boolean
          p_term: string
          p_version: number
        }
        Returns: undefined
      }
      lexicon_set_status: {
        Args: { p_next_review: string; p_status: string; p_term: string }
        Returns: undefined
      }
      lexicon_suggestions_open: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      media_is_public: { Args: { object_name: string }; Returns: boolean }
      moderation_indicators: {
        Args: { days?: number }
        Returns: {
          checking_now: number
          errors: number
          escalated: number
          open_appeals: number
          open_reports: number
          published: number
          restricted: number
          waiting_for_people: number
        }[]
      }
      moderation_record_decision: {
        Args: {
          p_categories: string[]
          p_content: string
          p_decision: string
          p_fingerprint: string
          p_model: string
          p_provider: string
          p_public_reason: string
          p_rule_hits: Json
          p_scores: Json
        }
        Returns: string
      }
      moderation_snapshot: {
        Args: { p_content: string }
        Returns: {
          author_id: string
          body: string
          details: Json
          fingerprint: string
          id: string
          kind: string
          media: Json
          status: string
          summary: string
          title: string
        }[]
      }
      my_account_standing: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          ends_at: string
          level: string
          message_to_user: string
        }[]
      }
      my_active_restriction: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      my_content: {
        Args: Record<PropertyKey, never>
        Returns: {
          attribution: string
          author_id: string
          body: string
          chapter_id: string | null
          consent_edit: boolean
          consent_publish: boolean
          country: string
          created_at: string
          details: NonNullable<Json>
          evidence_class: string
          featured: boolean
          hidden_by_moderator: boolean
          id: string
          kind: string
          media: NonNullable<Json>
          parent_id: string | null
          published_at: string | null
          repost_of: string | null
          scheduled_for: string | null
          slug: string
          status: string
          summary: string
          title: string
          topics: string[]
          updated_at: string
          visibility: string
          voices_category: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "content_items"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      my_editorial_messages: {
        Args: Record<PropertyKey, never>
        Returns: {
          content_id: string
          created_at: string
          decision: string
          message_to_author: string
        }[]
      }
      my_moderation_outcomes: {
        Args: Record<PropertyKey, never>
        Returns: {
          content_id: string
          created_at: string
          decision: string
          public_reason: string
        }[]
      }
      profile_content: {
        Args: { max_rows?: number; profile: string }
        Returns: string[]
      }
      public_profiles: {
        Args: {
          field_role?: string
          ids?: string[]
          max_rows?: number
          search?: string
        }
        Returns: {
          bio: string
          countries_of_operation: string[]
          country: string
          expertise: string[]
          field_roles: string[]
          headline: string
          id: string
          links: string[]
          name: string
          organisation: string
          primary_role: string
        }[]
      }
      publishing_limit_problem: {
        Args: { p_body: string; p_id: string; p_kind: string; p_parent: string }
        Returns: string
      }
      request_moderation_review: {
        Args: { p_content: string; p_message: string }
        Returns: string
      }
      secretariat_list_accounts: {
        Args: Record<PropertyKey, never>
        Returns: {
          country: string
          created_at: string
          email: string
          email_confirmed: boolean
          id: string
          last_sign_in_at: string
          name: string
          organisation: string
          primary_role: string
        }[]
      }
      village_brief_confirm: { Args: { p_id: string }; Returns: boolean }
      village_brief_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: number
          awaiting_confirmation: number
          suppressed: number
          withdrawn: number
        }[]
      }
      village_brief_mode: { Args: Record<PropertyKey, never>; Returns: string }
      village_brief_next_deliveries: {
        Args: { p_limit: number; p_send: string }
        Returns: {
          consent_id: string
          email: string
        }[]
      }
      village_brief_open: { Args: Record<PropertyKey, never>; Returns: boolean }
      village_brief_record_consent: {
        Args: { p_consent_version: string; p_email: string; p_source: string }
        Returns: string
      }
      village_brief_record_delivery: {
        Args: {
          p_consent: string
          p_message_id: string
          p_send: string
          p_status: string
        }
        Returns: undefined
      }
      village_brief_record_result: {
        Args: { p_id: string; p_reference: string; p_status: string }
        Returns: undefined
      }
      village_brief_record_withdrawals: {
        Args: { p_emails: string[] }
        Returns: number
      }
      village_brief_set_gate: { Args: { p_open: boolean }; Returns: string }
      village_brief_set_mode: { Args: { p_mode: string }; Returns: string }
      village_brief_start_send: { Args: { p_issue: string }; Returns: string }
      village_brief_suppress: {
        Args: { p_email: string; p_reason: string }
        Returns: number
      }
      village_brief_unsubscribe: { Args: { p_id: string }; Returns: boolean }
    }
    Enums: {
      secretariat_role:
        | "secretariat_admin"
        | "secretariat_reviewer"
        | "editor"
        | "moderator"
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
    Enums: {
      secretariat_role: [
        "secretariat_admin",
        "secretariat_reviewer",
        "editor",
        "moderator",
      ],
    },
  },
} as const
