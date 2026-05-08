"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Meal, MealCategory } from "@/types/database";

export interface MealFormData {
  title: string;
  description?: string;
  ingredients: string[];
  protein_grams: number;
  calories: number;
  prep_time_minutes: number;
  category: MealCategory;
  recipe_instructions?: string;
}

export async function getMeals(): Promise<Meal[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meals")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Meal[];
}

export async function getMealById(id: string): Promise<Meal> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("meals")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data as Meal;
}

export async function createMeal(formData: MealFormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("meals").insert({
    ...formData,
    user_id: user.id,
  } as never);

  if (error) throw new Error(error.message);
  revalidatePath("/meals");
  revalidatePath("/dashboard");
}

export async function updateMeal(id: string, formData: Partial<MealFormData>) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("meals")
    .update(formData as never)
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/meals");
}

export async function deleteMeal(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("meals").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/meals");
  revalidatePath("/planner");
}
