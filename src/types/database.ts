export type MealCategory = "breakfast" | "lunch" | "snack" | "dinner";
export type Weekday = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Meal {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  ingredients: string[];
  protein_grams: number;
  calories: number;
  prep_time_minutes: number;
  category: MealCategory;
  recipe_instructions: string | null;
  created_at: string;
  updated_at: string;
}

export interface WeeklyPlan {
  id: string;
  user_id: string;
  week_start_date: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MealEntry {
  id: string;
  user_id: string;
  weekly_plan_id: string;
  meal_id: string;
  weekday: Weekday;
  category: MealCategory;
  created_at: string;
}

export interface ShoppingList {
  id: string;
  user_id: string;
  weekly_plan_id: string | null;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface ShoppingItem {
  id: string;
  shopping_list_id: string;
  ingredient: string;
  category: string | null;
  checked: boolean;
  created_at: string;
}

export interface NutritionGoal {
  id: string;
  user_id: string;
  daily_protein_grams: number;
  daily_calories: number;
  created_at: string;
  updated_at: string;
}

export interface MealEntryWithMeal extends MealEntry {
  meal: Meal;
}

export interface WeeklyPlanWithEntries extends WeeklyPlan {
  meal_entries: MealEntryWithMeal[];
}

// Supabase Database type for typed client
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
        Relationships: [];
      };
      meals: {
        Row: Meal;
        Insert: Omit<Meal, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Meal, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      weekly_plans: {
        Row: WeeklyPlan;
        Insert: Omit<WeeklyPlan, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<WeeklyPlan, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      meal_entries: {
        Row: MealEntry;
        Insert: Omit<MealEntry, "id" | "created_at">;
        Update: Partial<Omit<MealEntry, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      shopping_lists: {
        Row: ShoppingList;
        Insert: Omit<ShoppingList, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<ShoppingList, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      shopping_items: {
        Row: ShoppingItem;
        Insert: Omit<ShoppingItem, "id" | "created_at">;
        Update: Partial<Omit<ShoppingItem, "id" | "created_at">>;
        Relationships: [];
      };
      nutrition_goals: {
        Row: NutritionGoal;
        Insert: Omit<NutritionGoal, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<NutritionGoal, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      meal_category: MealCategory;
      weekday: Weekday;
    };
    CompositeTypes: Record<string, never>;
  };
};
