export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          role: "admin" | "court_1" | "court_2";
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          role: "admin" | "court_1" | "court_2";
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          role?: "admin" | "court_1" | "court_2";
          created_at?: string;
        };
        Relationships: [];
      };
      tournaments: {
        Row: {
          id: string;
          name: string;
          status: "active" | "finished" | "archived";
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          status?: "active" | "finished" | "archived";
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          status?: "active" | "finished" | "archived";
          created_at?: string;
        };
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          tournament_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          tournament_id?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      teams: {
        Row: {
          id: string;
          tournament_id: string;
          group_id: string | null;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          group_id?: string | null;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          tournament_id?: string;
          group_id?: string | null;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      players: {
        Row: {
          id: string;
          team_id: string;
          name: string;
          gender: "male" | "female";
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          name: string;
          gender: "male" | "female";
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          name?: string;
          gender?: "male" | "female";
          created_at?: string;
        };
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          tournament_id: string;
          group_id: string | null;
          stage: "group" | "semifinal" | "final" | "third_place";
          court: 1 | 2;
          team_a_id: string | null;
          team_b_id: string | null;
          team_a_score: number;
          team_b_score: number;
          status: "scheduled" | "live" | "paused" | "finished" | "cancelled";
          winner_team_id: string | null;
          best_male_player_id: string | null;
          best_female_player_id: string | null;
          scheduled_order: number | null;
          started_at: string | null;
          finished_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          tournament_id: string;
          group_id?: string | null;
          stage: "group" | "semifinal" | "final" | "third_place";
          court: 1 | 2;
          team_a_id?: string | null;
          team_b_id?: string | null;
          team_a_score?: number;
          team_b_score?: number;
          status?: "scheduled" | "live" | "paused" | "finished" | "cancelled";
          winner_team_id?: string | null;
          best_male_player_id?: string | null;
          best_female_player_id?: string | null;
          scheduled_order?: number | null;
          started_at?: string | null;
          finished_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          tournament_id?: string;
          group_id?: string | null;
          stage?: "group" | "semifinal" | "final" | "third_place";
          court?: 1 | 2;
          team_a_id?: string | null;
          team_b_id?: string | null;
          team_a_score?: number;
          team_b_score?: number;
          status?: "scheduled" | "live" | "paused" | "finished" | "cancelled";
          winner_team_id?: string | null;
          best_male_player_id?: string | null;
          best_female_player_id?: string | null;
          scheduled_order?: number | null;
          started_at?: string | null;
          finished_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type ProfileRole = Database["public"]["Tables"]["profiles"]["Row"]["role"];
export type MatchRow = Database["public"]["Tables"]["matches"]["Row"];
export type TeamRow = Database["public"]["Tables"]["teams"]["Row"];
export type GroupRow = Database["public"]["Tables"]["groups"]["Row"];
export type PlayerRow = Database["public"]["Tables"]["players"]["Row"];
