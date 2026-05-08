import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { NutritionGoalsForm } from "@/components/nutrition/nutrition-goals-form";
import { WeeklyNutritionChart } from "@/components/nutrition/weekly-nutrition-chart";
import { getWeekStartDate } from "@/actions/planner";
import type { NutritionGoal, WeeklyPlanWithEntries } from "@/types/database";

export default async function NutritionPage() {
  const supabase = await createClient();
  const weekStart = getWeekStartDate();

  const [goalsResult, weeklyPlanResult] = await Promise.all([
    supabase.from("nutrition_goals").select("*").single(),
    supabase
      .from("weekly_plans")
      .select("*, meal_entries(*, meal:meals(protein_grams, calories, category))")
      .eq("week_start_date", weekStart)
      .single(),
  ]);

  const goals = goalsResult.data as unknown as NutritionGoal | null;
  const weeklyPlan = weeklyPlanResult.data as unknown as WeeklyPlanWithEntries | null;

  return (
    <div className="flex flex-col">
      <Header title="Nutrition Goals" />
      <div className="p-6 space-y-6 max-w-3xl">
        <NutritionGoalsForm goals={goals} />
        <WeeklyNutritionChart weeklyPlan={weeklyPlan} goals={goals} />
      </div>
    </div>
  );
}
