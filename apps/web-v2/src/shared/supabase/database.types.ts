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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activity_log: {
        Row: {
          actor_id: string | null
          created_at: string
          data: Json | null
          faction_id: string | null
          id: number
          place_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          created_at?: string
          data?: Json | null
          faction_id?: string | null
          id?: number
          place_id?: string | null
          type: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          data?: Json | null
          faction_id?: string | null
          id?: number
          place_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_log_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_screens: {
        Row: {
          active: boolean
          created_at: string | null
          id: number
          image_url: string
          linked_tip_id: number | null
          product_url: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string | null
          id?: number
          image_url: string
          linked_tip_id?: number | null
          product_url?: string | null
          title?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string | null
          id?: number
          image_url?: string
          linked_tip_id?: number | null
          product_url?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_screens_linked_tip_id_fkey"
            columns: ["linked_tip_id"]
            isOneToOne: false
            referencedRelation: "ad_tips"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_tips: {
        Row: {
          active: boolean
          created_at: string | null
          id: number
          subtitle: string | null
          tag: string
          title: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string | null
          id?: number
          subtitle?: string | null
          tag?: string
          title: string
        }
        Update: {
          active?: boolean
          created_at?: string | null
          id?: number
          subtitle?: string | null
          tag?: string
          title?: string
        }
        Relationships: []
      }
      allowed_emojis: {
        Row: {
          category: string
          display_order: number
          emoji: string
        }
        ComputedFields: never
        Insert: {
          category: string
          display_order?: number
          emoji: string
        }
        Update: {
          category?: string
          display_order?: number
          emoji?: string
        }
        Relationships: []
      }
      ambassadeurs: {
        Row: {
          ajoute_le: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ajoute_le?: string
          role: string
          user_id: string
        }
        Update: {
          ajoute_le?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ambassadeurs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambassadeurs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      anecdotes: {
        Row: {
          cree_le: string
          fragment_id: number
          id: number
          rarete: string
          texte: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          fragment_id: number
          id?: never
          rarete: string
          texte: string
          visible?: boolean
        }
        Update: {
          cree_le?: string
          fragment_id?: number
          id?: never
          rarete?: string
          texte?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "anecdotes_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
        ]
      }
      anecdotes_trouvees: {
        Row: {
          anecdote_id: number
          quand: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anecdote_id: number
          quand?: string
          user_id: string
        }
        Update: {
          anecdote_id?: number
          quand?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "anecdotes_trouvees_anecdote_id_fkey"
            columns: ["anecdote_id"]
            isOneToOne: false
            referencedRelation: "anecdotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anecdotes_trouvees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anecdotes_trouvees_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_comment_likes: {
        Row: {
          comment_id: number
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment_id: number
          created_at?: string
          user_id: string
        }
        Update: {
          comment_id?: number
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_comment_likes_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "announcement_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_comment_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_comment_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_comments: {
        Row: {
          announcement_id: string
          content: string
          created_at: string
          id: number
          parent_id: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          content: string
          created_at?: string
          id?: never
          parent_id?: number | null
          user_id: string
        }
        Update: {
          announcement_id?: string
          content?: string
          created_at?: string
          id?: never
          parent_id?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_comments_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "announcement_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      announcement_likes: {
        Row: {
          announcement_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_likes_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcement_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body?: string
          channels?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          created_by?: string | null
          cta_label?: string | null
          cta_url?: string | null
          id?: string
          insta_caption?: string | null
          published_at?: string | null
          push_text?: string | null
          shopify_article_id?: string | null
          slug: string
          status?: string
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          audience?: string
          body?: string
          channels?: NonNullable<Json>
          cover_image?: string | null
          created_at?: string
          created_by?: string | null
          cta_label?: string | null
          cta_url?: string | null
          id?: string
          insta_caption?: string | null
          published_at?: string | null
          push_text?: string | null
          shopify_article_id?: string | null
          slug?: string
          status?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      au_feu: {
        Row: {
          user_id: string
          vu_a: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
          vu_a?: string
        }
        Update: {
          user_id?: string
          vu_a?: string
        }
        Relationships: [
          {
            foreignKeyName: "au_feu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "au_feu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_mentions: {
        Row: {
          message_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          message_id: number
          user_id: string
        }
        Update: {
          message_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_mentions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_mentions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          channel: string
          cite: Json | null
          content: string | null
          created_at: string
          faction_color: string | null
          faction_id: string | null
          faction_pattern: string | null
          id: number
          modifie_le: string | null
          photo: string | null
          repond_a: number | null
          retire_le: string | null
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          cite?: Json | null
          content?: string | null
          created_at?: string
          faction_color?: string | null
          faction_id?: string | null
          faction_pattern?: string | null
          id?: number
          modifie_le?: string | null
          photo?: string | null
          repond_a?: number | null
          retire_le?: string | null
          user_id: string
          user_name: string
        }
        Update: {
          channel?: string
          cite?: Json | null
          content?: string | null
          created_at?: string
          faction_color?: string | null
          faction_id?: string | null
          faction_pattern?: string | null
          id?: number
          modifie_le?: string | null
          photo?: string | null
          repond_a?: number | null
          retire_le?: string | null
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_repond_a_fkey"
            columns: ["repond_a"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      chopes: {
        Row: {
          created_at: string
          emotion: string
          nombre: number
          recit: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emotion?: string
          nombre?: number
          recit: string
          user_id: string
        }
        Update: {
          created_at?: string
          emotion?: string
          nombre?: number
          recit?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chopes_recit_fkey"
            columns: ["recit"]
            isOneToOne: false
            referencedRelation: "recits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chopes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chopes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      chopes_faits: {
        Row: {
          emotion: string
          fait: string
          nombre: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          emotion?: string
          fait: string
          nombre?: number
          user_id: string
        }
        Update: {
          emotion?: string
          fait?: string
          nombre?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chopes_faits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chopes_faits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      codes_anniversaire: {
        Row: {
          annee: number
          code: string
          cree_le: string
          shopify_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          annee: number
          code: string
          cree_le?: string
          shopify_id: string
          user_id: string
        }
        Update: {
          annee?: number
          code?: string
          cree_le?: string
          shopify_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "codes_anniversaire_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "codes_anniversaire_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      codex_collections: {
        Row: {
          couleur: string | null
          heritage: string
          icone_url: string | null
          titre: string | null
        }
        ComputedFields: never
        Insert: {
          couleur?: string | null
          heritage: string
          icone_url?: string | null
          titre?: string | null
        }
        Update: {
          couleur?: string | null
          heritage?: string
          icone_url?: string | null
          titre?: string | null
        }
        Relationships: []
      }
      coeurs_lieu: {
        Row: {
          dernier_le: string
          nombre: number
          place_id: string
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dernier_le?: string
          nombre?: number
          place_id: string
          premier_le?: string
          user_id: string
        }
        Update: {
          dernier_le?: string
          nombre?: number
          place_id?: string
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_lieu_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_lieu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_lieu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coeurs_mise_a_jour: {
        Row: {
          dernier_le: string
          mise_a_jour_id: number
          nombre: number
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dernier_le?: string
          mise_a_jour_id: number
          nombre?: number
          premier_le?: string
          user_id: string
        }
        Update: {
          dernier_le?: string
          mise_a_jour_id?: number
          nombre?: number
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_mise_a_jour_mise_a_jour_id_fkey"
            columns: ["mise_a_jour_id"]
            isOneToOne: false
            referencedRelation: "mises_a_jour"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coeurs_mot: {
        Row: {
          contribution_id: number
          dernier_le: string
          nombre: number
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contribution_id: number
          dernier_le?: string
          nombre?: number
          premier_le?: string
          user_id: string
        }
        Update: {
          contribution_id?: number
          dernier_le?: string
          nombre?: number
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_mot_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "place_contributions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coeurs_mot_mise_a_jour: {
        Row: {
          dernier_le: string
          mot_id: number
          nombre: number
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dernier_le?: string
          mot_id: number
          nombre?: number
          premier_le?: string
          user_id: string
        }
        Update: {
          dernier_le?: string
          mot_id?: number
          nombre?: number
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_mot_mise_a_jour_mot_id_fkey"
            columns: ["mot_id"]
            isOneToOne: false
            referencedRelation: "mots_mise_a_jour"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coeurs_mot_quete: {
        Row: {
          dernier_le: string
          mot_id: number
          nombre: number
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dernier_le?: string
          mot_id: number
          nombre?: number
          premier_le?: string
          user_id: string
        }
        Update: {
          dernier_le?: string
          mot_id?: number
          nombre?: number
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_mot_quete_mot_id_fkey"
            columns: ["mot_id"]
            isOneToOne: false
            referencedRelation: "mots_quete"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coeurs_mot_recit: {
        Row: {
          dernier_le: string
          mot_id: number
          nombre: number
          premier_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          dernier_le?: string
          mot_id: number
          nombre?: number
          premier_le?: string
          user_id: string
        }
        Update: {
          dernier_le?: string
          mot_id?: number
          nombre?: number
          premier_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coeurs_mot_recit_mot_id_fkey"
            columns: ["mot_id"]
            isOneToOne: false
            referencedRelation: "mots_recit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_recit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coeurs_mot_recit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      community_quest_contributions: {
        Row: {
          count: number
          quest_id: string
          rewarded_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          quest_id: string
          rewarded_at?: string | null
          user_id: string
        }
        Update: {
          count?: number
          quest_id?: string
          rewarded_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_quest_contributions_quest_id_fkey"
            columns: ["quest_id"]
            isOneToOne: false
            referencedRelation: "community_quests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_quest_contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_quest_contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      community_quests: {
        Row: {
          created_at: string
          current_count: number
          ends_at: string | null
          icon: string
          id: string
          place_type_filter: string | null
          reward_couronnes: number
          reward_xp: number
          starts_at: string
          status: string
          target: number
          tracker_kind: string
          wording: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_count?: number
          ends_at?: string | null
          icon?: string
          id: string
          place_type_filter?: string | null
          reward_couronnes?: number
          reward_xp?: number
          starts_at?: string
          status?: string
          target: number
          tracker_kind: string
          wording: string
        }
        Update: {
          created_at?: string
          current_count?: number
          ends_at?: string | null
          icon?: string
          id?: string
          place_type_filter?: string | null
          reward_couronnes?: number
          reward_xp?: number
          starts_at?: string
          status?: string
          target?: number
          tracker_kind?: string
          wording?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          color: string
          created_at: string
          description: string | null
          founder_user_id: string | null
          id: string
          image_url: string | null
          is_official: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          description?: string | null
          founder_user_id?: string | null
          id?: string
          image_url?: string | null
          is_official?: boolean
          name: string
        }
        Update: {
          color?: string
          created_at?: string
          description?: string | null
          founder_user_id?: string | null
          id?: string
          image_url?: string | null
          is_official?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "companies_founder_user_id_fkey"
            columns: ["founder_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_founder_user_id_fkey"
            columns: ["founder_user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      company_bans: {
        Row: {
          company_id: string
          until: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          until: string
          user_id: string
        }
        Update: {
          company_id?: string
          until?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_bans_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_bans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      company_members: {
        Row: {
          company_id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          joined_at?: string
          user_id: string
        }
        Update: {
          company_id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      company_messages: {
        Row: {
          company_id: string
          content: string
          created_at: string
          id: number
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          content: string
          created_at?: string
          id?: never
          user_id: string
          user_name: string
        }
        Update: {
          company_id?: string
          content?: string
          created_at?: string
          id?: never
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_messages_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      contribution_votes: {
        Row: {
          contribution_id: number
          created_at: string
          id: number
          user_id: string
          vote: number
        }
        ComputedFields: never
        Insert: {
          contribution_id: number
          created_at?: string
          id?: number
          user_id: string
          vote: number
        }
        Update: {
          contribution_id?: number
          created_at?: string
          id?: number
          user_id?: string
          vote?: number
        }
        Relationships: [
          {
            foreignKeyName: "contribution_votes_contribution_id_fkey"
            columns: ["contribution_id"]
            isOneToOne: false
            referencedRelation: "place_contributions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contribution_votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      coupe_seasons: {
        Row: {
          ended_at: string | null
          id: number
          name: string
          started_at: string
        }
        ComputedFields: never
        Insert: {
          ended_at?: string | null
          id?: number
          name: string
          started_at?: string
        }
        Update: {
          ended_at?: string | null
          id?: number
          name?: string
          started_at?: string
        }
        Relationships: []
      }
      crown_harvest: {
        Row: {
          last_harvested_at: string
          place_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_harvested_at?: string
          place_id: string
          user_id: string
        }
        Update: {
          last_harvested_at?: string
          place_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crown_harvest_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crown_harvest_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crown_harvest_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      defi_claims: {
        Row: {
          claimed_at: string
          defi_id: string
          period_key: string
          reward_couronnes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          defi_id: string
          period_key: string
          reward_couronnes?: number
          user_id: string
        }
        Update: {
          claimed_at?: string
          defi_id?: string
          period_key?: string
          reward_couronnes?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "defi_claims_defi_id_fkey"
            columns: ["defi_id"]
            isOneToOne: false
            referencedRelation: "defis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defi_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "defi_claims_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      defis: {
        Row: {
          action: string
          active: boolean
          cadence: string
          counts_from: string | null
          created_at: string
          display_order: number
          icon: string
          id: string
          reward_couronnes: number
          scope: string
          tag_id: string | null
          threshold: number
          wording: string
        }
        ComputedFields: never
        Insert: {
          action: string
          active?: boolean
          cadence: string
          counts_from?: string | null
          created_at?: string
          display_order?: number
          icon?: string
          id: string
          reward_couronnes?: number
          scope?: string
          tag_id?: string | null
          threshold: number
          wording: string
        }
        Update: {
          action?: string
          active?: boolean
          cadence?: string
          counts_from?: string | null
          created_at?: string
          display_order?: number
          icon?: string
          id?: string
          reward_couronnes?: number
          scope?: string
          tag_id?: string | null
          threshold?: number
          wording?: string
        }
        Relationships: []
      }
      demandes_compagnie: {
        Row: {
          cree_le: string
          faction_id: string
          mot: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          faction_id: string
          mot?: string | null
          user_id: string
        }
        Update: {
          cree_le?: string
          faction_id?: string
          mot?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "demandes_compagnie_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_compagnie_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "demandes_compagnie_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      echo_envois_reponses: {
        Row: {
          envoye_le: string
          id: string
          reponse_id: string
          resend_id: string
          texte: string
        }
        ComputedFields: never
        Insert: {
          envoye_le?: string
          id?: string
          reponse_id: string
          resend_id: string
          texte: string
        }
        Update: {
          envoye_le?: string
          id?: string
          reponse_id?: string
          resend_id?: string
          texte?: string
        }
        Relationships: [
          {
            foreignKeyName: "echo_envois_reponses_reponse_id_fkey"
            columns: ["reponse_id"]
            isOneToOne: false
            referencedRelation: "echo_reponses"
            referencedColumns: ["id"]
          },
        ]
      }
      echo_messages: {
        Row: {
          actif: boolean
          cle: string
          modifie_le: string
          objet: string
          texte: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          cle: string
          modifie_le?: string
          objet: string
          texte: string
        }
        Update: {
          actif?: boolean
          cle?: string
          modifie_le?: string
          objet?: string
          texte?: string
        }
        Relationships: []
      }
      echo_reponses: {
        Row: {
          cree_le: string
          de: string
          genre: string
          id: string
          lu: boolean
          missive_id: number | null
          nom: string | null
          objet: string
          premiere: boolean
          recu_le: string
          resend_id: string
          texte: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          de: string
          genre: string
          id?: string
          lu?: boolean
          missive_id?: number | null
          nom?: string | null
          objet?: string
          premiere?: boolean
          recu_le: string
          resend_id: string
          texte?: string
          user_id?: string | null
        }
        Update: {
          cree_le?: string
          de?: string
          genre?: string
          id?: string
          lu?: boolean
          missive_id?: number | null
          nom?: string | null
          objet?: string
          premiere?: boolean
          recu_le?: string
          resend_id?: string
          texte?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "echo_reponses_missive_id_fkey"
            columns: ["missive_id"]
            isOneToOne: false
            referencedRelation: "missives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "echo_reponses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "echo_reponses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      echo_signature: {
        Row: {
          actif: boolean
          id: boolean
          instagram: string
          logo: string
          modifie_le: string
          nom: string
          role: string
          site: string
        }
        ComputedFields: never
        Insert: {
          actif?: boolean
          id?: boolean
          instagram?: string
          logo?: string
          modifie_le?: string
          nom?: string
          role?: string
          site?: string
        }
        Update: {
          actif?: boolean
          id?: boolean
          instagram?: string
          logo?: string
          modifie_le?: string
          nom?: string
          role?: string
          site?: string
        }
        Relationships: []
      }
      enigma_responses: {
        Row: {
          answer_given: string
          correct: boolean
          enigma_id: number
          erudition_gained: number
          eveil_id: number | null
          fragment_id: number | null
          id: number
          influence_gained: number
          responded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer_given: string
          correct: boolean
          enigma_id: number
          erudition_gained?: number
          eveil_id?: number | null
          fragment_id?: number | null
          id?: number
          influence_gained?: number
          responded_at?: string
          user_id: string
        }
        Update: {
          answer_given?: string
          correct?: boolean
          enigma_id?: number
          erudition_gained?: number
          eveil_id?: number | null
          fragment_id?: number | null
          id?: number
          influence_gained?: number
          responded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enigma_responses_enigma_id_fkey"
            columns: ["enigma_id"]
            isOneToOne: false
            referencedRelation: "enigmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigma_responses_eveil_id_fkey"
            columns: ["eveil_id"]
            isOneToOne: false
            referencedRelation: "enigmes_eveillees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigma_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigma_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      enigma_themes: {
        Row: {
          active: boolean
          cercles: NonNullable<Json>
          color: string | null
          complement: string | null
          icon: string | null
          id: string
          label: string
          presentation: string | null
          sort_order: number
          zone: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          cercles?: NonNullable<Json>
          color?: string | null
          complement?: string | null
          icon?: string | null
          id: string
          label: string
          presentation?: string | null
          sort_order?: number
          zone?: string | null
        }
        Update: {
          active?: boolean
          cercles?: NonNullable<Json>
          color?: string | null
          complement?: string | null
          icon?: string | null
          id?: string
          label?: string
          presentation?: string | null
          sort_order?: number
          zone?: string | null
        }
        Relationships: []
      }
      enigmas: {
        Row: {
          accepted_answers: string[]
          active: boolean
          answer: string
          choices: Json | null
          created_at: string
          difficulty: string
          explanation: string
          format: string
          fragment_id: number | null
          id: number
          lore_text: string
          place_tag: string | null
          question: string
          recit: string | null
          theme: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          accepted_answers?: string[]
          active?: boolean
          answer: string
          choices?: Json | null
          created_at?: string
          difficulty: string
          explanation: string
          format: string
          fragment_id?: number | null
          id?: number
          lore_text: string
          place_tag?: string | null
          question: string
          recit?: string | null
          theme?: string | null
          type: string
        }
        Update: {
          accepted_answers?: string[]
          active?: boolean
          answer?: string
          choices?: Json | null
          created_at?: string
          difficulty?: string
          explanation?: string
          format?: string
          fragment_id?: number | null
          id?: number
          lore_text?: string
          place_tag?: string | null
          question?: string
          recit?: string | null
          theme?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "enigmas_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigmas_recit_fkey"
            columns: ["recit"]
            isOneToOne: true
            referencedRelation: "recits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigmas_theme_fkey"
            columns: ["theme"]
            isOneToOne: false
            referencedRelation: "enigma_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      enigmes_eveillees: {
        Row: {
          effacee_le: string | null
          enigma_id: number
          eveillee_le: string
          id: number
          lat: number
          lng: number
          theme: string
        }
        ComputedFields: never
        Insert: {
          effacee_le?: string | null
          enigma_id: number
          eveillee_le?: string
          id?: never
          lat: number
          lng: number
          theme: string
        }
        Update: {
          effacee_le?: string | null
          enigma_id?: number
          eveillee_le?: string
          id?: never
          lat?: number
          lng?: number
          theme?: string
        }
        Relationships: [
          {
            foreignKeyName: "enigmes_eveillees_enigma_id_fkey"
            columns: ["enigma_id"]
            isOneToOne: false
            referencedRelation: "enigmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigmes_eveillees_theme_fkey"
            columns: ["theme"]
            isOneToOne: false
            referencedRelation: "enigma_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      eras: {
        Row: {
          id: string
          name: string
          sort_order: number
          year_end: number | null
          year_start: number | null
        }
        ComputedFields: never
        Insert: {
          id: string
          name: string
          sort_order: number
          year_end?: number | null
          year_start?: number | null
        }
        Update: {
          id?: string
          name?: string
          sort_order?: number
          year_end?: number | null
          year_start?: number | null
        }
        Relationships: []
      }
      expedition_members: {
        Row: {
          expedition_id: string
          faction_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expedition_id: string
          faction_id?: string | null
          user_id: string
        }
        Update: {
          expedition_id?: string
          faction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expedition_members_expedition_id_fkey"
            columns: ["expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expedition_members_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expedition_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expedition_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      expeditions: {
        Row: {
          created_at: string
          faction_id: string | null
          id: string
          is_neutral: boolean
          place_id: string
          pour_compagnie: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faction_id?: string | null
          id?: string
          is_neutral?: boolean
          place_id: string
          pour_compagnie?: string | null
          title?: string | null
        }
        Update: {
          created_at?: string
          faction_id?: string | null
          id?: string
          is_neutral?: boolean
          place_id?: string
          pour_compagnie?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expeditions_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expeditions_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expeditions_pour_compagnie_fkey"
            columns: ["pour_compagnie"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      faction_banner_history: {
        Row: {
          ended_at: string | null
          faction_id: string
          id: number
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ended_at?: string | null
          faction_id: string
          id?: never
          started_at?: string
          user_id: string
        }
        Update: {
          ended_at?: string | null
          faction_id?: string
          id?: never
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_banner_history_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_banner_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_banner_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      faction_gold_log: {
        Row: {
          amount: number
          day: string
          faction_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          day?: string
          faction_id: string
          user_id: string
        }
        Update: {
          amount?: number
          day?: string
          faction_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_gold_log_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_gold_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_gold_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      faction_grade_labels: {
        Row: {
          capacity: number | null
          faction_id: string
          label_f: string
          label_m: string
          label_n: string | null
          rank: number
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          faction_id: string
          label_f: string
          label_m: string
          label_n?: string | null
          rank: number
        }
        Update: {
          capacity?: number | null
          faction_id?: string
          label_f?: string
          label_m?: string
          label_n?: string | null
          rank?: number
        }
        Relationships: [
          {
            foreignKeyName: "faction_grade_labels_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      faction_members: {
        Row: {
          crowns_conquered: number
          crowns_invested: number
          faction_id: string
          is_founder: boolean
          joined_at: string
          last_heralded_grade: number | null
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          crowns_conquered?: number
          crowns_invested?: number
          faction_id: string
          is_founder?: boolean
          joined_at?: string
          last_heralded_grade?: number | null
          role?: string
          user_id: string
        }
        Update: {
          crowns_conquered?: number
          crowns_invested?: number
          faction_id?: string
          is_founder?: boolean
          joined_at?: string
          last_heralded_grade?: number | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_members_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      faction_tag_bonuses: {
        Row: {
          cost_reduction: number
          faction_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          cost_reduction?: number
          faction_id: string
          tag_id: string
        }
        Update: {
          cost_reduction?: number
          faction_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "faction_tag_bonuses_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faction_tag_bonuses_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      factions: {
        Row: {
          adjective: string | null
          bonus_conquest: number
          bonus_construction: number
          bonus_energy: number
          bonus_regen: number
          bonus_regen_conquest: number
          bonus_regen_construction: number
          bonus_regen_energy: number
          bonus_regen_vitalite: number | null
          bonus_vitalite: number | null
          chef_f: string
          chef_m: string
          color: string
          created_at: string | null
          created_by: string | null
          description: string | null
          devise: string | null
          emblem_icon: string | null
          emblem_mono: string
          govern_grades: number
          id: string
          image_url: string | null
          officier_f: string
          officier_m: string
          order: number
          pattern: string | null
          privee: boolean
          public_slug: string | null
          retired: boolean
          tags: string[]
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          adjective?: string | null
          bonus_conquest?: number
          bonus_construction?: number
          bonus_energy?: number
          bonus_regen?: number
          bonus_regen_conquest?: number
          bonus_regen_construction?: number
          bonus_regen_energy?: number
          bonus_regen_vitalite?: number | null
          bonus_vitalite?: number | null
          chef_f?: string
          chef_m?: string
          color?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          devise?: string | null
          emblem_icon?: string | null
          emblem_mono?: string
          govern_grades?: number
          id: string
          image_url?: string | null
          officier_f?: string
          officier_m?: string
          order?: number
          pattern?: string | null
          privee?: boolean
          public_slug?: string | null
          retired?: boolean
          tags?: string[]
          title: string
          updated_at?: string | null
        }
        Update: {
          adjective?: string | null
          bonus_conquest?: number
          bonus_construction?: number
          bonus_energy?: number
          bonus_regen?: number
          bonus_regen_conquest?: number
          bonus_regen_construction?: number
          bonus_regen_energy?: number
          bonus_regen_vitalite?: number | null
          bonus_vitalite?: number | null
          chef_f?: string
          chef_m?: string
          color?: string
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          devise?: string | null
          emblem_icon?: string | null
          emblem_mono?: string
          govern_grades?: number
          id?: string
          image_url?: string | null
          officier_f?: string
          officier_m?: string
          order?: number
          pattern?: string | null
          privee?: boolean
          public_slug?: string | null
          retired?: boolean
          tags?: string[]
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "factions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "factions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      flyer_signup_log: {
        Row: {
          created_at: string
          email: string | null
          id: number
          ip: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: number
          ip: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: number
          ip?: string
        }
        Relationships: []
      }
      fragment_ability_uses: {
        Row: {
          fragment_id: number
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          fragment_id: number
          used_at?: string
          user_id: string
        }
        Update: {
          fragment_id?: number
          used_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fragment_ability_uses_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fragment_ability_uses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fragment_ability_uses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      fragment_audio_plays: {
        Row: {
          completed: boolean
          created_at: string
          duration_seconds: number | null
          id: number
          illustration_handle: string
          listened_seconds: number
          played_on: string
          session_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          duration_seconds?: number | null
          id?: never
          illustration_handle: string
          listened_seconds?: number
          played_on?: string
          session_id: string
          source: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          duration_seconds?: number | null
          id?: never
          illustration_handle?: string
          listened_seconds?: number
          played_on?: string
          session_id?: string
          source?: string
        }
        Relationships: []
      }
      fragment_tag_affinities: {
        Row: {
          bonus_points: number
          fragment_id: number
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          bonus_points?: number
          fragment_id: number
          tag_id: string
        }
        Update: {
          bonus_points?: number
          fragment_id?: number
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fragment_tag_affinities_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fragment_tag_affinities_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      fragment_words: {
        Row: {
          created_at: string | null
          fragment_id: number
          gender: string | null
          id: number
          slot: string
          word: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          fragment_id: number
          gender?: string | null
          id?: number
          slot: string
          word: string
        }
        Update: {
          created_at?: string | null
          fragment_id?: number
          gender?: string | null
          id?: number
          slot?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "fragment_words_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
        ]
      }
      geo_departements: {
        Row: {
          code: string
          de_nom: string
          geom: unknown
          nom: string
        }
        ComputedFields: never
        Insert: {
          code: string
          de_nom: string
          geom: unknown
          nom: string
        }
        Update: {
          code?: string
          de_nom?: string
          geom?: unknown
          nom?: string
        }
        Relationships: []
      }
      geo_pays: {
        Row: {
          geom: unknown
          iso2: string
          nom_fr: string
        }
        ComputedFields: never
        Insert: {
          geom: unknown
          iso2: string
          nom_fr: string
        }
        Update: {
          geom?: unknown
          iso2?: string
          nom_fr?: string
        }
        Relationships: []
      }
      grille_brouillage: {
        Row: {
          olat: number
          olng: number
          seule: boolean
        }
        ComputedFields: never
        Insert: {
          olat: number
          olng: number
          seule?: boolean
        }
        Update: {
          olat?: number
          olng?: number
          seule?: boolean
        }
        Relationships: []
      }
      home_banners: {
        Row: {
          active: boolean
          created_at: string
          id: number
          image_url: string
          link_url: string
          overlay_color: string
          overlay_opacity: number
          shadow_color: string
          shadow_strength: number
          subtitle: string | null
          subtitle_color: string
          tag_color: string
          title: string
          title_color: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: number
          image_url: string
          link_url: string
          overlay_color?: string
          overlay_opacity?: number
          shadow_color?: string
          shadow_strength?: number
          subtitle?: string | null
          subtitle_color?: string
          tag_color?: string
          title: string
          title_color?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: number
          image_url?: string
          link_url?: string
          overlay_color?: string
          overlay_opacity?: number
          shadow_color?: string
          shadow_strength?: number
          subtitle?: string | null
          subtitle_color?: string
          tag_color?: string
          title?: string
          title_color?: string
        }
        Relationships: []
      }
      hub_community_photos: {
        Row: {
          caption: string | null
          created_at: string | null
          id: string
          image_url: string
          metadata: Json | null
          moderated_at: string | null
          moderated_by: string | null
          rejection_reason: string | null
          status: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string | null
          id?: string
          image_url: string
          metadata?: Json | null
          moderated_at?: string | null
          moderated_by?: string | null
          rejection_reason?: string | null
          status?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string | null
          id?: string
          image_url?: string
          metadata?: Json | null
          moderated_at?: string | null
          moderated_by?: string | null
          rejection_reason?: string | null
          status?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hub_community_photos_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_community_photos_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_community_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_community_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_photo_submission_tags: {
        Row: {
          submission_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          submission_id: string
          tag_id: string
        }
        Update: {
          submission_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_photo_submission_tags_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "hub_photo_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_photo_submission_tags_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "movement_wall_photos"
            referencedColumns: ["submission_id"]
          },
          {
            foreignKeyName: "hub_photo_submission_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "hub_photo_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_photo_submissions: {
        Row: {
          consent_account_creation: boolean
          consent_brand_usage: boolean
          created_at: string | null
          departement: string | null
          garment_type: string | null
          id: string
          location_name: string | null
          location_zip: string | null
          message: string | null
          model_height_cm: number | null
          model_shoulder_width_cm: number | null
          moderated_at: string | null
          moderated_by: string | null
          product_size: string | null
          product_worn: string | null
          quest_ref: string | null
          rating_experience: number | null
          rating_products: number | null
          reward_crowns: number | null
          rewarded_at: string | null
          status: string | null
          submitter_email: string
          submitter_instagram: string | null
          submitter_name: string
          submitter_role: string | null
          team_note: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_account_creation?: boolean
          consent_brand_usage?: boolean
          created_at?: string | null
          departement?: string | null
          garment_type?: string | null
          id?: string
          location_name?: string | null
          location_zip?: string | null
          message?: string | null
          model_height_cm?: number | null
          model_shoulder_width_cm?: number | null
          moderated_at?: string | null
          moderated_by?: string | null
          product_size?: string | null
          product_worn?: string | null
          quest_ref?: string | null
          rating_experience?: number | null
          rating_products?: number | null
          reward_crowns?: number | null
          rewarded_at?: string | null
          status?: string | null
          submitter_email: string
          submitter_instagram?: string | null
          submitter_name: string
          submitter_role?: string | null
          team_note?: string | null
          user_id?: string | null
        }
        Update: {
          consent_account_creation?: boolean
          consent_brand_usage?: boolean
          created_at?: string | null
          departement?: string | null
          garment_type?: string | null
          id?: string
          location_name?: string | null
          location_zip?: string | null
          message?: string | null
          model_height_cm?: number | null
          model_shoulder_width_cm?: number | null
          moderated_at?: string | null
          moderated_by?: string | null
          product_size?: string | null
          product_worn?: string | null
          quest_ref?: string | null
          rating_experience?: number | null
          rating_products?: number | null
          reward_crowns?: number | null
          rewarded_at?: string | null
          status?: string | null
          submitter_email?: string
          submitter_instagram?: string | null
          submitter_name?: string
          submitter_role?: string | null
          team_note?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hub_photo_submissions_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_photo_submissions_moderated_by_fkey"
            columns: ["moderated_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_photo_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_photo_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      hub_photo_tags: {
        Row: {
          created_at: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      hub_submission_images: {
        Row: {
          created_at: string | null
          id: string
          image_url: string
          product_worn: string | null
          shopify_media_id: string | null
          shopify_product_handle: string | null
          shopify_product_id: string | null
          shopify_product_title: string | null
          show_in_community: boolean
          show_in_review: boolean
          show_on_wall: boolean
          size: string | null
          sort_order: number | null
          status: string
          storage_path: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          image_url: string
          product_worn?: string | null
          shopify_media_id?: string | null
          shopify_product_handle?: string | null
          shopify_product_id?: string | null
          shopify_product_title?: string | null
          show_in_community?: boolean
          show_in_review?: boolean
          show_on_wall?: boolean
          size?: string | null
          sort_order?: number | null
          status?: string
          storage_path: string
          submission_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          image_url?: string
          product_worn?: string | null
          shopify_media_id?: string | null
          shopify_product_handle?: string | null
          shopify_product_id?: string | null
          shopify_product_title?: string | null
          show_in_community?: boolean
          show_in_review?: boolean
          show_on_wall?: boolean
          size?: string | null
          sort_order?: number | null
          status?: string
          storage_path?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hub_submission_images_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "hub_photo_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hub_submission_images_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "movement_wall_photos"
            referencedColumns: ["submission_id"]
          },
        ]
      }
      image_media: {
        Row: {
          created_at: string
          id: string
          updated_at: string
          user_id: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at: string
          id: string
          updated_at: string
          user_id: string
          variants: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          variants?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "image_media_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "image_media_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      member_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          is_consumed: boolean
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at: string
          id: string
          is_consumed: boolean
          updated_at: string
          user_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          is_consumed?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_codes_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_codes_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mikro_orm_migrations: {
        Row: {
          executed_at: string | null
          id: number
          name: string | null
        }
        ComputedFields: never
        Insert: {
          executed_at?: string | null
          id?: number
          name?: string | null
        }
        Update: {
          executed_at?: string | null
          id?: number
          name?: string | null
        }
        Relationships: []
      }
      mises_a_jour: {
        Row: {
          id: number
          image: string | null
          par: string | null
          publiee_le: string
          texte: string
          titre: string
          version: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          image?: string | null
          par?: string | null
          publiee_le?: string
          texte: string
          titre: string
          version?: string | null
        }
        Update: {
          id?: number
          image?: string | null
          par?: string | null
          publiee_le?: string
          texte?: string
          titre?: string
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mises_a_jour_par_fkey"
            columns: ["par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mises_a_jour_par_fkey"
            columns: ["par"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_message_reads: {
        Row: {
          last_read_at: string
          mission_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_read_at?: string
          mission_slug: string
          user_id: string
        }
        Update: {
          last_read_at?: string
          mission_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_message_reads_mission_slug_fkey"
            columns: ["mission_slug"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "mission_message_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_message_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_messages: {
        Row: {
          content: string
          created_at: string
          id: number
          mission_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: never
          mission_slug: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: never
          mission_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_messages_mission_slug_fkey"
            columns: ["mission_slug"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "mission_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_participants: {
        Row: {
          joined_at: string
          mission_slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          mission_slug: string
          user_id: string
        }
        Update: {
          joined_at?: string
          mission_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mission_participants_mission_slug_fkey"
            columns: ["mission_slug"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "mission_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mission_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      missions: {
        Row: {
          brief: string | null
          call: string | null
          cover_image_url: string | null
          created_at: string
          cta_label: string | null
          cta_url: string | null
          deliverable_kind: string
          emblem: string | null
          ends_at: string | null
          eyebrow: string | null
          floor_crowns: number
          floor_glory: number
          pact_question: string | null
          product_handle: string | null
          promo_code: string | null
          promo_note: string | null
          reward_hint: string | null
          salon_intro: string | null
          slug: string
          starts_at: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          brief?: string | null
          call?: string | null
          cover_image_url?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          deliverable_kind?: string
          emblem?: string | null
          ends_at?: string | null
          eyebrow?: string | null
          floor_crowns?: number
          floor_glory?: number
          pact_question?: string | null
          product_handle?: string | null
          promo_code?: string | null
          promo_note?: string | null
          reward_hint?: string | null
          salon_intro?: string | null
          slug: string
          starts_at?: string | null
          status?: string
          title: string
        }
        Update: {
          brief?: string | null
          call?: string | null
          cover_image_url?: string | null
          created_at?: string
          cta_label?: string | null
          cta_url?: string | null
          deliverable_kind?: string
          emblem?: string | null
          ends_at?: string | null
          eyebrow?: string | null
          floor_crowns?: number
          floor_glory?: number
          pact_question?: string | null
          product_handle?: string | null
          promo_code?: string | null
          promo_note?: string | null
          reward_hint?: string | null
          salon_intro?: string | null
          slug?: string
          starts_at?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      missive_envois: {
        Row: {
          clique_le: string | null
          envoye_le: string | null
          erreur: string | null
          missive_id: number
          ouvert_le: string | null
          resend_id: string | null
          statut: string
          tour: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clique_le?: string | null
          envoye_le?: string | null
          erreur?: string | null
          missive_id: number
          ouvert_le?: string | null
          resend_id?: string | null
          statut?: string
          tour?: number
          user_id: string
        }
        Update: {
          clique_le?: string | null
          envoye_le?: string | null
          erreur?: string | null
          missive_id?: number
          ouvert_le?: string | null
          resend_id?: string | null
          statut?: string
          tour?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "missive_envois_missive_id_fkey"
            columns: ["missive_id"]
            isOneToOne: false
            referencedRelation: "missives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missive_envois_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missive_envois_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      missives: {
        Row: {
          apercu: string | null
          contenu: NonNullable<Json>
          contenu_envoi: Json | null
          couleurs: NonNullable<Json>
          cree_le: string
          envoyee_le: string | null
          id: number
          liste: string | null
          modele: string
          objet: string
          programmee_le: string | null
          statut: string
          supprimee_le: string | null
        }
        ComputedFields: never
        Insert: {
          apercu?: string | null
          contenu: NonNullable<Json>
          contenu_envoi?: Json | null
          couleurs: NonNullable<Json>
          cree_le?: string
          envoyee_le?: string | null
          id?: never
          liste?: string | null
          modele: string
          objet: string
          programmee_le?: string | null
          statut?: string
          supprimee_le?: string | null
        }
        Update: {
          apercu?: string | null
          contenu?: NonNullable<Json>
          contenu_envoi?: Json | null
          couleurs?: NonNullable<Json>
          cree_le?: string
          envoyee_le?: string | null
          id?: never
          liste?: string | null
          modele?: string
          objet?: string
          programmee_le?: string | null
          statut?: string
          supprimee_le?: string | null
        }
        Relationships: []
      }
      mots_au_camp: {
        Row: {
          auteur: string
          created_at: string
          texte: string | null
          voix: string | null
        }
        ComputedFields: never
        Insert: {
          auteur: string
          created_at?: string
          texte?: string | null
          voix?: string | null
        }
        Update: {
          auteur?: string
          created_at?: string
          texte?: string | null
          voix?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mots_au_camp_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_au_camp_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mots_mise_a_jour: {
        Row: {
          created_at: string
          id: number
          images: NonNullable<Json>
          mise_a_jour_id: number
          parent_id: number | null
          texte: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          mise_a_jour_id: number
          parent_id?: number | null
          texte: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          mise_a_jour_id?: number
          parent_id?: number | null
          texte?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mots_mise_a_jour_mise_a_jour_id_fkey"
            columns: ["mise_a_jour_id"]
            isOneToOne: false
            referencedRelation: "mises_a_jour"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_mise_a_jour_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "mots_mise_a_jour"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_mise_a_jour_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mots_quete: {
        Row: {
          created_at: string
          id: number
          images: NonNullable<Json>
          parent_id: number | null
          quete_id: string
          texte: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          parent_id?: number | null
          quete_id: string
          texte: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          parent_id?: number | null
          quete_id?: string
          texte?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mots_quete_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "mots_quete"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_quete_quete_id_fkey"
            columns: ["quete_id"]
            isOneToOne: false
            referencedRelation: "quetes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      mots_recit: {
        Row: {
          created_at: string
          id: number
          images: NonNullable<Json>
          parent_id: number | null
          recit_id: string
          texte: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          parent_id?: number | null
          recit_id: string
          texte: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          images?: NonNullable<Json>
          parent_id?: number | null
          recit_id?: string
          texte?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mots_recit_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "mots_recit"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_recit_recit_id_fkey"
            columns: ["recit_id"]
            isOneToOne: false
            referencedRelation: "recits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_recit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mots_recit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      murmures: {
        Row: {
          a: string
          cite: Json | null
          cree_le: string
          de: string
          id: number
          lu_le: string | null
          modifie_le: string | null
          retire_le: string | null
          texte: string | null
        }
        ComputedFields: never
        Insert: {
          a: string
          cite?: Json | null
          cree_le?: string
          de: string
          id?: number
          lu_le?: string | null
          modifie_le?: string | null
          retire_le?: string | null
          texte?: string | null
        }
        Update: {
          a?: string
          cite?: Json | null
          cree_le?: string
          de?: string
          id?: number
          lu_le?: string | null
          modifie_le?: string | null
          retire_le?: string | null
          texte?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "murmures_a_fkey"
            columns: ["a"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "murmures_a_fkey"
            columns: ["a"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "murmures_de_fkey"
            columns: ["de"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "murmures_de_fkey"
            columns: ["de"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          id: number
          read: boolean
          recipient_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          id?: number
          read?: boolean
          recipient_id: string
          type: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          id?: number
          read?: boolean
          recipient_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      nouveautes_vues: {
        Row: {
          user_id: string
          vue_le: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
          vue_le: string
        }
        Update: {
          user_id?: string
          vue_le?: string
        }
        Relationships: [
          {
            foreignKeyName: "nouveautes_vues_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nouveautes_vues_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      paliers_connaissance: {
        Row: {
          nom_f: string
          nom_m: string
          palier: number
          part: number
          plancher: number
        }
        ComputedFields: never
        Insert: {
          nom_f: string
          nom_m: string
          palier: number
          part: number
          plancher: number
        }
        Update: {
          nom_f?: string
          nom_m?: string
          palier?: number
          part?: number
          plancher?: number
        }
        Relationships: []
      }
      partants_quete: {
        Row: {
          cree_le: string
          quete_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          quete_id: string
          user_id: string
        }
        Update: {
          cree_le?: string
          quete_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "partants_quete_quete_id_fkey"
            columns: ["quete_id"]
            isOneToOne: false
            referencedRelation: "quetes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partants_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partants_quete_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      password_resets: {
        Row: {
          code: string
          created_at: string
          expires_at: string
          id: string
          is_consumed: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at: string
          expires_at: string
          id: string
          is_consumed: boolean
          updated_at: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          is_consumed?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "password_resets_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "password_resets_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_contributions: {
        Row: {
          content: string | null
          created_at: string
          faction_id: string | null
          id: number
          image_url: string | null
          images: Json | null
          parent_id: number | null
          place_id: string
          rating: number | null
          title: string | null
          type: string
          updated_at: string
          user_id: string
          votes_down: number
          votes_up: number
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          faction_id?: string | null
          id?: number
          image_url?: string | null
          images?: Json | null
          parent_id?: number | null
          place_id: string
          rating?: number | null
          title?: string | null
          type: string
          updated_at?: string
          user_id: string
          votes_down?: number
          votes_up?: number
        }
        Update: {
          content?: string | null
          created_at?: string
          faction_id?: string | null
          id?: number
          image_url?: string | null
          images?: Json | null
          parent_id?: number | null
          place_id?: string
          rating?: number | null
          title?: string | null
          type?: string
          updated_at?: string
          user_id?: string
          votes_down?: number
          votes_up?: number
        }
        Relationships: [
          {
            foreignKeyName: "place_contributions_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_contributions_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "place_contributions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_contributions_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_contributions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_court_action: {
        Row: {
          amount: number
          beneficiary_user_id: string
          created_at: string
          expedition_id: string
          id: number
          place_id: string
          side: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          beneficiary_user_id: string
          created_at?: string
          expedition_id: string
          id?: number
          place_id: string
          side: string
          user_id: string
        }
        Update: {
          amount?: number
          beneficiary_user_id?: string
          created_at?: string
          expedition_id?: string
          id?: number
          place_id?: string
          side?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_court_action_beneficiary_user_id_fkey"
            columns: ["beneficiary_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_action_beneficiary_user_id_fkey"
            columns: ["beneficiary_user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_action_expedition_id_fkey"
            columns: ["expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_action_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_action_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_action_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_court_score: {
        Row: {
          expedition_id: string
          last_action_at: string
          place_id: string
          score: number
        }
        ComputedFields: never
        Insert: {
          expedition_id: string
          last_action_at?: string
          place_id: string
          score?: number
        }
        Update: {
          expedition_id?: string
          last_action_at?: string
          place_id?: string
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "place_court_score_expedition_id_fkey"
            columns: ["expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_court_score_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      place_description_revisions: {
        Row: {
          content: string
          created_at: string
          edited_by: string
          id: number
          place_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          edited_by: string
          id?: never
          place_id: string
        }
        Update: {
          content?: string
          created_at?: string
          edited_by?: string
          id?: never
          place_id?: string
        }
        Relationships: []
      }
      place_drafts: {
        Row: {
          accuracy_m: number | null
          created_at: string
          id: string
          images: NonNullable<Json>
          latitude: number
          longitude: number
          published_at: string | null
          published_place_id: string | null
          status: string
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          created_at?: string
          id?: string
          images?: NonNullable<Json>
          latitude: number
          longitude: number
          published_at?: string | null
          published_place_id?: string | null
          status?: string
          title?: string | null
          user_id: string
        }
        Update: {
          accuracy_m?: number | null
          created_at?: string
          id?: string
          images?: NonNullable<Json>
          latitude?: number
          longitude?: number
          published_at?: string | null
          published_place_id?: string | null
          status?: string
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_drafts_published_place_id_fkey"
            columns: ["published_place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_explorers: {
        Row: {
          a_distance: boolean
          declare_le: string | null
          id: number
          place_id: string
          souvenir_le: string | null
          user_id: string
          visited_at: string
        }
        ComputedFields: never
        Insert: {
          a_distance?: boolean
          declare_le?: string | null
          id?: number
          place_id: string
          souvenir_le?: string | null
          user_id: string
          visited_at?: string
        }
        Update: {
          a_distance?: boolean
          declare_le?: string | null
          id?: number
          place_id?: string
          souvenir_le?: string | null
          user_id?: string
          visited_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_explorers_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_explorers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_explorers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_moderation_log: {
        Row: {
          action: string
          created_at: string
          detail: NonNullable<Json>
          id: number
          moderator_id: string | null
          place_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          moderator_id?: string | null
          place_id: string
        }
        Update: {
          action?: string
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          moderator_id?: string | null
          place_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_moderation_log_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_moderation_log_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_moderation_log_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      place_position_history: {
        Row: {
          created_at: string
          id: string
          new_address: string | null
          new_latitude: number
          new_longitude: number
          old_address: string | null
          old_latitude: number
          old_longitude: number
          place_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          new_address?: string | null
          new_latitude: number
          new_longitude: number
          old_address?: string | null
          old_latitude: number
          old_longitude: number
          place_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          new_address?: string | null
          new_latitude?: number
          new_longitude?: number
          old_address?: string | null
          old_latitude?: number
          old_longitude?: number
          place_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_position_history_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_position_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_position_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_ratings: {
        Row: {
          created_at: string
          id: number
          place_id: string
          rating: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          place_id: string
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: number
          place_id?: string
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_ratings_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_ratings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_tags: {
        Row: {
          created_at: string
          created_by: string | null
          is_primary: boolean
          place_id: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          is_primary?: boolean
          place_id: string
          tag_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          is_primary?: boolean
          place_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_tags_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_tags_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      place_tags_revisions: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          new_tag_ids: string[]
          old_tag_ids: string[]
          place_id: string
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: never
          new_tag_ids: string[]
          old_tag_ids?: string[]
          place_id: string
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: never
          new_tag_ids?: string[]
          old_tag_ids?: string[]
          place_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_tags_revisions_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_tags_revisions_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_tags_revisions_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      place_types: {
        Row: {
          background: string | null
          border: string | null
          color: string
          created_at: string
          faded_color: string | null
          form_description: string
          hidden: boolean | null
          id: string
          images: NonNullable<Json>
          long_description: string
          order: number
          parent_id: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          background?: string | null
          border?: string | null
          color: string
          created_at: string
          faded_color?: string | null
          form_description: string
          hidden?: boolean | null
          id: string
          images: NonNullable<Json>
          long_description: string
          order: number
          parent_id?: string | null
          title: string
          updated_at: string
        }
        Update: {
          background?: string | null
          border?: string | null
          color?: string
          created_at?: string
          faded_color?: string | null
          form_description?: string
          hidden?: boolean | null
          id?: string
          images?: NonNullable<Json>
          long_description?: string
          order?: number
          parent_id?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_types_parent_id_foreign"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "place_types"
            referencedColumns: ["id"]
          },
        ]
      }
      place_veille: {
        Row: {
          by_influence: boolean
          expedition_id: string
          faction_id: string | null
          is_neutral: boolean
          place_id: string
          planted_at: string
          pour_compagnie: string | null
          previous_expedition_id: string | null
          veilleur_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          by_influence?: boolean
          expedition_id: string
          faction_id?: string | null
          is_neutral?: boolean
          place_id: string
          planted_at?: string
          pour_compagnie?: string | null
          previous_expedition_id?: string | null
          veilleur_user_id?: string | null
        }
        Update: {
          by_influence?: boolean
          expedition_id?: string
          faction_id?: string | null
          is_neutral?: boolean
          place_id?: string
          planted_at?: string
          pour_compagnie?: string | null
          previous_expedition_id?: string | null
          veilleur_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "place_veille_expedition_id_fkey"
            columns: ["expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: true
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_pour_compagnie_fkey"
            columns: ["pour_compagnie"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_previous_expedition_id_fkey"
            columns: ["previous_expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_veilleur_user_id_fkey"
            columns: ["veilleur_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_veille_veilleur_user_id_fkey"
            columns: ["veilleur_user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      place_wishlist: {
        Row: {
          created_at: string
          id: number
          place_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          place_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: number
          place_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "place_wishlist_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_wishlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "place_wishlist_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places: {
        Row: {
          acces: string | null
          accessibility: string | null
          address: string
          author_id: string
          begin_at: string | null
          best_season: string | null
          bivouac: string | null
          bivouac_tolere: boolean
          bon_a_savoir: string | null
          created_at: string
          departement: string | null
          end_at: string | null
          era_id: string | null
          faction_id: string | null
          geocaching: string | null
          id: string
          images: NonNullable<Json>
          latitude: number
          longitude: number
          masked: boolean
          nature: string
          pays: string | null
          place_type_id: string
          private: boolean
          quand: string | null
          sensible: boolean | null
          seo_description: string | null
          seo_generated_at: string | null
          seo_source_hash: string | null
          slug: string | null
          text: string
          title: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          year_exact: number | null
        }
        ComputedFields: never
        Insert: {
          acces?: string | null
          accessibility?: string | null
          address: string
          author_id: string
          begin_at?: string | null
          best_season?: string | null
          bivouac?: string | null
          bivouac_tolere?: boolean
          bon_a_savoir?: string | null
          created_at: string
          departement?: string | null
          end_at?: string | null
          era_id?: string | null
          faction_id?: string | null
          geocaching?: string | null
          id: string
          images: NonNullable<Json>
          latitude: number
          longitude: number
          masked: boolean
          nature?: string
          pays?: string | null
          place_type_id: string
          private: boolean
          quand?: string | null
          sensible?: boolean | null
          seo_description?: string | null
          seo_generated_at?: string | null
          seo_source_hash?: string | null
          slug?: string | null
          text: string
          title: string
          updated_at: string
          verified_at?: string | null
          verified_by?: string | null
          year_exact?: number | null
        }
        Update: {
          acces?: string | null
          accessibility?: string | null
          address?: string
          author_id?: string
          begin_at?: string | null
          best_season?: string | null
          bivouac?: string | null
          bivouac_tolere?: boolean
          bon_a_savoir?: string | null
          created_at?: string
          departement?: string | null
          end_at?: string | null
          era_id?: string | null
          faction_id?: string | null
          geocaching?: string | null
          id?: string
          images?: NonNullable<Json>
          latitude?: number
          longitude?: number
          masked?: boolean
          nature?: string
          pays?: string | null
          place_type_id?: string
          private?: boolean
          quand?: string | null
          sensible?: boolean | null
          seo_description?: string | null
          seo_generated_at?: string | null
          seo_source_hash?: string | null
          slug?: string | null
          text?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          year_exact?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "places_author_id_foreign"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_author_id_foreign"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_era_id_fkey"
            columns: ["era_id"]
            isOneToOne: false
            referencedRelation: "eras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_place_type_id_foreign"
            columns: ["place_type_id"]
            isOneToOne: false
            referencedRelation: "place_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places_bookmarked: {
        Row: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          place_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_bookmarked_place_id_foreign"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_bookmarked_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_bookmarked_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places_discovered: {
        Row: {
          discovered_at: string
          method: string
          place_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          discovered_at?: string
          method?: string
          place_id: string
          user_id: string
        }
        Update: {
          discovered_at?: string
          method?: string
          place_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_discovered_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_discovered_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_discovered_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places_explored: {
        Row: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          place_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_explored_place_id_foreign"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_explored_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_explored_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places_liked: {
        Row: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          place_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_liked_place_id_foreign"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_liked_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_liked_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      places_viewed: {
        Row: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          id: string
          place_id: string
          updated_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          place_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "places_viewed_place_id_foreign"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_viewed_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "places_viewed_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      portraits: {
        Row: {
          amene: string[]
          anniv_jour: number | null
          anniv_mois: number | null
          attente: string | null
          decouverte: string[]
          decouverte_autre: string | null
          departement: string | null
          epoque_autre: string | null
          epoques: string[]
          mot: string | null
          plait: string[]
          repondu_le: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amene?: string[]
          anniv_jour?: number | null
          anniv_mois?: number | null
          attente?: string | null
          decouverte?: string[]
          decouverte_autre?: string | null
          departement?: string | null
          epoque_autre?: string | null
          epoques?: string[]
          mot?: string | null
          plait?: string[]
          repondu_le?: string | null
          user_id: string
        }
        Update: {
          amene?: string[]
          anniv_jour?: number | null
          anniv_mois?: number | null
          attente?: string | null
          decouverte?: string[]
          decouverte_autre?: string | null
          departement?: string | null
          epoque_autre?: string | null
          epoques?: string[]
          mot?: string | null
          plait?: string[]
          repondu_le?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portraits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "portraits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      presences: {
        Row: {
          latitude: number
          longitude: number
          user_id: string
          vu_a: string
        }
        ComputedFields: never
        Insert: {
          latitude: number
          longitude: number
          user_id: string
          vu_a?: string
        }
        Update: {
          latitude?: number
          longitude?: number
          user_id?: string
          vu_a?: string
        }
        Relationships: [
          {
            foreignKeyName: "presences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "presences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_log: {
        Row: {
          client_depuis: string | null
          created_at: string | null
          email: string | null
          id: number
          shopify_order_id: string | null
          shopify_tag: string | null
          status: string
          unlock_ref_id: number | null
          unlock_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          client_depuis?: string | null
          created_at?: string | null
          email?: string | null
          id?: number
          shopify_order_id?: string | null
          shopify_tag?: string | null
          status?: string
          unlock_ref_id?: number | null
          unlock_type?: string | null
          user_id?: string | null
        }
        Update: {
          client_depuis?: string | null
          created_at?: string | null
          email?: string | null
          id?: number
          shopify_order_id?: string | null
          shopify_tag?: string | null
          status?: string
          unlock_ref_id?: number | null
          unlock_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchase_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: number
          last_seen_at: string
          p256dh: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: number
          last_seen_at?: string
          p256dh: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: number
          last_seen_at?: string
          p256dh?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      quest_templates: {
        Row: {
          active: boolean
          created_at: string
          display_order: number
          icon: string
          id: string
          reward_couronnes: number
          reward_xp: number
          threshold: number
          tracker_kind: string
          type: string
          wording: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          display_order?: number
          icon: string
          id: string
          reward_couronnes?: number
          reward_xp: number
          threshold: number
          tracker_kind: string
          type: string
          wording: string
        }
        Update: {
          active?: boolean
          created_at?: string
          display_order?: number
          icon?: string
          id?: string
          reward_couronnes?: number
          reward_xp?: number
          threshold?: number
          tracker_kind?: string
          type?: string
          wording?: string
        }
        Relationships: []
      }
      questionnaire_demandes: {
        Row: {
          email: string
          le: string
        }
        ComputedFields: never
        Insert: {
          email: string
          le?: string
        }
        Update: {
          email?: string
          le?: string
        }
        Relationships: []
      }
      quetes: {
        Row: {
          auteur: string
          cree_le: string
          debut: string | null
          description: string | null
          fin: string
          fin_saisie: string | null
          id: string
          issue: string | null
          marque: boolean
          modifie_le: string
          photo: string | null
          quand: string | null
          rdv_heure: string | null
          rdv_lieu: string | null
          rdv_mot: string | null
          souvenir: string | null
          titre: string
        }
        ComputedFields: never
        Insert: {
          auteur: string
          cree_le?: string
          debut?: string | null
          description?: string | null
          fin: string
          fin_saisie?: string | null
          id?: string
          issue?: string | null
          marque?: boolean
          modifie_le?: string
          photo?: string | null
          quand?: string | null
          rdv_heure?: string | null
          rdv_lieu?: string | null
          rdv_mot?: string | null
          souvenir?: string | null
          titre: string
        }
        Update: {
          auteur?: string
          cree_le?: string
          debut?: string | null
          description?: string | null
          fin?: string
          fin_saisie?: string | null
          id?: string
          issue?: string | null
          marque?: boolean
          modifie_le?: string
          photo?: string | null
          quand?: string | null
          rdv_heure?: string | null
          rdv_lieu?: string | null
          rdv_mot?: string | null
          souvenir?: string | null
          titre?: string
        }
        Relationships: [
          {
            foreignKeyName: "quetes_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quetes_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      reactions_mots: {
        Row: {
          auteur: string
          emotion: string
          mot_le: string
          note: string | null
          quand: string
          qui: string
        }
        ComputedFields: never
        Insert: {
          auteur: string
          emotion: string
          mot_le: string
          note?: string | null
          quand?: string
          qui: string
        }
        Update: {
          auteur?: string
          emotion?: string
          mot_le?: string
          note?: string | null
          quand?: string
          qui?: string
        }
        Relationships: [
          {
            foreignKeyName: "reactions_mots_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reactions_mots_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reactions_mots_qui_fkey"
            columns: ["qui"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reactions_mots_qui_fkey"
            columns: ["qui"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      recits: {
        Row: {
          auteur: string
          created_at: string
          emotion: string | null
          evocation: string | null
          id: string
          lieu: string | null
          masque: boolean
          photos: string[]
          texte: string | null
          titre: string | null
          video: string | null
          voix: string | null
          zone_lat: number | null
          zone_lng: number | null
          zone_nom: string | null
        }
        ComputedFields: never
        Insert: {
          auteur: string
          created_at?: string
          emotion?: string | null
          evocation?: string | null
          id?: string
          lieu?: string | null
          masque?: boolean
          photos?: string[]
          texte?: string | null
          titre?: string | null
          video?: string | null
          voix?: string | null
          zone_lat?: number | null
          zone_lng?: number | null
          zone_nom?: string | null
        }
        Update: {
          auteur?: string
          created_at?: string
          emotion?: string | null
          evocation?: string | null
          id?: string
          lieu?: string | null
          masque?: boolean
          photos?: string[]
          texte?: string | null
          titre?: string | null
          video?: string | null
          voix?: string | null
          zone_lat?: number | null
          zone_lng?: number | null
          zone_nom?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recits_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recits_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recits_lieu_fkey"
            columns: ["lieu"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      refresh_tokens: {
        Row: {
          created_at: string
          disabled: boolean
          expires_at: string
          id: string
          updated_at: string
          user_id: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          disabled: boolean
          expires_at: string
          id: string
          updated_at: string
          user_id: string
          value: string
        }
        Update: {
          created_at?: string
          disabled?: boolean
          expires_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "refresh_tokens_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refresh_tokens_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      registre_lu: {
        Row: {
          lu_jusqua: number
          maj: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          lu_jusqua?: number
          maj?: string
          user_id: string
        }
        Update: {
          lu_jusqua?: number
          maj?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registre_lu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registre_lu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      registre_lu_canal: {
        Row: {
          canal: string
          lu_jusqua: number
          maj: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          lu_jusqua: number
          maj?: string
          user_id: string
        }
        Update: {
          canal?: string
          lu_jusqua?: number
          maj?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "registre_lu_canal_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registre_lu_canal_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      revendications: {
        Row: {
          cree_le: string
          id: number
          place_id: string
          pour_compagnie: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          id?: number
          place_id: string
          pour_compagnie?: string | null
          user_id: string
        }
        Update: {
          cree_le?: string
          id?: number
          place_id?: string
          pour_compagnie?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "revendications_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revendications_pour_compagnie_fkey"
            columns: ["pour_compagnie"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revendications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "revendications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          geocache: boolean | null
          id: string
          message: string
          place_id: string
          score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at: string
          geocache?: boolean | null
          id: string
          message: string
          place_id: string
          score: number
          updated_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          geocache?: boolean | null
          id?: string
          message?: string
          place_id?: string
          score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_place_id_foreign"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_foreign"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews_images: {
        Row: {
          image_media_id: string
          review_id: string
        }
        ComputedFields: never
        Insert: {
          image_media_id: string
          review_id: string
        }
        Update: {
          image_media_id?: string
          review_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_images_image_media_id_foreign"
            columns: ["image_media_id"]
            isOneToOne: false
            referencedRelation: "image_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_images_review_id_foreign"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      saluts: {
        Row: {
          created_at: string
          destinataire: string
          emotion: string
          evenement: string
          nombre: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          destinataire: string
          emotion?: string
          evenement: string
          nombre?: number
          user_id: string
        }
        Update: {
          created_at?: string
          destinataire?: string
          emotion?: string
          evenement?: string
          nombre?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saluts_destinataire_fkey"
            columns: ["destinataire"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saluts_destinataire_fkey"
            columns: ["destinataire"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saluts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saluts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_empreintes: {
        Row: {
          ajoutee_le: string
          ajoutee_par: string | null
          fragment_id: number
          id: number
          modele: string
          source: string
          vecteur: number[]
        }
        ComputedFields: never
        Insert: {
          ajoutee_le?: string
          ajoutee_par?: string | null
          fragment_id: number
          id?: never
          modele: string
          source: string
          vecteur: number[]
        }
        Update: {
          ajoutee_le?: string
          ajoutee_par?: string | null
          fragment_id?: number
          id?: never
          modele?: string
          source?: string
          vecteur?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "scan_empreintes_ajoutee_par_fkey"
            columns: ["ajoutee_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_empreintes_ajoutee_par_fkey"
            columns: ["ajoutee_par"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_empreintes_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
        ]
      }
      scans: {
        Row: {
          fragment_id: number
          id: number
          quand: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          fragment_id: number
          id?: never
          quand?: string
          user_id?: string | null
        }
        Update: {
          fragment_id?: number
          id?: never
          quand?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scans_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      shopify_unlocks: {
        Row: {
          created_at: string | null
          id: number
          shopify_tag: string
          unlock_ref_id: number
          unlock_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: number
          shopify_tag: string
          unlock_ref_id: number
          unlock_type?: string
        }
        Update: {
          created_at?: string | null
          id?: number
          shopify_tag?: string
          unlock_ref_id?: number
          unlock_type?: string
        }
        Relationships: []
      }
      signalements_enigme: {
        Row: {
          cree_le: string
          enigma_id: number
          id: number
          precision: string | null
          raison: string
          reponse_donnee: string | null
          reponse_proposee: string | null
          traite_le: string | null
          traite_par: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          enigma_id: number
          id?: number
          precision?: string | null
          raison: string
          reponse_donnee?: string | null
          reponse_proposee?: string | null
          traite_le?: string | null
          traite_par?: string | null
          user_id: string
        }
        Update: {
          cree_le?: string
          enigma_id?: number
          id?: number
          precision?: string | null
          raison?: string
          reponse_donnee?: string | null
          reponse_proposee?: string | null
          traite_le?: string | null
          traite_par?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signalements_enigme_enigma_id_fkey"
            columns: ["enigma_id"]
            isOneToOne: false
            referencedRelation: "enigmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_enigme_traite_par_fkey"
            columns: ["traite_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_enigme_traite_par_fkey"
            columns: ["traite_par"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_enigme_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_enigme_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      signalements_lieu: {
        Row: {
          cree_le: string
          id: number
          place_id: string
          precision: string | null
          raison: string
          traite_le: string | null
          traite_par: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cree_le?: string
          id?: number
          place_id: string
          precision?: string | null
          raison: string
          traite_le?: string | null
          traite_par?: string | null
          user_id: string
        }
        Update: {
          cree_le?: string
          id?: number
          place_id?: string
          precision?: string | null
          raison?: string
          traite_le?: string | null
          traite_par?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "signalements_lieu_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_lieu_traite_par_fkey"
            columns: ["traite_par"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_lieu_traite_par_fkey"
            columns: ["traite_par"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_lieu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "signalements_lieu_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      sondages: {
        Row: {
          choix: string[]
          officiel: boolean
          question: string
          recit: string
        }
        ComputedFields: never
        Insert: {
          choix: string[]
          officiel?: boolean
          question: string
          recit: string
        }
        Update: {
          choix?: string[]
          officiel?: boolean
          question?: string
          recit?: string
        }
        Relationships: [
          {
            foreignKeyName: "sondages_recit_fkey"
            columns: ["recit"]
            isOneToOne: true
            referencedRelation: "recits"
            referencedColumns: ["id"]
          },
        ]
      }
      suite_etapes: {
        Row: {
          id: number
          jour: number
          missive_id: number
          suite: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          jour: number
          missive_id: number
          suite: string
        }
        Update: {
          id?: never
          jour?: number
          missive_id?: number
          suite?: string
        }
        Relationships: [
          {
            foreignKeyName: "suite_etapes_missive_id_fkey"
            columns: ["missive_id"]
            isOneToOne: true
            referencedRelation: "missives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suite_etapes_suite_fkey"
            columns: ["suite"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["cle"]
          },
        ]
      }
      suite_inscriptions: {
        Row: {
          arretee_le: string | null
          inscrit_le: string
          jour_fait: number | null
          prochaine_le: string | null
          suite: string
          tour: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          arretee_le?: string | null
          inscrit_le?: string
          jour_fait?: number | null
          prochaine_le?: string | null
          suite: string
          tour?: number
          user_id: string
        }
        Update: {
          arretee_le?: string | null
          inscrit_le?: string
          jour_fait?: number | null
          prochaine_le?: string | null
          suite?: string
          tour?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suite_inscriptions_suite_fkey"
            columns: ["suite"]
            isOneToOne: false
            referencedRelation: "suites"
            referencedColumns: ["cle"]
          },
          {
            foreignKeyName: "suite_inscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suite_inscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      suites: {
        Row: {
          active: boolean
          active_depuis: string | null
          cle: string
          exige_accord: boolean
          nom: string
          revient_apres: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          active_depuis?: string | null
          cle: string
          exige_accord: boolean
          nom: string
          revient_apres?: number | null
        }
        Update: {
          active?: boolean
          active_depuis?: string | null
          cle?: string
          exige_accord?: boolean
          nom?: string
          revient_apres?: number | null
        }
        Relationships: []
      }
      tag_gauge_mapping: {
        Row: {
          gauge: string
          tag_id: string
        }
        ComputedFields: never
        Insert: {
          gauge?: string
          tag_id: string
        }
        Update: {
          gauge?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tag_gauge_mapping_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: true
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      tags: {
        Row: {
          background: string
          base_cost: number
          color: string
          created_at: string
          gauge: string
          hors_epoque: boolean
          icon: string | null
          id: string
          order: number
          reward_conquest: number
          reward_construction: number
          reward_energy: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          background?: string
          base_cost?: number
          color?: string
          created_at?: string
          gauge?: string
          hors_epoque?: boolean
          icon?: string | null
          id: string
          order?: number
          reward_conquest?: number
          reward_construction?: number
          reward_energy?: number
          title: string
          updated_at?: string
        }
        Update: {
          background?: string
          base_cost?: number
          color?: string
          created_at?: string
          gauge?: string
          hors_epoque?: boolean
          icon?: string | null
          id?: string
          order?: number
          reward_conquest?: number
          reward_construction?: number
          reward_energy?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      territoires_historiques: {
        Row: {
          departement: string
          nom: string
        }
        ComputedFields: never
        Insert: {
          departement: string
          nom: string
        }
        Update: {
          departement?: string
          nom?: string
        }
        Relationships: []
      }
      territory_name_proposals: {
        Row: {
          anchor_place_id: string
          created_at: string | null
          id: string
          name: string
          proposed_by: string
        }
        ComputedFields: never
        Insert: {
          anchor_place_id: string
          created_at?: string | null
          id?: string
          name: string
          proposed_by: string
        }
        Update: {
          anchor_place_id?: string
          created_at?: string | null
          id?: string
          name?: string
          proposed_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "territory_name_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "territory_name_proposals_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      territory_name_votes: {
        Row: {
          created_at: string | null
          id: string
          proposal_id: string
          value: number
          voter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          proposal_id: string
          value: number
          voter_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          proposal_id?: string
          value?: number
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "territory_name_votes_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "territory_name_proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "territory_name_votes_voter_id_fkey"
            columns: ["voter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "territory_name_votes_voter_id_fkey"
            columns: ["voter_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      territory_tiers: {
        Row: {
          id: number
          min_places: number
          title: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          min_places: number
          title: string
        }
        Update: {
          id?: number
          min_places?: number
          title?: string
        }
        Relationships: []
      }
      testeurs_du_camp: {
        Row: {
          ajoute_le: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ajoute_le?: string
          user_id: string
        }
        Update: {
          ajoute_le?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "testeurs_du_camp_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "testeurs_du_camp_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      title_fragments: {
        Row: {
          ability_cooldown_hours: number | null
          ability_type: string | null
          ability_value: number | null
          artiste: string | null
          artiste_photo_url: string | null
          audio_url: string | null
          bonus_type: string | null
          bonus_value: number | null
          collection: string | null
          created_at: string | null
          description: string | null
          edition: string | null
          edition_precision: string | null
          fond_url: string | null
          heritage: string | null
          histoire: string | null
          icon: string | null
          icon_url: string | null
          id: number
          illustration_sombre_url: string | null
          illustration_url: string | null
          image_url: string | null
          link_url: string | null
          mot_artiste: string | null
          name: string
          narrateur: string | null
          origine_lat: number | null
          origine_lng: number | null
          origine_nom: string | null
          resume: string | null
          shopify_collection: string | null
          shopify_handle: string | null
          synchronise_le: string | null
          theme: string | null
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          ability_cooldown_hours?: number | null
          ability_type?: string | null
          ability_value?: number | null
          artiste?: string | null
          artiste_photo_url?: string | null
          audio_url?: string | null
          bonus_type?: string | null
          bonus_value?: number | null
          collection?: string | null
          created_at?: string | null
          description?: string | null
          edition?: string | null
          edition_precision?: string | null
          fond_url?: string | null
          heritage?: string | null
          histoire?: string | null
          icon?: string | null
          icon_url?: string | null
          id?: number
          illustration_sombre_url?: string | null
          illustration_url?: string | null
          image_url?: string | null
          link_url?: string | null
          mot_artiste?: string | null
          name: string
          narrateur?: string | null
          origine_lat?: number | null
          origine_lng?: number | null
          origine_nom?: string | null
          resume?: string | null
          shopify_collection?: string | null
          shopify_handle?: string | null
          synchronise_le?: string | null
          theme?: string | null
          visible?: boolean
        }
        Update: {
          ability_cooldown_hours?: number | null
          ability_type?: string | null
          ability_value?: number | null
          artiste?: string | null
          artiste_photo_url?: string | null
          audio_url?: string | null
          bonus_type?: string | null
          bonus_value?: number | null
          collection?: string | null
          created_at?: string | null
          description?: string | null
          edition?: string | null
          edition_precision?: string | null
          fond_url?: string | null
          heritage?: string | null
          histoire?: string | null
          icon?: string | null
          icon_url?: string | null
          id?: number
          illustration_sombre_url?: string | null
          illustration_url?: string | null
          image_url?: string | null
          link_url?: string | null
          mot_artiste?: string | null
          name?: string
          narrateur?: string | null
          origine_lat?: number | null
          origine_lng?: number | null
          origine_nom?: string | null
          resume?: string | null
          shopify_collection?: string | null
          shopify_handle?: string | null
          synchronise_le?: string | null
          theme?: string | null
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "title_fragments_theme_fkey"
            columns: ["theme"]
            isOneToOne: false
            referencedRelation: "enigma_themes"
            referencedColumns: ["id"]
          },
        ]
      }
      titles: {
        Row: {
          condition: NonNullable<Json>
          created_at: string | null
          description: string | null
          faction_id: string | null
          icon: string | null
          id: number
          name: string
          name_f: string | null
          order: number
          type: string
          unlocks: string[] | null
        }
        ComputedFields: never
        Insert: {
          condition?: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          faction_id?: string | null
          icon?: string | null
          id?: number
          name: string
          name_f?: string | null
          order?: number
          type: string
          unlocks?: string[] | null
        }
        Update: {
          condition?: NonNullable<Json>
          created_at?: string | null
          description?: string | null
          faction_id?: string | null
          icon?: string | null
          id?: number
          name?: string
          name_f?: string | null
          order?: number
          type?: string
          unlocks?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "titles_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
        ]
      }
      titres_connaissance: {
        Row: {
          obtenu_le: string
          title_id: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          obtenu_le?: string
          title_id: number
          user_id: string
        }
        Update: {
          obtenu_le?: string
          title_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "titres_connaissance_title_id_fkey"
            columns: ["title_id"]
            isOneToOne: false
            referencedRelation: "titles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "titres_connaissance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "titres_connaissance_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      tutorial_slides: {
        Row: {
          active: boolean | null
          body: string
          created_at: string | null
          id: number
          image_url: string | null
          phase: string
          position: number
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          body: string
          created_at?: string | null
          id?: number
          image_url?: string | null
          phase: string
          position: number
          title: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean | null
          body?: string
          created_at?: string | null
          id?: number
          image_url?: string | null
          phase?: string
          position?: number
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      user_crowns: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_crowns_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_crowns_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      user_fragments: {
        Row: {
          fragment_id: number
          numero: number
          source: string
          unlocked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          fragment_id: number
          numero: number
          source?: string
          unlocked_at?: string | null
          user_id: string
        }
        Update: {
          fragment_id?: number
          numero?: number
          source?: string
          unlocked_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_fragments_fragment_id_fkey"
            columns: ["fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_fragments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_fragments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      user_quest_progress: {
        Row: {
          completed_at: string | null
          count: number
          date_local: string
          quest_template_id: string
          rewarded: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          count?: number
          date_local: string
          quest_template_id: string
          rewarded?: boolean
          user_id: string
        }
        Update: {
          completed_at?: string | null
          count?: number
          date_local?: string
          quest_template_id?: string
          rewarded?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_quest_progress_quest_template_id_fkey"
            columns: ["quest_template_id"]
            isOneToOne: false
            referencedRelation: "quest_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quest_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quest_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          accord_nouvelles: boolean
          accord_nouvelles_le: string | null
          accord_nouvelles_porte: string | null
          account_source: string | null
          active_banner_switched_at: string | null
          active_company_id: string | null
          avatar_url: string | null
          bio: string | null
          biography: string
          brouiller_pistes: boolean
          calendrier: string
          carte_skyrim: boolean
          charte_signee_le: string | null
          conditions_acceptees_le: string | null
          conditions_version: string | null
          conquest_points: number
          conquest_reset_at: string | null
          construction_points: number
          construction_reset_at: string | null
          contributions_count: number
          created_at: string
          display_name: string | null
          displayed_general_title_ids: number[] | null
          displayed_title_ids_v3: number[] | null
          email_address: string
          energy_points: number
          energy_reset_at: string
          entree_v2_le: string | null
          erudition_points: number
          exploration_points: number
          faction_change_count: number
          faction_change_window_start: string | null
          faction_changed_at: string | null
          faction_id: string | null
          first_name: string | null
          game_mode: string | null
          gender: string | null
          id: string
          instagram: string | null
          instagram_id: string | null
          is_active: boolean | null
          last_access: string | null
          last_device_os: string | null
          last_device_version: string | null
          last_login_at: string | null
          lieux_en_couleur: boolean
          location_name: string | null
          location_zip: string | null
          max_conquest: number
          max_construction: number
          max_energy: number
          max_vitalite: number | null
          muted_user_ids: string[]
          notoriety_points: number
          password: string | null
          push_important_enabled: boolean
          push_recap_enabled: boolean
          rank: string
          role: string
          shopify_customer_id: number | null
          show_departement: boolean
          show_envies: boolean
          signe_fragment_id: number | null
          supprime_le: string | null
          timezone: string
          title_gender: string
          tutorial_completed_at: string | null
          updated_at: string
          veteran_first_era: boolean
          veteran_welcomed_at: string | null
          vitalite_points: number | null
          vitalite_reset_at: string | null
          website_url: string | null
          xp_total: number
        }
        ComputedFields: never
        Insert: {
          accord_nouvelles?: boolean
          accord_nouvelles_le?: string | null
          accord_nouvelles_porte?: string | null
          account_source?: string | null
          active_banner_switched_at?: string | null
          active_company_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          biography?: string
          brouiller_pistes?: boolean
          calendrier?: string
          carte_skyrim?: boolean
          charte_signee_le?: string | null
          conditions_acceptees_le?: string | null
          conditions_version?: string | null
          conquest_points?: number
          conquest_reset_at?: string | null
          construction_points?: number
          construction_reset_at?: string | null
          contributions_count?: number
          created_at?: string
          display_name?: string | null
          displayed_general_title_ids?: number[] | null
          displayed_title_ids_v3?: number[] | null
          email_address: string
          energy_points?: number
          energy_reset_at?: string
          entree_v2_le?: string | null
          erudition_points?: number
          exploration_points?: number
          faction_change_count?: number
          faction_change_window_start?: string | null
          faction_changed_at?: string | null
          faction_id?: string | null
          first_name?: string | null
          game_mode?: string | null
          gender?: string | null
          id: string
          instagram?: string | null
          instagram_id?: string | null
          is_active?: boolean | null
          last_access?: string | null
          last_device_os?: string | null
          last_device_version?: string | null
          last_login_at?: string | null
          lieux_en_couleur?: boolean
          location_name?: string | null
          location_zip?: string | null
          max_conquest?: number
          max_construction?: number
          max_energy?: number
          max_vitalite?: number | null
          muted_user_ids?: string[]
          notoriety_points?: number
          password?: string | null
          push_important_enabled?: boolean
          push_recap_enabled?: boolean
          rank?: string
          role: string
          shopify_customer_id?: number | null
          show_departement?: boolean
          show_envies?: boolean
          signe_fragment_id?: number | null
          supprime_le?: string | null
          timezone?: string
          title_gender?: string
          tutorial_completed_at?: string | null
          updated_at?: string
          veteran_first_era?: boolean
          veteran_welcomed_at?: string | null
          vitalite_points?: number | null
          vitalite_reset_at?: string | null
          website_url?: string | null
          xp_total?: number
        }
        Update: {
          accord_nouvelles?: boolean
          accord_nouvelles_le?: string | null
          accord_nouvelles_porte?: string | null
          account_source?: string | null
          active_banner_switched_at?: string | null
          active_company_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          biography?: string
          brouiller_pistes?: boolean
          calendrier?: string
          carte_skyrim?: boolean
          charte_signee_le?: string | null
          conditions_acceptees_le?: string | null
          conditions_version?: string | null
          conquest_points?: number
          conquest_reset_at?: string | null
          construction_points?: number
          construction_reset_at?: string | null
          contributions_count?: number
          created_at?: string
          display_name?: string | null
          displayed_general_title_ids?: number[] | null
          displayed_title_ids_v3?: number[] | null
          email_address?: string
          energy_points?: number
          energy_reset_at?: string
          entree_v2_le?: string | null
          erudition_points?: number
          exploration_points?: number
          faction_change_count?: number
          faction_change_window_start?: string | null
          faction_changed_at?: string | null
          faction_id?: string | null
          first_name?: string | null
          game_mode?: string | null
          gender?: string | null
          id?: string
          instagram?: string | null
          instagram_id?: string | null
          is_active?: boolean | null
          last_access?: string | null
          last_device_os?: string | null
          last_device_version?: string | null
          last_login_at?: string | null
          lieux_en_couleur?: boolean
          location_name?: string | null
          location_zip?: string | null
          max_conquest?: number
          max_construction?: number
          max_energy?: number
          max_vitalite?: number | null
          muted_user_ids?: string[]
          notoriety_points?: number
          password?: string | null
          push_important_enabled?: boolean
          push_recap_enabled?: boolean
          rank?: string
          role?: string
          shopify_customer_id?: number | null
          show_departement?: boolean
          show_envies?: boolean
          signe_fragment_id?: number | null
          supprime_le?: string | null
          timezone?: string
          title_gender?: string
          tutorial_completed_at?: string | null
          updated_at?: string
          veteran_first_era?: boolean
          veteran_welcomed_at?: string | null
          vitalite_points?: number | null
          vitalite_reset_at?: string | null
          website_url?: string | null
          xp_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "users_active_company_id_fkey"
            columns: ["active_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_signe_fragment_id_fkey"
            columns: ["signe_fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
        ]
      }
      veille_history: {
        Row: {
          expedition_id: string | null
          faction_id: string | null
          id: number
          is_neutral: boolean
          place_id: string
          planted_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          expedition_id?: string | null
          faction_id?: string | null
          id?: number
          is_neutral?: boolean
          place_id: string
          planted_at?: string
          user_id?: string | null
        }
        Update: {
          expedition_id?: string | null
          faction_id?: string | null
          id?: number
          is_neutral?: boolean
          place_id?: string
          planted_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "veille_history_expedition_id_fkey"
            columns: ["expedition_id"]
            isOneToOne: false
            referencedRelation: "expeditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veille_history_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veille_history_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veille_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "veille_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      versions_lieu: {
        Row: {
          acces: string | null
          annee: number | null
          auteur: string | null
          bivouac_tolere: boolean
          bon_a_savoir: string | null
          cree_le: string
          epoque: string | null
          id: number
          natures: string[]
          nom: string
          note: string | null
          place_id: string
          quand: string | null
          recit: string
        }
        ComputedFields: never
        Insert: {
          acces?: string | null
          annee?: number | null
          auteur?: string | null
          bivouac_tolere?: boolean
          bon_a_savoir?: string | null
          cree_le?: string
          epoque?: string | null
          id?: number
          natures: string[]
          nom: string
          note?: string | null
          place_id: string
          quand?: string | null
          recit: string
        }
        Update: {
          acces?: string | null
          annee?: number | null
          auteur?: string | null
          bivouac_tolere?: boolean
          bon_a_savoir?: string | null
          cree_le?: string
          epoque?: string | null
          id?: number
          natures?: string[]
          nom?: string
          note?: string | null
          place_id?: string
          quand?: string | null
          recit?: string
        }
        Relationships: [
          {
            foreignKeyName: "versions_lieu_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "versions_lieu_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "versions_lieu_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "places"
            referencedColumns: ["id"]
          },
        ]
      }
      vetements_shopify: {
        Row: {
          type_shopify: string
          vetement: string
        }
        ComputedFields: never
        Insert: {
          type_shopify: string
          vetement: string
        }
        Update: {
          type_shopify?: string
          vetement?: string
        }
        Relationships: []
      }
      voeux: {
        Row: {
          annee: number
          auteur: string
          cree_le: string
          id: string
          texte: string
        }
        ComputedFields: never
        Insert: {
          annee?: number
          auteur: string
          cree_le?: string
          id?: string
          texte: string
        }
        Update: {
          annee?: number
          auteur?: string
          cree_le?: string
          id?: string
          texte?: string
        }
        Relationships: [
          {
            foreignKeyName: "voeux_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voeux_auteur_fkey"
            columns: ["auteur"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      votes: {
        Row: {
          choix: number
          created_at: string
          recit: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          choix: number
          created_at?: string
          recit: string
          user_id: string
        }
        Update: {
          choix?: number
          created_at?: string
          recit?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votes_recit_fkey"
            columns: ["recit"]
            isOneToOne: false
            referencedRelation: "sondages"
            referencedColumns: ["recit"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      voyage_flags: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          reason: string
          reporter_user_id: string
          resolved_at: string | null
          resolved_by: string | null
          voyage_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          reason: string
          reporter_user_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          voyage_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          reason?: string
          reporter_user_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          voyage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyage_flags_reporter_user_id_fkey"
            columns: ["reporter_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_flags_reporter_user_id_fkey"
            columns: ["reporter_user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_flags_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_flags_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_flags_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
        ]
      }
      voyage_message_reads: {
        Row: {
          last_read_at: string
          user_id: string
          voyage_id: string
        }
        ComputedFields: never
        Insert: {
          last_read_at?: string
          user_id: string
          voyage_id: string
        }
        Update: {
          last_read_at?: string
          user_id?: string
          voyage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyage_message_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_message_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_message_reads_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
        ]
      }
      voyage_messages: {
        Row: {
          content: string
          created_at: string
          id: number
          user_id: string
          voyage_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: number
          user_id: string
          voyage_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: number
          user_id?: string
          voyage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyage_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_messages_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
        ]
      }
      voyage_participants: {
        Row: {
          joined_at: string
          request_message: string | null
          status: string
          user_id: string
          validated_at: string | null
          voyage_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          request_message?: string | null
          status: string
          user_id: string
          validated_at?: string | null
          voyage_id: string
        }
        Update: {
          joined_at?: string
          request_message?: string | null
          status?: string
          user_id?: string
          validated_at?: string | null
          voyage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyage_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_participants_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
        ]
      }
      voyage_report_medias: {
        Row: {
          created_at: string
          duration_seconds: number | null
          id: string
          kind: string
          size_bytes: number | null
          storage_path: string
          user_id: string
          voyage_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          kind: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
          voyage_id: string
        }
        Update: {
          created_at?: string
          duration_seconds?: number | null
          id?: string
          kind?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
          voyage_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyage_report_medias_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_report_medias_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_report_medias_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_report_medias_voyage_id_user_id_fkey"
            columns: ["voyage_id", "user_id"]
            isOneToOne: false
            referencedRelation: "voyage_reports"
            referencedColumns: ["voyage_id", "user_id"]
          },
        ]
      }
      voyage_reports: {
        Row: {
          cover_media_id: string | null
          created_at: string
          is_public: boolean
          text_content: string | null
          updated_at: string
          user_id: string
          voyage_id: string
          xp_awarded: boolean
        }
        ComputedFields: never
        Insert: {
          cover_media_id?: string | null
          created_at?: string
          is_public?: boolean
          text_content?: string | null
          updated_at?: string
          user_id: string
          voyage_id: string
          xp_awarded?: boolean
        }
        Update: {
          cover_media_id?: string | null
          created_at?: string
          is_public?: boolean
          text_content?: string | null
          updated_at?: string
          user_id?: string
          voyage_id?: string
          xp_awarded?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "voyage_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_reports_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyage_reports_voyage_id_fkey"
            columns: ["voyage_id"]
            isOneToOne: false
            referencedRelation: "voyages"
            referencedColumns: ["id"]
          },
        ]
      }
      voyages: {
        Row: {
          call_author_id: string | null
          call_text: string | null
          call_updated_at: string | null
          cancelled_at: string | null
          chief_user_id: string
          cover_image_url: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          rdv_at: string | null
          rdv_label: string | null
          rdv_lat: number
          rdv_lng: number
          slots_max: number | null
          slots_open: boolean
          status: string
          updated_at: string
          validation_mode: string
        }
        ComputedFields: never
        Insert: {
          call_author_id?: string | null
          call_text?: string | null
          call_updated_at?: string | null
          cancelled_at?: string | null
          chief_user_id: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          rdv_at?: string | null
          rdv_label?: string | null
          rdv_lat: number
          rdv_lng: number
          slots_max?: number | null
          slots_open?: boolean
          status?: string
          updated_at?: string
          validation_mode: string
        }
        Update: {
          call_author_id?: string | null
          call_text?: string | null
          call_updated_at?: string | null
          cancelled_at?: string | null
          chief_user_id?: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          rdv_at?: string | null
          rdv_label?: string | null
          rdv_lat?: number
          rdv_lng?: number
          slots_max?: number | null
          slots_open?: boolean
          status?: string
          updated_at?: string
          validation_mode?: string
        }
        Relationships: [
          {
            foreignKeyName: "voyages_call_author_id_fkey"
            columns: ["call_author_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyages_call_author_id_fkey"
            columns: ["call_author_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyages_chief_user_id_fkey"
            columns: ["chief_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voyages_chief_user_id_fkey"
            columns: ["chief_user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      daily_enigma_status: {
        Row: {
          correct: boolean | null
          enigma_id: number | null
          response_date: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "enigma_responses_enigma_id_fkey"
            columns: ["enigma_id"]
            isOneToOne: false
            referencedRelation: "enigmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigma_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enigma_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users_admin"
            referencedColumns: ["id"]
          },
        ]
      }
      echo_personnes: {
        Row: {
          accord: boolean | null
          accord_le: string | null
          email: string | null
          id: string | null
          prenom: string | null
          supprimee: boolean | null
        }
        ComputedFields: never
        Insert: {
          accord?: boolean | null
          accord_le?: string | null
          email?: never
          id?: never
          prenom?: never
          supprimee?: never
        }
        Update: {
          accord?: boolean | null
          accord_le?: string | null
          email?: never
          id?: never
          prenom?: never
          supprimee?: never
        }
        Relationships: []
      }
      movement_stats: {
        Row: {
          places_count: number | null
          users_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      movement_wall_photos: {
        Row: {
          created_at: string | null
          image_id: string | null
          image_url: string | null
          location_name: string | null
          message: string | null
          rating_experience: number | null
          rating_products: number | null
          shopify_product_handle: string | null
          shopify_product_title: string | null
          submission_id: string | null
          submitter_instagram: string | null
          submitter_name: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      users_admin: {
        Row: {
          account_source: string | null
          active_banner_switched_at: string | null
          active_company_id: string | null
          avatar_url: string | null
          bio: string | null
          biography: string | null
          brouiller_pistes: boolean | null
          charte_signee_le: string | null
          conquest_points: number | null
          conquest_reset_at: string | null
          construction_points: number | null
          construction_reset_at: string | null
          contributions_count: number | null
          created_at: string | null
          display_name: string | null
          displayed_general_title_ids: number[] | null
          displayed_title_ids_v3: number[] | null
          email_address: string | null
          energy_points: number | null
          energy_reset_at: string | null
          erudition_points: number | null
          exploration_points: number | null
          faction_change_count: number | null
          faction_change_window_start: string | null
          faction_changed_at: string | null
          faction_id: string | null
          first_name: string | null
          game_mode: string | null
          gender: string | null
          id: string | null
          instagram: string | null
          instagram_id: string | null
          is_active: boolean | null
          last_access: string | null
          last_device_os: string | null
          last_device_version: string | null
          last_login_at: string | null
          lieux_en_couleur: boolean | null
          location_name: string | null
          location_zip: string | null
          max_conquest: number | null
          max_construction: number | null
          max_energy: number | null
          max_vitalite: number | null
          muted_user_ids: string[] | null
          notoriety_points: number | null
          password: string | null
          push_important_enabled: boolean | null
          push_recap_enabled: boolean | null
          rank: string | null
          role: string | null
          shopify_customer_id: number | null
          show_departement: boolean | null
          show_envies: boolean | null
          signe_fragment_id: number | null
          timezone: string | null
          title_gender: string | null
          tutorial_completed_at: string | null
          updated_at: string | null
          veteran_first_era: boolean | null
          veteran_welcomed_at: string | null
          vitalite_points: number | null
          vitalite_reset_at: string | null
          website_url: string | null
          xp_total: number | null
        }
        ComputedFields: never
        Insert: {
          account_source?: string | null
          active_banner_switched_at?: string | null
          active_company_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          biography?: string | null
          brouiller_pistes?: boolean | null
          charte_signee_le?: string | null
          conquest_points?: number | null
          conquest_reset_at?: string | null
          construction_points?: number | null
          construction_reset_at?: string | null
          contributions_count?: number | null
          created_at?: string | null
          display_name?: string | null
          displayed_general_title_ids?: number[] | null
          displayed_title_ids_v3?: number[] | null
          email_address?: string | null
          energy_points?: number | null
          energy_reset_at?: string | null
          erudition_points?: number | null
          exploration_points?: number | null
          faction_change_count?: number | null
          faction_change_window_start?: string | null
          faction_changed_at?: string | null
          faction_id?: string | null
          first_name?: string | null
          game_mode?: string | null
          gender?: string | null
          id?: string | null
          instagram?: string | null
          instagram_id?: string | null
          is_active?: boolean | null
          last_access?: string | null
          last_device_os?: string | null
          last_device_version?: string | null
          last_login_at?: string | null
          lieux_en_couleur?: boolean | null
          location_name?: string | null
          location_zip?: string | null
          max_conquest?: number | null
          max_construction?: number | null
          max_energy?: number | null
          max_vitalite?: number | null
          muted_user_ids?: string[] | null
          notoriety_points?: number | null
          password?: string | null
          push_important_enabled?: boolean | null
          push_recap_enabled?: boolean | null
          rank?: string | null
          role?: string | null
          shopify_customer_id?: number | null
          show_departement?: boolean | null
          show_envies?: boolean | null
          signe_fragment_id?: number | null
          timezone?: string | null
          title_gender?: string | null
          tutorial_completed_at?: string | null
          updated_at?: string | null
          veteran_first_era?: boolean | null
          veteran_welcomed_at?: string | null
          vitalite_points?: number | null
          vitalite_reset_at?: string | null
          website_url?: string | null
          xp_total?: number | null
        }
        Update: {
          account_source?: string | null
          active_banner_switched_at?: string | null
          active_company_id?: string | null
          avatar_url?: string | null
          bio?: string | null
          biography?: string | null
          brouiller_pistes?: boolean | null
          charte_signee_le?: string | null
          conquest_points?: number | null
          conquest_reset_at?: string | null
          construction_points?: number | null
          construction_reset_at?: string | null
          contributions_count?: number | null
          created_at?: string | null
          display_name?: string | null
          displayed_general_title_ids?: number[] | null
          displayed_title_ids_v3?: number[] | null
          email_address?: string | null
          energy_points?: number | null
          energy_reset_at?: string | null
          erudition_points?: number | null
          exploration_points?: number | null
          faction_change_count?: number | null
          faction_change_window_start?: string | null
          faction_changed_at?: string | null
          faction_id?: string | null
          first_name?: string | null
          game_mode?: string | null
          gender?: string | null
          id?: string | null
          instagram?: string | null
          instagram_id?: string | null
          is_active?: boolean | null
          last_access?: string | null
          last_device_os?: string | null
          last_device_version?: string | null
          last_login_at?: string | null
          lieux_en_couleur?: boolean | null
          location_name?: string | null
          location_zip?: string | null
          max_conquest?: number | null
          max_construction?: number | null
          max_energy?: number | null
          max_vitalite?: number | null
          muted_user_ids?: string[] | null
          notoriety_points?: number | null
          password?: string | null
          push_important_enabled?: boolean | null
          push_recap_enabled?: boolean | null
          rank?: string | null
          role?: string | null
          shopify_customer_id?: number | null
          show_departement?: boolean | null
          show_envies?: boolean | null
          signe_fragment_id?: number | null
          timezone?: string | null
          title_gender?: string | null
          tutorial_completed_at?: string | null
          updated_at?: string | null
          veteran_first_era?: boolean | null
          veteran_welcomed_at?: string | null
          vitalite_points?: number | null
          vitalite_reset_at?: string | null
          website_url?: string | null
          xp_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "users_active_company_id_fkey"
            columns: ["active_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_faction_id_fkey"
            columns: ["faction_id"]
            isOneToOne: false
            referencedRelation: "factions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "users_signe_fragment_id_fkey"
            columns: ["signe_fragment_id"]
            isOneToOne: false
            referencedRelation: "title_fragments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _activite_du_camp: {
        Args: Record<PropertyKey, never>
        Returns: {
          fait: string
          nombre: number
          quand: string
          qui: string
          sorte: string
          sujet: string
        }[]
      }
      _announcement_slugify: { Args: { p_title: string }; Returns: string }
      _answer_enigma_internal: {
        Args: { p_answer: string; p_enigma_id: number; p_user_id: string }
        Returns: Json
      }
      _answer_fragment_enigma_internal: {
        Args: {
          p_answer: string
          p_enigma_id: number
          p_fragment_id: number
          p_user_id: string
        }
        Returns: Json
      }
      _attribuer_titres_connaissance: {
        Args: { p_theme: string; p_user: string }
        Returns: string[]
      }
      _au_camp: { Args: { p_moi: string }; Returns: boolean }
      _au_canal_du_camp: { Args: { p_user: string }; Returns: boolean }
      _aujourdhui: { Args: Record<PropertyKey, never>; Returns: string }
      _auteur_du_chemin: { Args: { p_evenement: string }; Returns: string }
      _barem: { Args: { p_default?: number; p_key: string }; Returns: number }
      _blob_dominant_faction: {
        Args: { p_blob_place_ids: string[] }
        Returns: string
      }
      _caller_user_id: { Args: Record<PropertyKey, never>; Returns: string }
      _can_edit_place_meta: {
        Args: { p_caller: string; p_place_id: string }
        Returns: boolean
      }
      _carte_compagnie: { Args: { p_id: string; p_moi: string }; Returns: Json }
      _carte_lieu: { Args: { p_place_id: string }; Returns: Json }
      _compte_emotions: { Args: { p_emotions: string[] }; Returns: Json }
      _contribute_to_place_internal: {
        Args: {
          p_content?: string
          p_era_id?: string
          p_image_url?: string
          p_place_id: string
          p_type: string
          p_user_id: string
          p_year_exact?: number
        }
        Returns: Json
      }
      _cout_decouverte: {
        Args: { p_id: string; p_lat: number; p_lng: number }
        Returns: Json
      }
      _create_place_internal: {
        Args: {
          p_address?: string
          p_carnet_title?: string
          p_era_id?: string
          p_images?: Json
          p_latitude: number
          p_longitude: number
          p_tag_id: string
          p_text?: string
          p_title: string
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
          p_year_exact?: number
        }
        Returns: Json
      }
      _creer_titres_culture: { Args: { p_theme: string }; Returns: undefined }
      _crown_eligible_today: {
        Args: { p_n_total: number; p_place_id: string; p_user_id: string }
        Returns: boolean
      }
      _crown_proba_for_n: { Args: { p_n: number }; Returns: number }
      _defender_effective_score: {
        Args: { p_place_id: string }
        Returns: number
      }
      _defender_favor_only: { Args: { p_place_id: string }; Returns: number }
      _defi_completed_at: {
        Args: {
          p_action: string
          p_tag_id: string
          p_threshold: number
          p_ws: string
        }
        Returns: string
      }
      _defi_effective_ws: {
        Args: { p_cadence: string; p_counts_from: string }
        Returns: string
      }
      _defi_events: {
        Args: { p_action: string; p_tag_id: string; p_ws: string }
        Returns: {
          ts: string
          uid: string
        }[]
      }
      _defi_period_key: { Args: { p_cadence: string }; Returns: string }
      _defi_progress: {
        Args: {
          p_action: string
          p_collective: boolean
          p_tag_id: string
          p_user_id: string
          p_ws: string
        }
        Returns: number
      }
      _defi_window_start: { Args: { p_cadence: string }; Returns: string }
      _distance_m: {
        Args: { p_lat1: number; p_lat2: number; p_lng1: number; p_lng2: number }
        Returns: number
      }
      _ecrire_titre_du_codex: {
        Args: { p_condition: Json; p_nom: string }
        Returns: undefined
      }
      _emoji_de: { Args: { p_emotion: string }; Returns: string }
      _energie_max: { Args: { p_user: string }; Returns: number }
      _enigma_answer_matches: {
        Args: { p_correct: string; p_user: string }
        Returns: boolean
      }
      _enigma_juste: {
        Args: { p_answer: string; p_reponse: string; p_variantes: string[] }
        Returns: boolean
      }
      _enigma_normalize: { Args: { p_input: string }; Returns: string }
      _enigma_score_weighted: {
        Args: { p_from?: string; p_to?: string; p_user_id: string }
        Returns: number
      }
      _enigmes_du_jeu: {
        Args: { p_theme: string }
        Returns: {
          accepted_answers: string[]
          active: boolean
          answer: string
          choices: Json | null
          created_at: string
          difficulty: string
          explanation: string
          format: string
          fragment_id: number | null
          id: number
          lore_text: string
          place_tag: string | null
          question: string
          recit: string | null
          theme: string | null
          type: string
        }[]
        SetofOptions: {
          from: "*"
          to: "enigmas"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      _enigmes_resolues: {
        Args: { p_theme: string; p_user: string }
        Returns: {
          enigma_id: number
          le: string
        }[]
      }
      _essai_du_camp: { Args: { p_user: string }; Returns: boolean }
      _est_porteur: { Args: { p_user: string }; Returns: boolean }
      _etat_du_lieu: {
        Args: { p_id: string }
        Returns: {
          acces: string
          annee: number
          bivouac_tolere: boolean
          bon_a_savoir: string
          epoque: string
          natures: string[]
          nom: string
          quand: string
          recit: string
        }[]
      }
      _eveil_en_attente: {
        Args: { p_eveil: number }
        Returns: {
          effacee_le: string | null
          enigma_id: number
          eveillee_le: string
          id: number
          lat: number
          lng: number
          theme: string
        }
        SetofOptions: {
          from: "*"
          to: "enigmes_eveillees"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _eveiller_enigmes: { Args: Record<PropertyKey, never>; Returns: number }
      _faction_chef: { Args: { p_faction_id: string }; Returns: string }
      _faction_gold_coupe: {
        Args: { p_faction_id: string; p_from?: string; p_to?: string }
        Returns: number
      }
      _faction_is_locked: { Args: { p_faction_id: string }; Returns: boolean }
      _faction_member_scores: {
        Args: {
          p_faction_id: string
          p_season_from: string
          p_season_to: string
        }
        Returns: {
          coupe_score: number
          faction_rank: number
          glory: number
          user_id: string
        }[]
      }
      _grade_label: {
        Args: { p_faction_id: string; p_gender: string; p_rank: number }
        Returns: string
      }
      _has_discovered: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: boolean
      }
      _hasard_fixe: { Args: { p_texte: string }; Returns: number }
      _hauts_faits: {
        Args: Record<PropertyKey, never>
        Returns: {
          fait: string
          genre: string
          palier: number
          quand: string
          qui: string
          sujet: string
        }[]
      }
      _hub_bornes: {
        Args: { p_periode: string }
        Returns: {
          avant_debut: string
          avant_fin: string
          debut: string
        }[]
      }
      _hub_comptes_base: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar: string
          client: boolean
          code: string
          departement: string
          derniere_visite: string
          email: string
          entree_v2: string
          fragments: number
          id: string
          inscrit: string
          nom: string
          provenance: string
          role: string
        }[]
      }
      _hub_pouls: { Args: { p_debut: string; p_fin: string }; Returns: Json }
      _hub_pouls_periode: { Args: { p_periode: string }; Returns: Json }
      _inscrire: {
        Args: { p_suite: string; p_user: string }
        Returns: undefined
      }
      _is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      _is_staff:
        | { Args: Record<PropertyKey, never>; Returns: boolean }
        | { Args: { p_caller: string }; Returns: boolean }
      _is_voyage_admin: { Args: { p_user_id: string }; Returns: boolean }
      _level_from_xp: { Args: { p_xp: number }; Returns: number }
      _lieu_public: { Args: { p_id: string }; Returns: boolean }
      _lieu_visible: { Args: { p_id: string }; Returns: boolean }
      _lieux_compagnie: { Args: { p_id: string }; Returns: number }
      _liste_membres: {
        Args: { p_liste: string }
        Returns: {
          user_id: string
        }[]
      }
      _member_gold_coupe: {
        Args: {
          p_faction_id: string
          p_from?: string
          p_to?: string
          p_user_id: string
        }
        Returns: number
      }
      _member_grade_rank: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: number
      }
      _mes_scans: {
        Args: { p_user: string }
        Returns: {
          fragment_id: number
          scans: number
        }[]
      }
      _mon_fichier: { Args: { p_moi: string; p_url: string }; Returns: boolean }
      _mot: { Args: { p_id: number }; Returns: Json }
      _mot_a_viser: {
        Args: { p_auteur: string }
        Returns: {
          auteur: string
          created_at: string
          texte: string | null
          voix: string | null
        }
        SetofOptions: {
          from: "*"
          to: "mots_au_camp"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _mot_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      _mot_quete: { Args: { p_id: number }; Returns: Json }
      _mot_recit: { Args: { p_id: number }; Returns: Json }
      _nature_de: { Args: { p_id: string }; Returns: Json }
      _nom_titre: {
        Args: {
          p_genre: string
          p_titre: Omit<
            Database["public"]["Tables"]["titles"]["Row"],
            Database["public"]["Tables"]["titles"]["ComputedFields"]
          >
        }
        Returns: string
      }
      _notification_v2: { Args: { p_type: string }; Returns: boolean }
      _notify_court_challengers: {
        Args: {
          p_data: Json
          p_exclude_user_id?: string
          p_place_id: string
          p_type: string
          p_veilleur_exp_id: string
        }
        Returns: undefined
      }
      _notify_court_members: {
        Args: {
          p_data: Json
          p_exclude_user_id?: string
          p_expedition_id: string
          p_type: string
        }
        Returns: undefined
      }
      _nouveautes_lues_jusqua: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _nouvelles_du_camp: {
        Args: Record<PropertyKey, never>
        Returns: {
          fait: string
          genre: string
          images: Json
          lieu: string
          nombre: number
          quand: string
          qui: string
          region: string
          sujet: string
        }[]
      }
      _photos_du_lieu: { Args: { p_id: string }; Returns: Json }
      _pick_defi: {
        Args: { p_cadence: string; p_scope: string }
        Returns: {
          action: string
          active: boolean
          cadence: string
          counts_from: string | null
          created_at: string
          display_order: number
          icon: string
          id: string
          reward_couronnes: number
          scope: string
          tag_id: string | null
          threshold: number
          wording: string
        }
        SetofOptions: {
          from: "*"
          to: "defis"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _pin_frais: { Args: { p_pose_le: string }; Returns: boolean }
      _poids_enigme: { Args: { p_difficulte: string }; Returns: number }
      _point_dans_les_cercles: {
        Args: { p_cercles: Json }
        Returns: Record<string, unknown>
      }
      _points_connaissance: {
        Args: { p_theme: string; p_user: string }
        Returns: number
      }
      _poser_anniversaire: {
        Args: { p_jour: number; p_mois: number; p_user: string }
        Returns: undefined
      }
      _presents_autour: {
        Args: { p_id: string }
        Returns: {
          distance: number
          user_id: string
        }[]
      }
      _pseudo_instagram: { Args: { p_saisie: string }; Returns: string }
      _quete_json: {
        Args: {
          p_moi: string
          q: Omit<
            Database["public"]["Tables"]["quetes"]["Row"],
            Database["public"]["Tables"]["quetes"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      _rattacher_lieu: {
        Args: { p_lat: number; p_lng: number }
        Returns: {
          departement: string
          pays: string
        }[]
      }
      _refus: {
        Args: { p_hint: string; p_message: string }
        Returns: undefined
      }
      _region_montree: { Args: { p_user: string }; Returns: string }
      _reglage: { Args: { p_cle: string; p_defaut: number }; Returns: number }
      _rendre_le_point: {
        Args: { p_enigme: number; p_user: string }
        Returns: boolean
      }
      _require_min_discoveries: {
        Args: { p_min: number; p_user_id: string }
        Returns: Json
      }
      _require_min_level: {
        Args: { p_min_level: number; p_user_id: string }
        Returns: Json
      }
      _reveiller_missives: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      _revendiquer: {
        Args: {
          p_id: string
          p_moi: string
          p_nom: string
          p_pour: string
          p_valides: string[]
        }
        Returns: Json
      }
      _role_compagnie: {
        Args: { p_id: string; p_user: string }
        Returns: string
      }
      _rubrique_v1: {
        Args: {
          p_apres: string
          p_avant: string
          p_id: string
          p_qui: string
          p_type: string
        }
        Returns: undefined
      }
      _seuil_connaissance: {
        Args: { p_palier: number; p_theme: string }
        Returns: number
      }
      _silhouette: { Args: { p_geom: unknown }; Returns: Json }
      _succession: { Args: { p_id: string }; Returns: undefined }
      _suite_permet: {
        Args: { p_missive: number; p_user: string }
        Returns: boolean
      }
      _top_user_for_place: { Args: { p_place_id: string }; Returns: string }
      _total_connaissance: { Args: { p_theme: string }; Returns: number }
      _unlike_contribution_internal: {
        Args: { p_contribution_id: number; p_user_id: string }
        Returns: Json
      }
      _user_blob_influence: {
        Args: {
          p_blob_place_ids: string[]
          p_faction_id: string
          p_user_id: string
        }
        Returns: number
      }
      _user_coupe_score: {
        Args: { p_from?: string; p_to?: string; p_user_id: string }
        Returns: number
      }
      _user_date_local: { Args: { p_user_id: string }; Returns: string }
      _user_faction_coupe: {
        Args: {
          p_faction_id: string
          p_from?: string
          p_to?: string
          p_user_id: string
        }
        Returns: number
      }
      _user_glory_score: {
        Args: { p_from?: string; p_to?: string; p_user_id: string }
        Returns: number
      }
      _user_gold_coupe: {
        Args: { p_from?: string; p_to?: string; p_user_id: string }
        Returns: number
      }
      _user_level_state: { Args: { p_user_id: string }; Returns: Json }
      _user_place_score: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: number
      }
      _vecteur_du_scan: { Args: { p: Json }; Returns: number[] }
      _verifier_fiche: {
        Args: {
          p_couleur: string
          p_devise: string
          p_mission: string
          p_nom: string
        }
        Returns: undefined
      }
      _visit_place_gps_internal: {
        Args: {
          p_place_id: string
          p_user_id: string
          p_user_lat: number
          p_user_lng: number
        }
        Returns: Json
      }
      _vote_contribution_internal: {
        Args: { p_contribution_id: number; p_user_id: string; p_vote: number }
        Returns: Json
      }
      _xp_epoch: { Args: Record<PropertyKey, never>; Returns: string }
      _xp_for_level: { Args: { p_level: number }; Returns: number }
      accepter_conditions: { Args: { p_version: string }; Returns: undefined }
      accrocher_voeu: { Args: { p_texte: string }; Returns: string }
      accueil_ajoutes: { Args: { p_limite?: number }; Returns: Json }
      accueil_nouveaute: { Args: Record<PropertyKey, never>; Returns: Json }
      actifs_carte: { Args: Record<PropertyKey, never>; Returns: Json }
      activite_publique: { Args: { p_limite?: number }; Returns: Json }
      add_announcement_comment: {
        Args: {
          p_announcement_id: string
          p_content: string
          p_parent_id?: number
        }
        Returns: Json
      }
      add_place_comment: {
        Args: {
          p_content: string
          p_images?: Json
          p_parent_id?: number
          p_place_id: string
          p_user_id: string
        }
        Returns: Json
      }
      add_place_photos: {
        Args: { p_images: Json; p_place_id: string; p_user_id: string }
        Returns: Json
      }
      add_submission_image: {
        Args: {
          p_image_url: string
          p_size?: string
          p_sort_order: number
          p_storage_path: string
          p_submission_id: string
        }
        Returns: string
      }
      add_tag_to_submission: {
        Args: { p_submission_id: string; p_tag_id: string }
        Returns: undefined
      }
      admin_create_company: {
        Args: {
          p_color: string
          p_description: string
          p_image_url: string
          p_name: string
        }
        Returns: Json
      }
      admin_delete_voyage: {
        Args: { p_admin_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      aimer_lieu: { Args: { p_id: string }; Returns: Json }
      aimer_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      ajouter_fragment: {
        Args: { p_collection: string; p_nom: string }
        Returns: number
      }
      ajouter_lieu: {
        Args: {
          p_adresse: string
          p_annee?: number
          p_epoque?: string
          p_images: Json
          p_latitude: number
          p_longitude: number
          p_ma_latitude?: number
          p_ma_longitude?: number
          p_natures: string[]
          p_nom: string
          p_pin?: string
          p_recit: string
        }
        Returns: Json
      }
      ajouter_photos_lieu: {
        Args: { p_id: string; p_images: Json }
        Returns: Json
      }
      ajouter_vue: {
        Args: { p_fragment: number; p_modele: string; p_vecteur: Json }
        Returns: number
      }
      anecdote_au_hasard: { Args: { p_fragment: number }; Returns: Json }
      anniversaire_noter: {
        Args: { p_code: string; p_shopify: string; p_user: string }
        Returns: undefined
      }
      anniversaires_a_coder: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      answer_enigma: {
        Args: { p_answer: string; p_enigma_id: number; p_user_id: string }
        Returns: Json
      }
      answer_fragment_enigma: {
        Args: {
          p_answer: string
          p_enigma_id: number
          p_fragment_id: number
          p_user_id: string
        }
        Returns: Json
      }
      apercu_lieu: { Args: { p_id: string }; Returns: Json }
      archive_passed_voyages: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      archives_des_quetes: { Args: Record<PropertyKey, never>; Returns: Json }
      avis_du_vetement: { Args: { p_type_shopify: string }; Returns: Json }
      award_crowns_manual: {
        Args: { p_amount: number; p_reason: string; p_user_id: string }
        Returns: Json
      }
      basculer_coeur_mot: { Args: { p_id: number }; Returns: Json }
      basculer_coeur_mot_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      basculer_coeur_mot_quete: { Args: { p_id: number }; Returns: Json }
      basculer_coeur_mot_recit: { Args: { p_id: number }; Returns: Json }
      basculer_envie: { Args: { p_id: string }; Returns: boolean }
      basculer_partant: { Args: { p_id: string }; Returns: Json }
      bilan_de_quete: {
        Args: { p_id: string; p_issue: string }
        Returns: undefined
      }
      bilan_suppression_compte: { Args: { p_id: string }; Returns: Json }
      broadcast_announcement_push: { Args: { p_id: string }; Returns: Json }
      campement: {
        Args: { p_archive?: boolean; p_avant?: string }
        Returns: Json
      }
      canal_du_camp: { Args: Record<PropertyKey, never>; Returns: boolean }
      cancel_voyage: {
        Args: { p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      carnet_de_mise_a_jour: {
        Args: { p_id: number; p_limite?: number }
        Returns: Json
      }
      carnet_de_quete: {
        Args: { p_id: string; p_limite?: number }
        Returns: Json
      }
      carnet_du_lieu: {
        Args: { p_id: string; p_limite?: number }
        Returns: Json
      }
      carnet_du_recit: {
        Args: { p_id: string; p_limite?: number }
        Returns: Json
      }
      carte_lieux: { Args: Record<PropertyKey, never>; Returns: Json }
      carte_publique: { Args: Record<PropertyKey, never>; Returns: Json }
      changer_role:
        | {
            Args: { p_id: string; p_role: string; p_user: string }
            Returns: undefined
          }
        | { Args: { p_role: string; p_user: string }; Returns: undefined }
      cheat_refill: { Args: { p_user_id: string }; Returns: Json }
      cheat_refill_target: {
        Args: { p_caller_id: string; p_target_name: string }
        Returns: Json
      }
      check_enigma_answer: {
        Args: { p_answer: string; p_enigma_id: number }
        Returns: Json
      }
      check_title_condition: {
        Args: { p_condition: Json; p_rank_value: number; p_stat_value: number }
        Returns: boolean
      }
      chercher_explorateurs: {
        Args: { p_debut: string; p_limite?: number }
        Returns: Json
      }
      claim_daily_quest: { Args: { p_template_id: string }; Returns: Json }
      claim_defi: { Args: { p_defi_id: string }; Returns: Json }
      cleanup_old_chat_messages: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      clear_submission_image_shopify_product: {
        Args: { p_image_id: string }
        Returns: undefined
      }
      coeurs_de_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      coeurs_du_lieu: { Args: { p_id: string }; Returns: Json }
      compagnie: { Args: { p_id: string }; Returns: Json }
      compagnie_par_lien: { Args: { p_cle: string }; Returns: string }
      compagnies: { Args: Record<PropertyKey, never>; Returns: Json }
      compagnons_possibles: { Args: { p_id: string }; Returns: Json }
      contribute_to_place: {
        Args: {
          p_content?: string
          p_era_id?: string
          p_image_url?: string
          p_place_id: string
          p_type: string
          p_user_id: string
          p_year_exact?: number
        }
        Returns: Json
      }
      conversation: {
        Args: { p_avec: string; p_limite?: number }
        Returns: Json
      }
      correspondant: { Args: { p_avec: string }; Returns: Json }
      cout_decouverte: {
        Args: { p_id: string; p_lat?: number; p_lng?: number }
        Returns: Json
      }
      create_announcement: {
        Args: { p_title: string; p_type: string }
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_challenger_expedition: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      create_company: {
        Args: {
          p_color: string
          p_description: string
          p_image_url: string
          p_name: string
          p_user_id: string
        }
        Returns: Json
      }
      create_faction: {
        Args: {
          p_color: string
          p_description: string
          p_emblem_icon?: string
          p_emblem_mono?: string
          p_image_url: string
          p_invest?: number
          p_name: string
          p_tags?: string[]
          p_user_id: string
        }
        Returns: Json
      }
      create_gps_mark: {
        Args: {
          p_accuracy?: number
          p_images?: Json
          p_lat: number
          p_lng: number
          p_title?: string
          p_user_id: string
        }
        Returns: Json
      }
      create_photo_submission: {
        Args: {
          p_consent_account?: boolean
          p_consent_brand?: boolean
          p_departement?: string
          p_location_name?: string
          p_location_zip?: string
          p_message?: string
          p_model_height_cm?: number
          p_model_shoulder_width_cm?: number
          p_product_size?: string
          p_quest_ref?: string
          p_rating_experience?: number
          p_rating_products?: number
          p_submitter_email: string
          p_submitter_instagram: string
          p_submitter_name: string
          p_submitter_role?: string
          p_team_note?: string
          p_user_id: string
        }
        Returns: string
      }
      create_photo_tag: { Args: { p_name: string }; Returns: string }
      create_place: {
        Args: {
          p_address?: string
          p_carnet_title?: string
          p_era_id?: string
          p_images?: Json
          p_latitude: number
          p_longitude: number
          p_tag_id: string
          p_text?: string
          p_title: string
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
          p_year_exact?: number
        }
        Returns: Json
      }
      create_user_from_submission: {
        Args: {
          p_email: string
          p_first_name: string
          p_id: string
          p_instagram: string
          p_location_name?: string
          p_location_zip?: string
        }
        Returns: string
      }
      create_voyage: {
        Args: {
          p_description: string
          p_name: string
          p_rdv_at: string
          p_rdv_label: string
          p_rdv_lat: number
          p_rdv_lng: number
          p_slots_max: number
          p_slots_open: boolean
          p_user_id: string
          p_validation_mode: string
        }
        Returns: Json
      }
      cultures_du_hub: { Args: Record<PropertyKey, never>; Returns: Json }
      daitch_mokotoff: { Args: { "": string }; Returns: string[] }
      declarer_souvenir: {
        Args: { p_annee: number; p_id: string; p_mois: number }
        Returns: Json
      }
      decouvrir_lieu: {
        Args: { p_id: string; p_lat?: number; p_lng?: number }
        Returns: Json
      }
      decrocher_voeu: { Args: { p_id: string }; Returns: undefined }
      delete_carnet: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      delete_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      delete_gps_mark: {
        Args: { p_draft_id: string; p_user_id: string }
        Returns: Json
      }
      delete_photo_submission: {
        Args: { p_submission_id: string }
        Returns: undefined
      }
      delete_photo_tag: { Args: { p_tag_id: string }; Returns: undefined }
      delete_place: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      delete_submission_image: {
        Args: { p_image_id: string }
        Returns: undefined
      }
      delete_voyage_media: {
        Args: { p_media_id: string; p_user_id: string }
        Returns: Json
      }
      deposer_contenu: {
        Args: {
          p_consent_account: boolean
          p_consent_brand: boolean
          p_departement?: string
          p_email: string
          p_garment_type?: string
          p_images: Json
          p_message?: string
          p_model_height_cm?: number
          p_nom: string
          p_quest_ref?: string
          p_rating_experience?: number
          p_rating_products?: number
          p_team_note?: string
        }
        Returns: Json
      }
      discover_place: {
        Args: {
          p_free?: boolean
          p_glory_mult?: number
          p_method?: string
          p_place_id: string
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
        }
        Returns: Json
      }
      dismiss_veteran_welcome: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      distance_multiplier: { Args: { distance_km: number }; Returns: number }
      dmetaphone: { Args: { "": string }; Returns: string }
      dmetaphone_alt: { Args: { "": string }; Returns: string }
      donner_accord_nouvelles: {
        Args: { p_accord: boolean }
        Returns: undefined
      }
      donner_anniversaire: {
        Args: { p_jour: number; p_mois: number }
        Returns: undefined
      }
      echo_enregistrer_message: {
        Args: {
          p_actif: boolean
          p_cle: string
          p_objet: string
          p_texte: string
        }
        Returns: undefined
      }
      echo_enregistrer_signature: {
        Args: {
          p_actif: boolean
          p_instagram: string
          p_logo: string
          p_nom: string
          p_role: string
          p_site: string
        }
        Returns: undefined
      }
      echo_liste_membres: {
        Args: { p_liste: string }
        Returns: {
          personne: string
        }[]
      }
      echo_listes: { Args: Record<PropertyKey, never>; Returns: string[] }
      echo_marquer_reponse: {
        Args: { p_id: string; p_lu: boolean }
        Returns: undefined
      }
      echo_message: { Args: { p_cle: string }; Returns: Json }
      echo_reponses: { Args: Record<PropertyKey, never>; Returns: Json }
      echo_signature: { Args: Record<PropertyKey, never>; Returns: Json }
      echo_url_envoi: { Args: Record<PropertyKey, never>; Returns: string }
      echo_valeurs: {
        Args: { p_personnes: string[] }
        Returns: {
          personne: string
          valeurs: Json
        }[]
      }
      ecrire_au_carnet: {
        Args: {
          p_id: string
          p_images?: Json
          p_parent?: number
          p_texte: string
        }
        Returns: Json
      }
      ecrire_au_registre: {
        Args: {
          p_canal: string
          p_mentions?: string[]
          p_photo?: string
          p_repond_a?: number
          p_texte: string
        }
        Returns: Json
      }
      ecrire_sous_mise_a_jour: {
        Args: {
          p_id: number
          p_images?: Json
          p_parent?: number
          p_texte: string
        }
        Returns: Json
      }
      ecrire_sous_quete: {
        Args: {
          p_id: string
          p_images?: Json
          p_parent?: number
          p_texte: string
        }
        Returns: Json
      }
      ecrire_sous_recit: {
        Args: {
          p_id: string
          p_images?: Json
          p_parent?: number
          p_texte: string
        }
        Returns: Json
      }
      edit_place_description: {
        Args: { p_content: string; p_place_id: string; p_user_id: string }
        Returns: Json
      }
      effacer_mot: { Args: { p_id: number }; Returns: Json }
      effacer_mot_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      effacer_mot_quete: { Args: { p_id: number }; Returns: Json }
      effacer_mot_recit: { Args: { p_id: number }; Returns: Json }
      eject_voyage_participant: {
        Args: {
          p_chief_user_id: string
          p_target_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      empreintes_du_scan: { Args: { p_modele: string }; Returns: Json }
      enigmes_en_attente: { Args: Record<PropertyKey, never>; Returns: Json }
      enregistrer_culture: {
        Args: {
          p_active: boolean
          p_cercles: Json
          p_complement: string
          p_couleur: string
          p_icone: string
          p_id: string
          p_label: string
          p_ordre: number
          p_presentation?: string
          p_zone?: string
        }
        Returns: undefined
      }
      enregistrer_fragment: {
        Args: {
          p_id: number
          p_origine_lat: number
          p_origine_lng: number
          p_origine_nom: string
          p_theme: string
          p_visible: boolean
        }
        Returns: undefined
      }
      epoques: { Args: Record<PropertyKey, never>; Returns: Json }
      explorateurs_du_lieu: { Args: { p_id: string }; Returns: Json }
      fiche_lieu: { Args: { p_id: string }; Returns: Json }
      fil_du_hub: {
        Args: { p_avant: string; p_limite?: number; p_types: string[] }
        Returns: Json
      }
      filtres_de_carte: { Args: Record<PropertyKey, never>; Returns: Json }
      find_nearby_places: {
        Args: { p_lat: number; p_lng: number; p_radius_m?: number }
        Returns: {
          distance_m: number
          has_veilleur: boolean
          place_id: string
          title: string
        }[]
      }
      fixer_rendez_vous: {
        Args: {
          p_heure?: string
          p_id: string
          p_lieu?: string
          p_mot?: string
        }
        Returns: undefined
      }
      flag_voyage: {
        Args: {
          p_comment?: string
          p_reason: string
          p_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      fonder_compagnie: {
        Args: {
          p_avatar?: string
          p_couleur: string
          p_devise: string
          p_mission: string
          p_nom: string
          p_privee?: boolean
        }
        Returns: Json
      }
      fragments_sur_la_carte: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_active_community_quest: { Args: { p_user_id: string }; Returns: Json }
      get_all_fragments: { Args: { p_user_id: string }; Returns: Json }
      get_all_player_titles: { Args: { p_user_id: string }; Returns: Json }
      get_announcement_by_slug: {
        Args: { p_slug: string }
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_announcement_comment_likers: {
        Args: { p_comment_id: number }
        Returns: Json
      }
      get_announcement_likers: {
        Args: { p_announcement_id: string }
        Returns: Json
      }
      get_announcement_social: {
        Args: { p_announcement_id: string; p_user_id?: string }
        Returns: Json
      }
      get_community_photos_by_product: {
        Args: { p_handle: string }
        Returns: {
          created_at: string
          image_sort_order: number
          image_url: string
          location_name: string
          location_zip: string
          message: string
          rating_experience: number
          rating_products: number
          submission_id: string
          submitter_instagram: string
          submitter_name: string
        }[]
      }
      get_company: { Args: { p_company_id: string }; Returns: Json }
      get_company_messages: {
        Args: { p_company_id: string; p_limit?: number }
        Returns: Json
      }
      get_contribution_likers: {
        Args: { p_contribution_id: number }
        Returns: Json
      }
      get_coupe_state: {
        Args: { p_season_id?: number; p_user_id: string }
        Returns: Json
      }
      get_court_invested_per_place: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_daily_enigma: { Args: { p_user_id: string }; Returns: Json }
      get_defi_participants: {
        Args: { p_defi_id: string; p_limit?: number }
        Returns: Json
      }
      get_defis_board: { Args: { p_user_id: string }; Returns: Json }
      get_demo_enigmas: { Args: { p_count?: number }; Returns: Json }
      get_faction_detail: { Args: { p_faction_id: string }; Returns: Json }
      get_faction_members: { Args: { p_faction_id: string }; Returns: Json }
      get_faction_tag_reduction: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: number
      }
      get_factions_for_choice: {
        Args: Record<PropertyKey, never>
        Returns: {
          bonus_energy: number
          bonus_regen_energy: number
          color: string
          description: string
          id: string
          image_url: string
          member_count: number
          pattern: string
          title: string
        }[]
      }
      get_fragment_audio_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          completions: number
          derniere_ecoute: string
          ecoutes: number
          ecoutes_motif: number
          ecoutes_produit: number
          illustration_handle: string
          mesurables: number
          progression: number
          taux: number
        }[]
      }
      get_fragment_enigma: {
        Args: { p_fragment_id: number; p_user_id: string }
        Returns: Json
      }
      get_fragment_unlocks_by_tag: {
        Args: { p_tag: string }
        Returns: {
          titre: string
        }[]
      }
      get_glory_rules: { Args: Record<PropertyKey, never>; Returns: Json }
      get_landing_activity: {
        Args: { limit_count?: number }
        Returns: {
          discovered_at: string
          place_title: string
        }[]
      }
      get_landing_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_places: number
          total_users: number
        }[]
      }
      get_leaderboard: {
        Args: { p_limit?: number; p_type: string }
        Returns: Json
      }
      get_map_places: {
        Args: {
          p_latitude?: number
          p_latitude_delta?: number
          p_limit?: number
          p_longitude?: number
          p_longitude_delta?: number
          p_type?: string
          p_user_id?: string
        }
        Returns: Json
      }
      get_map_veilles: { Args: Record<PropertyKey, never>; Returns: Json }
      get_member_grade_label: { Args: { p_user_id: string }; Returns: string }
      get_mes_titres: { Args: Record<PropertyKey, never>; Returns: Json }
      get_mission_participants: {
        Args: { p_limit?: number; p_slug: string }
        Returns: Json
      }
      get_mission_state: { Args: { p_slug: string }; Returns: Json }
      get_mission_submissions: { Args: { p_slug: string }; Returns: Json }
      get_muted_user_ids: {
        Args: Record<PropertyKey, never>
        Returns: {
          user_id: string
        }[]
      }
      get_my_companies: { Args: { p_user_id: string }; Returns: Json }
      get_my_crowns_state: { Args: { p_user_id: string }; Returns: Json }
      get_my_factions: { Args: { p_user_id: string }; Returns: Json }
      get_my_fragment_status: { Args: { p_user_id: string }; Returns: Json }
      get_my_glory: { Args: { p_user_id: string }; Returns: Json }
      get_my_informations: { Args: { p_user_id: string }; Returns: Json }
      get_my_mission_submission_status: {
        Args: { p_slug: string }
        Returns: string
      }
      get_my_preferences: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_recent_activity: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: Json
      }
      get_my_user_row: { Args: Record<PropertyKey, never>; Returns: Json }
      get_nearby_places: {
        Args: { p_lat: number; p_limit?: number; p_lng: number }
        Returns: {
          author_id: string
          author_name: string
          created_at: string
          distance_km: number
          id: string
          image_url: string
          latitude: number
          longitude: number
          slug: string
          tag_color: string
          tag_icon: string
          title: string
        }[]
      }
      get_nearby_planters: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      get_passeport: { Args: { p_user_id: string }; Returns: Json }
      get_photo_submissions: {
        Args: { p_status?: string }
        Returns: {
          consent_account_creation: boolean
          consent_brand_usage: boolean
          created_at: string | null
          departement: string | null
          garment_type: string | null
          id: string
          location_name: string | null
          location_zip: string | null
          message: string | null
          model_height_cm: number | null
          model_shoulder_width_cm: number | null
          moderated_at: string | null
          moderated_by: string | null
          product_size: string | null
          product_worn: string | null
          quest_ref: string | null
          rating_experience: number | null
          rating_products: number | null
          reward_crowns: number | null
          rewarded_at: string | null
          status: string | null
          submitter_email: string
          submitter_instagram: string | null
          submitter_name: string
          submitter_role: string | null
          team_note: string | null
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "hub_photo_submissions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_photo_tags: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string | null
          id: string
          name: string
        }[]
        SetofOptions: {
          from: "*"
          to: "hub_photo_tags"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_place_by_id: {
        Args: { p_id: string; p_user_id?: string }
        Returns: Json
      }
      get_place_court_state: {
        Args: { p_place_id: string; p_user_id?: string }
        Returns: Json
      }
      get_place_description_history: {
        Args: { p_place_id: string }
        Returns: Json
      }
      get_place_detail_v05: {
        Args: { p_place_id: string; p_user_id?: string }
        Returns: Json
      }
      get_place_guardian: { Args: { p_place_id: string }; Returns: string }
      get_place_veille: { Args: { p_place_id: string }; Returns: Json }
      get_player_profile: { Args: { p_user_id: string }; Returns: Json }
      get_profil_explorateur: { Args: { p_user_id: string }; Returns: Json }
      get_random_ad: { Args: Record<PropertyKey, never>; Returns: Json }
      get_random_home_banner: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_recent_activity: { Args: { p_limit?: number }; Returns: Json }
      get_recent_fragments: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          collection: string
          icon: string
          icon_url: string
          id: number
          image_url: string
          link_url: string
          name: string
          owned: boolean
        }[]
      }
      get_recent_places: {
        Args: { p_limit?: number }
        Returns: {
          author_id: string
          author_name: string
          created_at: string
          id: string
          image_url: string
          latitude: number
          longitude: number
          slug: string
          tag_color: string
          tag_icon: string
          title: string
        }[]
      }
      get_studio_config: { Args: Record<PropertyKey, never>; Returns: Json }
      get_submission_images_batch: {
        Args: { p_submission_ids: string[] }
        Returns: {
          created_at: string | null
          id: string
          image_url: string
          product_worn: string | null
          shopify_media_id: string | null
          shopify_product_handle: string | null
          shopify_product_id: string | null
          shopify_product_title: string | null
          show_in_community: boolean
          show_in_review: boolean
          show_on_wall: boolean
          size: string | null
          sort_order: number | null
          status: string
          storage_path: string
          submission_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "hub_submission_images"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_submission_tags_batch: {
        Args: { p_submission_ids: string[] }
        Returns: {
          submission_id: string
          tag_id: string
          tag_name: string
        }[]
      }
      get_territory_votes: {
        Args: {
          p_anchor_place_id: string
          p_blob_place_ids: string[]
          p_user_id: string
        }
        Returns: Json
      }
      get_today_quests_state: { Args: { p_user_id: string }; Returns: Json }
      get_ugc_reward_config: { Args: Record<PropertyKey, never>; Returns: Json }
      get_underdog_faction_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_user_avatar: { Args: { p_user_id: string }; Returns: string }
      get_user_discoveries: { Args: { p_user_id: string }; Returns: Json }
      get_user_energy: { Args: { p_user_id: string }; Returns: Json }
      get_user_fragments: { Args: { p_user_id: string }; Returns: Json }
      get_user_quests_today: {
        Args: Record<PropertyKey, never>
        Returns: {
          completed: boolean
          count: number
          display_order: number
          icon: string
          reward_couronnes: number
          reward_xp: number
          template_id: string
          threshold: number
          wording: string
        }[]
      }
      get_user_titles: { Args: { p_user_id: string }; Returns: Json }
      get_voyage: {
        Args: { p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      get_winning_territory_names: {
        Args: Record<PropertyKey, never>
        Returns: {
          anchor_place_id: string
          winning_name: string
        }[]
      }
      grands_explorateurs: {
        Args: { p_periode?: string; p_type?: string }
        Returns: Json
      }
      harvest_crown: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      has_v2_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      haversine_km: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      herald_grade_promotions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      histoire_du_lieu: { Args: { p_id: string }; Returns: Json }
      hub_achats: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_activer_enigme: {
        Args: { p_active: boolean; p_id: number }
        Returns: undefined
      }
      hub_activer_suite: {
        Args: { p_active: boolean; p_cle: string }
        Returns: undefined
      }
      hub_ajouter_etape: {
        Args: { p: Json; p_cle: string; p_jour: number }
        Returns: number
      }
      hub_ambassadeur: {
        Args: { p_role: string; p_user: string }
        Returns: undefined
      }
      hub_ambassadeurs: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_anecdotes: { Args: { p_fragment: number }; Returns: Json }
      hub_associer_achat: {
        Args: { p_achat: number; p_fragment: number }
        Returns: undefined
      }
      hub_associer_fragment: {
        Args: { p_fragment: number; p_user: string }
        Returns: undefined
      }
      hub_classer_achat: { Args: { p_achat: number }; Returns: undefined }
      hub_collections: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_compagnie: { Args: { p_id: string }; Returns: Json }
      hub_compagnies: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_compte: { Args: { p_id: string }; Returns: Json }
      hub_comptes: {
        Args: {
          p_decalage?: number
          p_departement?: string
          p_filtre?: string
          p_limite?: number
          p_provenance?: string
          p_recherche?: string
          p_tri?: string
        }
        Returns: Json
      }
      hub_comptes_clients: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_contributions: {
        Args: {
          p_decalage?: number
          p_limite?: number
          p_recherche?: string
          p_statut?: string
        }
        Returns: Json
      }
      hub_ecrire_anecdote: {
        Args: {
          p_fragment: number
          p_id: number
          p_rarete: string
          p_texte: string
          p_visible: boolean
        }
        Returns: number
      }
      hub_ecrire_collection: {
        Args: {
          p_couleur: string
          p_heritage: string
          p_icone_url: string
          p_titre: string
        }
        Returns: undefined
      }
      hub_ecrire_titre_fragment: {
        Args: { p_fragment: number; p_nom: string }
        Returns: undefined
      }
      hub_enigme: { Args: { p_id: number }; Returns: Json }
      hub_enigmes: {
        Args: {
          p_actives?: string
          p_culture?: string
          p_decalage?: number
          p_difficulte?: string
          p_limite?: number
          p_recherche?: string
        }
        Returns: Json
      }
      hub_enregistrer_enigme: {
        Args: {
          p_active: boolean
          p_choix: Json
          p_culture?: string
          p_difficulte: string
          p_explication: string
          p_format: string
          p_id?: number
          p_question: string
          p_recit: string
          p_reponse: string
          p_variantes: string[]
        }
        Returns: number
      }
      hub_enregistrer_fragment: {
        Args: {
          p_id: number
          p_origine_lat?: number
          p_origine_lng?: number
          p_origine_nom: string
          p_theme: string
          p_visible: boolean
        }
        Returns: undefined
      }
      hub_enregistrer_missive: { Args: { p: Json }; Returns: number }
      hub_envois: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_est_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      hub_lieux: {
        Args: {
          p_decalage?: number
          p_filtre?: string
          p_limite?: number
          p_nature?: string
          p_recherche?: string
        }
        Returns: Json
      }
      hub_listes: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_modifier_compagnie: {
        Args: {
          p_couleur: string
          p_devise: string
          p_id: string
          p_mission: string
          p_nom: string
        }
        Returns: undefined
      }
      hub_ouverture: { Args: { p_periode: string }; Returns: Json }
      hub_photos: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_poser_anniversaire: {
        Args: { p_jour: number; p_mois: number; p_user: string }
        Returns: undefined
      }
      hub_programmer_missive: {
        Args: { p_id: number; p_quand: string }
        Returns: undefined
      }
      hub_qui_sont_ils: { Args: { p_segment?: string }; Returns: Json }
      hub_regler_etape: {
        Args: { p_id: number; p_jour: number }
        Returns: undefined
      }
      hub_retirer_ambassadeur: { Args: { p_user: string }; Returns: undefined }
      hub_retirer_etape: { Args: { p_id: number }; Returns: undefined }
      hub_retirer_fragment: {
        Args: { p_fragment: number; p_user: string }
        Returns: undefined
      }
      hub_ses_missives: { Args: { p_user: string }; Returns: Json }
      hub_suites: { Args: Record<PropertyKey, never>; Returns: Json }
      hub_supprimer_missive: { Args: { p_id: number }; Returns: undefined }
      hub_titre_fragment: { Args: { p_fragment: number }; Returns: string }
      increment_community_quest: {
        Args: {
          p_amount?: number
          p_place_type: string
          p_tracker_kind: string
          p_user_id: string
        }
        Returns: undefined
      }
      increment_quest_progress: {
        Args: { p_amount?: number; p_tracker_kind: string; p_user_id: string }
        Returns: {
          completed_template_id: string
          reward_xp: number
        }[]
      }
      invest_crowns: {
        Args: {
          p_amount: number
          p_beneficiary_user_id?: string
          p_place_id: string
          p_target_expedition_id: string
          p_user_id: string
        }
        Returns: Json
      }
      is_allowed_emoji: { Args: { p_emoji: string }; Returns: boolean }
      join_challenger_expedition: {
        Args: { p_expedition_id: string; p_user_id: string }
        Returns: Json
      }
      join_company: {
        Args: { p_company_id: string; p_user_id: string }
        Returns: Json
      }
      join_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      join_mission: { Args: { p_mission_slug: string }; Returns: Json }
      le_camp: { Args: Record<PropertyKey, never>; Returns: Json }
      leave_company: {
        Args: { p_company_id: string; p_user_id: string }
        Returns: Json
      }
      leave_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      lieu_a_modifier: { Args: { p_id: string }; Returns: Json }
      lieu_vu: { Args: { p_id: string }; Returns: undefined }
      lieux_au_hasard: { Args: { p_nombre?: number }; Returns: Json }
      lieux_pres_du_pin: { Args: { p_pin: string }; Returns: Json }
      lieux_voisins: {
        Args: { p_latitude: number; p_longitude: number }
        Returns: Json
      }
      lire_murmures: { Args: { p_avec: string }; Returns: number }
      list_announcements_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      list_companies: { Args: { p_search?: string }; Returns: Json }
      list_factions: { Args: { p_search?: string }; Returns: Json }
      list_my_voyages: { Args: { p_user_id: string }; Returns: Json }
      list_places_in_siege: {
        Args: Record<PropertyKey, never>
        Returns: {
          challenger_count: number
          defender_effective_score: number
          is_at_risk: boolean
          max_challenger_score: number
          place_id: string
        }[]
      }
      list_published_announcements: {
        Args: { p_limit?: number }
        Returns: {
          cover_image: string
          id: string
          published_at: string
          slug: string
          title: string
          type: string
        }[]
      }
      list_voyages_archives: {
        Args: { p_limit?: number; p_offset?: number }
        Returns: Json
      }
      list_voyages_for_map: { Args: Record<PropertyKey, never>; Returns: Json }
      list_voyages_upcoming: { Args: Record<PropertyKey, never>; Returns: Json }
      log_fragment_audio_play: {
        Args: {
          p_completed: boolean
          p_duration_seconds?: number
          p_illustration_handle: string
          p_listened_seconds: number
          p_session_id: string
          p_source: string
        }
        Returns: undefined
      }
      mark_mission_messages_read: {
        Args: { p_mission_slug: string }
        Returns: Json
      }
      mark_notifications_read: { Args: { p_user_id: string }; Returns: Json }
      mark_tutorial_complete: { Args: { p_user_id: string }; Returns: Json }
      mark_voyage_messages_read: {
        Args: { p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      marquer_notifications_lues: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      marquer_registre_lu:
        | { Args: Record<PropertyKey, never>; Returns: undefined }
        | { Args: { p_canal: string }; Returns: undefined }
      mes_canaux: { Args: Record<PropertyKey, never>; Returns: Json }
      mes_conditions: { Args: Record<PropertyKey, never>; Returns: string }
      mes_donnees: { Args: Record<PropertyKey, never>; Returns: Json }
      mes_enigmes: { Args: Record<PropertyKey, never>; Returns: Json }
      mes_enigmes_culture: { Args: { p_theme: string }; Returns: Json }
      mes_murmures: { Args: Record<PropertyKey, never>; Returns: Json }
      mes_noms_d_expedition: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      mes_notifications: { Args: Record<PropertyKey, never>; Returns: Json }
      mes_pins: { Args: Record<PropertyKey, never>; Returns: Json }
      migrate_user_to_auth_id: {
        Args: { p_new_id: string; p_old_id: string }
        Returns: Json
      }
      mises_a_jour_publiees: { Args: Record<PropertyKey, never>; Returns: Json }
      missives_noter: { Args: { p_resultats: Json }; Returns: undefined }
      missives_prendre_lot: {
        Args: { p_taille: number }
        Returns: {
          email: string
          missive_id: number
          prenom: string
          user_id: string
        }[]
      }
      missives_preparer: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      missives_terminer: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mod_get_place: { Args: { p_place_id: string }; Returns: Json }
      mod_list_places: {
        Args: {
          p_filter?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_tag_id?: string
        }
        Returns: Json
      }
      mod_retirer_photo: {
        Args: { p_place_id: string; p_url: string }
        Returns: Json
      }
      mod_set_masked: {
        Args: { p_masked: boolean; p_place_id: string }
        Returns: Json
      }
      mod_set_place_tags: {
        Args: { p_place_id: string; p_tag_ids: string[] }
        Returns: Json
      }
      mod_set_verified: {
        Args: { p_place_id: string; p_verified: boolean }
        Returns: Json
      }
      mod_signalements: { Args: Record<PropertyKey, never>; Returns: Json }
      mod_traiter_signalement: { Args: { p_id: number }; Returns: Json }
      mod_update_place: {
        Args: {
          p_place_id: string
          p_sensible: boolean
          p_text: string
          p_title: string
        }
        Returns: Json
      }
      moderate_submission: {
        Args: { p_crowns?: number; p_status: string; p_submission_id: string }
        Returns: undefined
      }
      modifier_compagnie: {
        Args: {
          p_avatar?: string
          p_chef_f?: string
          p_chef_m?: string
          p_couleur: string
          p_devise: string
          p_id: string
          p_mission: string
          p_nom: string
          p_officier_f?: string
          p_officier_m?: string
          p_privee?: boolean
        }
        Returns: undefined
      }
      modifier_lieu: {
        Args: {
          p_acces?: string
          p_annee?: number
          p_bivouac_tolere?: boolean
          p_bon_a_savoir?: string
          p_epoque?: string
          p_id: string
          p_natures: string[]
          p_nom: string
          p_note?: string
          p_quand?: string
          p_recit: string
        }
        Returns: Json
      }
      modifier_message: {
        Args: { p_message: number; p_texte: string }
        Returns: undefined
      }
      modifier_mise_a_jour: {
        Args: {
          p_id: number
          p_image?: string
          p_texte: string
          p_titre: string
          p_version?: string
        }
        Returns: Json
      }
      modifier_murmure: {
        Args: { p_murmure: number; p_texte: string }
        Returns: undefined
      }
      mon_accord_nouvelles: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      mon_codex: { Args: Record<PropertyKey, never>; Returns: Json }
      mon_energie: { Args: Record<PropertyKey, never>; Returns: Json }
      mon_entree: { Args: Record<PropertyKey, never>; Returns: Json }
      mon_fragment: { Args: { p_id: number }; Returns: Json }
      murmurer: { Args: { p_a: string; p_texte: string }; Returns: Json }
      mute_user: { Args: { p_target_user_id: string }; Returns: Json }
      natures_de_lieu: { Args: Record<PropertyKey, never>; Returns: Json }
      natures_publiques: { Args: Record<PropertyKey, never>; Returns: Json }
      nommer_explorateur: { Args: { p_nom: string }; Returns: string }
      noter_scan: { Args: { p_fragment: number }; Returns: undefined }
      notifications_du_hub: {
        Args: { p_fil?: string[]; p_types: string[] }
        Returns: Json
      }
      notifications_non_lues: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      notify: {
        Args: { p_data: Json; p_recipient: string; p_type: string }
        Returns: undefined
      }
      notify_exploration: {
        Args: {
          p_place_id: string
          p_recipient: string
          p_visitor_name: string
        }
        Returns: undefined
      }
      ouvrir_enigme: { Args: { p_eveil: number }; Returns: Json }
      pantheon: { Args: Record<PropertyKey, never>; Returns: Json }
      partager_recit: {
        Args: {
          p_bonne?: number
          p_choix?: string[]
          p_emotion?: string
          p_enigme?: string
          p_evocation?: string
          p_lieu?: string
          p_officiel?: boolean
          p_photos?: string[]
          p_question?: string
          p_reponses?: string[]
          p_texte?: string
          p_titre: string
          p_video?: string
          p_voix?: string
          p_zone?: boolean
        }
        Returns: string
      }
      passages_au_registre: { Args: Record<PropertyKey, never>; Returns: Json }
      passer_au_feu: { Args: Record<PropertyKey, never>; Returns: undefined }
      percer_enigme: {
        Args: { p_eveil: number; p_reponse: string }
        Returns: Json
      }
      peut_apprendre_vue: { Args: Record<PropertyKey, never>; Returns: boolean }
      plant_flag: {
        Args: {
          p_expedition_name?: string
          p_partners_user_ids?: string[]
          p_place_id: string
          p_user_id: string
          p_user_lat: number
          p_user_lng: number
        }
        Returns: Json
      }
      poser_mot: {
        Args: { p_texte?: string; p_voix?: string }
        Returns: undefined
      }
      poser_pin: {
        Args: {
          p_id: string
          p_latitude: number
          p_lieu_dit: string
          p_longitude: number
          p_pose_le: string
          p_precision: number
        }
        Returns: undefined
      }
      poser_quete: {
        Args: {
          p_debut?: string
          p_description?: string
          p_fin?: string
          p_id?: string
          p_photo?: string
          p_quand?: string
          p_titre: string
        }
        Returns: string
      }
      pres_de_moi: {
        Args: { p_latitude: number; p_longitude: number }
        Returns: Json
      }
      preview_action_cost: {
        Args: {
          p_action: string
          p_place_id: string
          p_user_id: string
          p_user_lat?: number
          p_user_lng?: number
        }
        Returns: Json
      }
      propose_territory_name: {
        Args: {
          p_anchor_place_id: string
          p_blob_place_ids?: string[]
          p_name: string
          p_user_id: string
        }
        Returns: Json
      }
      publier_mise_a_jour: {
        Args: {
          p_image?: string
          p_texte: string
          p_titre: string
          p_version?: string
        }
        Returns: Json
      }
      publish_announcement: {
        Args: { p_id: string }
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      publish_gps_mark: {
        Args: {
          p_address?: string
          p_draft_id: string
          p_era_id?: string
          p_images?: Json
          p_latitude: number
          p_longitude: number
          p_merge_into_place_id?: string
          p_secondary_tag_ids?: string[]
          p_tag_id: string
          p_text?: string
          p_title: string
          p_user_id: string
          p_year_exact?: number
        }
        Returns: Json
      }
      questionnaire_repondre: {
        Args: { p: Json; p_user: string }
        Returns: undefined
      }
      quitter_compagnie: { Args: { p_id: string }; Returns: undefined }
      randomize_position_on_land: {
        Args: { p_lat: number; p_lng: number }
        Returns: Json
      }
      rate_place: {
        Args: { p_place_id: string; p_rating: number; p_user_id: string }
        Returns: Json
      }
      reactions_a_l_annonce: { Args: { p_annonce: string }; Returns: Json }
      reagir_a_l_annonce: {
        Args: { p_annonce: string; p_emotion?: string }
        Returns: undefined
      }
      reagir_au_fait: {
        Args: { p_emotion?: string; p_fait: string }
        Returns: undefined
      }
      reagir_au_message: {
        Args: { p_emotion?: string; p_message: number }
        Returns: undefined
      }
      reagir_au_mot: {
        Args: { p_auteur: string; p_emotion?: string; p_note?: string }
        Returns: undefined
      }
      reagir_au_recit: {
        Args: { p_emotion?: string; p_recit: string }
        Returns: undefined
      }
      recalc_place_content_points: {
        Args: { p_place_id: string }
        Returns: undefined
      }
      recherche_publique: {
        Args: { p_limite?: number; p_nature?: string; p_texte?: string }
        Returns: Json
      }
      recit_du_fragment: { Args: { p_id: number }; Returns: Json }
      recits_sur_la_carte: { Args: Record<PropertyKey, never>; Returns: Json }
      register_push_subscription: {
        Args: {
          p_auth: string
          p_endpoint: string
          p_p256dh: string
          p_user_agent?: string
        }
        Returns: Json
      }
      register_voyage_media: {
        Args: {
          p_duration_seconds: number
          p_kind: string
          p_size_bytes: number
          p_storage_path: string
          p_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      registre: {
        Args: { p_canaux?: string[]; p_limite?: number }
        Returns: Json
      }
      registre_non_lus: { Args: Record<PropertyKey, never>; Returns: Json }
      rejoindre_compagnie: {
        Args: { p_id: string; p_mot?: string }
        Returns: Json
      }
      remove_company_member: {
        Args: {
          p_company_id: string
          p_target_user_id: string
          p_user_id: string
        }
        Returns: Json
      }
      remove_faction_member: {
        Args: {
          p_faction_id: string
          p_target_user_id: string
          p_user_id: string
        }
        Returns: Json
      }
      remove_tag_from_submission: {
        Args: { p_submission_id: string; p_tag_id: string }
        Returns: undefined
      }
      remplacer_empreintes_illustration: {
        Args: { p_fragment: number; p_modele: string; p_vecteurs: Json }
        Returns: number
      }
      rename_expedition: {
        Args: { p_expedition_id: string; p_name: string; p_user_id: string }
        Returns: Json
      }
      rename_faction: {
        Args: { p_new_id: string; p_old_id: string }
        Returns: Json
      }
      rename_place: {
        Args: { p_place_id: string; p_title: string; p_user_id: string }
        Returns: Json
      }
      repondre_au_mot: {
        Args: { p_auteur: string; p_texte: string }
        Returns: undefined
      }
      repondre_au_registre: {
        Args: { p_auteur: string; p_texte: string }
        Returns: Json
      }
      repondre_demande: {
        Args: { p_id: string; p_oui: boolean; p_user: string }
        Returns: undefined
      }
      repondre_enigme_du_recit: {
        Args: { p_recit: string; p_reponse: string }
        Returns: Json
      }
      request_join_voyage: {
        Args: { p_message?: string; p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      respond_voyage_join_request: {
        Args: {
          p_chief_user_id: string
          p_decision: string
          p_target_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      restore_place_description_revision: {
        Args: { p_place_id: string; p_revision_id: number; p_user_id: string }
        Returns: Json
      }
      retirer_empreinte: { Args: { p_id: number }; Returns: undefined }
      retirer_membre: {
        Args: { p_id: string; p_user: string }
        Returns: undefined
      }
      retirer_message: { Args: { p_message: number }; Returns: undefined }
      retirer_mot: { Args: { p_auteur?: string }; Returns: undefined }
      retirer_murmure: { Args: { p_murmure: number }; Returns: undefined }
      retirer_photo: { Args: { p_message: number }; Returns: undefined }
      retirer_quete: { Args: { p_id: string }; Returns: undefined }
      retirer_recit: { Args: { p_recit: string }; Returns: undefined }
      revendiquer_lieu: {
        Args: {
          p_compagnons: string[]
          p_id: string
          p_nom: string
          p_pour_compagnie?: string
        }
        Returns: Json
      }
      revenir_a_version: { Args: { p_version: number }; Returns: Json }
      revisit_place_gps: {
        Args: {
          p_place_id: string
          p_user_id: string
          p_user_lat: number
          p_user_lng: number
        }
        Returns: Json
      }
      saluer: { Args: { p_evenement: string }; Returns: Json }
      scan_du_hub: { Args: { p_modele: string }; Returns: Json }
      send_company_message: {
        Args: { p_company_id: string; p_content: string; p_user_id: string }
        Returns: Json
      }
      send_mission_message: {
        Args: { p_content: string; p_mission_slug: string }
        Returns: Json
      }
      send_voyage_message: {
        Args: { p_content: string; p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      set_active_banner: {
        Args: { p_company_id: string; p_user_id: string }
        Returns: Json
      }
      set_active_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      set_announcement_channel: {
        Args: {
          p_channel: string
          p_id: string
          p_shopify_article_id?: string
          p_state: string
        }
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_brouiller_pistes: { Args: { p_enabled: boolean }; Returns: Json }
      set_calendrier: { Args: { p_calendrier: string }; Returns: Json }
      set_displayed_titles_v3: {
        Args: { p_title_ids: number[]; p_user_id: string }
        Returns: Json
      }
      set_faction_grade_labels: {
        Args: { p_faction_id: string; p_labels: Json }
        Returns: Json
      }
      set_faction_grades: {
        Args: { p_faction_id: string; p_govern_grades: number; p_grades: Json }
        Returns: Json
      }
      set_my_displayed_titles: {
        Args: { p_title_ids: number[] }
        Returns: undefined
      }
      set_my_preference: {
        Args: { p_cle: string; p_valeur: boolean }
        Returns: undefined
      }
      set_my_signe: { Args: { p_fragment_id: number }; Returns: undefined }
      set_place_tags: {
        Args: { p_place_id: string; p_tag_ids: string[] }
        Returns: Json
      }
      set_primary_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      set_submission_image_community: {
        Args: { p_image_id: string; p_show: boolean }
        Returns: undefined
      }
      set_submission_image_media: {
        Args: { p_image_id: string; p_media_id: string }
        Returns: undefined
      }
      set_submission_image_product: {
        Args: { p_image_id: string; p_product: string }
        Returns: undefined
      }
      set_submission_image_review: {
        Args: { p_image_id: string; p_show: boolean }
        Returns: undefined
      }
      set_submission_image_shopify_product: {
        Args: {
          p_handle: string
          p_image_id: string
          p_product_id: string
          p_title: string
        }
        Returns: undefined
      }
      set_submission_image_status: {
        Args: { p_image_id: string; p_status: string }
        Returns: undefined
      }
      set_submission_image_wall: {
        Args: { p_image_id: string; p_show: boolean }
        Returns: undefined
      }
      set_title_gender: { Args: { p_gender: string }; Returns: Json }
      set_user_faction: {
        Args: { p_faction_id: string; p_user_id: string }
        Returns: Json
      }
      set_voyage_cover_image: {
        Args: { p_storage_path: string; p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      signalements_enigme_du_hub: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      signaler_enigme: {
        Args: {
          p_enigme: number
          p_precision?: string
          p_proposition?: string
          p_raison: string
        }
        Returns: Json
      }
      signaler_lieu: {
        Args: { p_id: string; p_precision?: string; p_raison: string }
        Returns: Json
      }
      signaler_presence: {
        Args: { p_lat: number; p_lng: number }
        Returns: undefined
      }
      signer_charte: { Args: Record<PropertyKey, never>; Returns: undefined }
      soundex: { Args: { "": string }; Returns: string }
      souvenir_de_quete: {
        Args: { p_id: string; p_souvenir: string }
        Returns: undefined
      }
      suites_preparer: { Args: Record<PropertyKey, never>; Returns: undefined }
      supprimer_compte_du_hub: { Args: { p_id: string }; Returns: undefined }
      supprimer_mise_a_jour: { Args: { p_id: number }; Returns: Json }
      supprimer_mon_compte: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      sur_les_chemins: { Args: { p_limite?: number }; Returns: Json }
      synchro_lier_clients: { Args: { p: Json }; Returns: number }
      synchroniser_fragments: {
        Args: { p_illustrations: Json }
        Returns: number
      }
      tableau_des_quetes: { Args: Record<PropertyKey, never>; Returns: Json }
      territoire_en: { Args: { p_lat: number; p_lng: number }; Returns: Json }
      territory_radius_km: { Args: { p_score: number }; Returns: number }
      text_soundex: { Args: { "": string }; Returns: string }
      tirer_anecdote: {
        Args: { p_creuser: boolean; p_fragment: number }
        Returns: Json
      }
      toggle_announcement_comment_like: {
        Args: { p_comment_id: number }
        Returns: Json
      }
      toggle_announcement_like: {
        Args: { p_announcement_id: string }
        Returns: Json
      }
      toggle_contribution_like: {
        Args: { p_contribution_id: number; p_user_id: string }
        Returns: Json
      }
      toggle_place_description_like: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      toggle_wishlist: {
        Args: { p_place_id: string; p_user_id: string }
        Returns: Json
      }
      touch_last_login: { Args: { p_user_id: string }; Returns: Json }
      traiter_signalement_enigme: {
        Args: { p_accepter?: boolean; p_id: number }
        Returns: Json
      }
      unaccent: { Args: { "": string }; Returns: string }
      unaccent_fallback: { Args: { p: string }; Returns: string }
      unlike_contribution: {
        Args: { p_contribution_id: number; p_user_id: string }
        Returns: Json
      }
      unlock_pending_fragments: {
        Args: { p_email: string; p_user_id: string }
        Returns: number
      }
      unmute_user: { Args: { p_target_user_id: string }; Returns: Json }
      unregister_push_subscription: {
        Args: { p_endpoint: string }
        Returns: Json
      }
      update_announcement: {
        Args: {
          p_body: string
          p_cover_image: string
          p_cta_label: string
          p_cta_url: string
          p_id: string
          p_insta_caption: string
          p_push_text: string
          p_title: string
          p_type: string
        }
        Returns: {
          audience: string
          body: string
          channels: NonNullable<Json>
          cover_image: string | null
          created_at: string
          created_by: string | null
          cta_label: string | null
          cta_url: string | null
          id: string
          insta_caption: string | null
          published_at: string | null
          push_text: string | null
          shopify_article_id: string | null
          slug: string
          status: string
          title: string
          type: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "announcements"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      update_company_identity: {
        Args: {
          p_color: string
          p_company_id: string
          p_description: string
          p_image_url: string
          p_name: string
          p_user_id: string
        }
        Returns: Json
      }
      update_faction_identity: {
        Args: {
          p_color: string
          p_description: string
          p_emblem_icon?: string
          p_emblem_mono?: string
          p_faction_id: string
          p_image_url: string
          p_name: string
          p_tags?: string[]
          p_user_id: string
        }
        Returns: Json
      }
      update_my_profile: {
        Args: {
          p_avatar_url?: string
          p_bio?: string
          p_first_name?: string
          p_game_mode?: string
          p_instagram?: string
          p_user_id: string
        }
        Returns: Json
      }
      update_place_position: {
        Args: {
          p_address: string
          p_latitude: number
          p_longitude: number
          p_place_id: string
          p_user_id: string
        }
        Returns: Json
      }
      update_submission_message: {
        Args: { p_message: string; p_submission_id: string }
        Returns: undefined
      }
      update_submission_product_worn: {
        Args: { p_product_worn: string; p_submission_id: string }
        Returns: undefined
      }
      update_user_timezone: { Args: { p_timezone: string }; Returns: Json }
      update_voyage: {
        Args: {
          p_description: string
          p_name: string
          p_rdv_at: string
          p_rdv_label: string
          p_rdv_lat: number
          p_rdv_lng: number
          p_slots_max: number
          p_slots_open: boolean
          p_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      update_voyage_call: {
        Args: { p_call_text: string; p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      update_voyage_name: {
        Args: { p_name: string; p_user_id: string; p_voyage_id: string }
        Returns: Json
      }
      upsert_voyage_report: {
        Args: {
          p_cover_media_id: string
          p_is_public: boolean
          p_text_content: string
          p_user_id: string
          p_voyage_id: string
        }
        Returns: Json
      }
      user_public_name: {
        Args: {
          p_display_name: string
          p_first_name: string
          p_user_id: string
        }
        Returns: string
      }
      validate_emoji_throw: { Args: { p_emoji: string }; Returns: Json }
      version_du_lieu: { Args: { p_version: number }; Returns: Json }
      vie_du_camp: { Args: Record<PropertyKey, never>; Returns: Json }
      visit_place_gps: {
        Args: {
          p_place_id: string
          p_user_id: string
          p_user_lat: number
          p_user_lng: number
        }
        Returns: Json
      }
      visiter_depuis_pin: {
        Args: { p_lieu: string; p_pin: string }
        Returns: Json
      }
      visiter_lieu: {
        Args: { p_id: string; p_lat: number; p_lng: number }
        Returns: Json
      }
      voeux_du_sapin: { Args: Record<PropertyKey, never>; Returns: Json }
      vote_contribution: {
        Args: { p_contribution_id: number; p_user_id: string; p_vote: number }
        Returns: Json
      }
      vote_territory_name: {
        Args: {
          p_anchor_place_id: string
          p_blob_place_ids: string[]
          p_proposal_id: string
          p_user_id: string
          p_value: number
        }
        Returns: Json
      }
      voter: { Args: { p_choix: number; p_recit: string }; Returns: Json }
      withdraw_from_voyage: {
        Args: { p_user_id: string; p_voyage_id: string }
        Returns: Json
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
