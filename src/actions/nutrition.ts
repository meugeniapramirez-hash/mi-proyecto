"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { NutritionGoal } from "@/types/database";

export async function getNutritionGoals(): Promise<NutritionGoal | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nutrition_goals")
    .select("*")
    .single();

  if (error) return null;
  return data as unknown as NutritionGoal;
}

export async function upsertNutritionGoals(
  dailyProteinGrams: number,
  dailyCalories: number
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("nutrition_goals").upsert({
    user_id: user.id,
    daily_protein_grams: dailyProteinGrams,
    daily_calories: dailyCalories,
  } as never, { onConflict: "user_id" });

  if (error) throw new Error(error.message);
  revalidatePath("/nutrition");
  revalidatePath("/dashboard");
}

export async function getTodayNutrition(
  weeklyPlanId: string,
  weekday: string
): Promise<{ totalProtein: number; totalCalories: number }> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("meal_entries")
    .select("meal:meals(protein_grams, calories)")
    .eq("weekly_plan_id", weeklyPlanId)
    .eq("weekday", weekday);

  if (!data) return { totalProtein: 0, totalCalories: 0 };

  return (data as unknown as { meal: { protein_grams: number; calories: number } | null }[]).reduce(
    (acc, entry) => ({
      totalProtein: acc.totalProtein + (entry.meal?.protein_grams ?? 0),
      totalCalories: acc.totalCalories + (entry.meal?.calories ?? 0),
    }),
    { totalProtein: 0, totalCalories: 0 }
  );
}
