"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { MealCategory, Weekday, WeeklyPlanWithEntries } from "@/types/database";

export function getWeekStartDate(date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split("T")[0];
}

export async function getOrCreateWeeklyPlan(weekStartDate: string): Promise<WeeklyPlanWithEntries> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { data: existing } = await supabase
    .from("weekly_plans")
    .select("*, meal_entries(*, meal:meals(*))")
    .eq("user_id", user.id)
    .eq("week_start_date", weekStartDate)
    .single();

  if (existing) return existing as unknown as WeeklyPlanWithEntries;

  const { data: newPlan, error } = await supabase
    .from("weekly_plans")
    .insert({ user_id: user.id, week_start_date: weekStartDate } as never)
    .select("*, meal_entries(*, meal:meals(*))")
    .single();

  if (error) throw new Error(error.message);
  return newPlan as unknown as WeeklyPlanWithEntries;
}

export async function assignMealToDay(
  weeklyPlanId: string,
  mealId: string,
  weekday: Weekday,
  category: MealCategory
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("meal_entries").upsert({
    user_id: user.id,
    weekly_plan_id: weeklyPlanId,
    meal_id: mealId,
    weekday,
    category,
  } as never, { onConflict: "weekly_plan_id,weekday,category" });

  if (error) throw new Error(error.message);
  revalidatePath("/planner");
  revalidatePath("/dashboard");
}

export async function removeMealEntry(entryId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("meal_entries").delete().eq("id", entryId);
  if (error) throw new Error(error.message);
  revalidatePath("/planner");
  revalidatePath("/dashboard");
}
