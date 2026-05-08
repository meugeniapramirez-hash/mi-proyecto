import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { NutritionSummaryCard } from "@/components/dashboard/nutrition-summary-card";
import { TodayMealsCard } from "@/components/dashboard/today-meals-card";
import { WeekSummaryCard } from "@/components/dashboard/week-summary-card";
import { QuickAddCard } from "@/components/dashboard/quick-add-card";
import { getWeekStartDate } from "@/actions/planner";
import type { NutritionGoal, WeeklyPlanWithEntries, MealEntryWithMeal } from "@/types/database";

function getTodayWeekday(): string {
  const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  return days[new Date().getDay()];
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const weekStart = getWeekStartDate();
  const today = getTodayWeekday();

  const [goalsResult, weeklyPlanResult] = await Promise.all([
    supabase.from("nutrition_goals").select("*").single(),
    supabase
      .from("weekly_plans")
      .select("*, meal_entries(*, meal:meals(*))")
      .eq("week_start_date", weekStart)
      .single(),
  ]);

  const goals = goalsResult.data as unknown as NutritionGoal | null;
  const weeklyPlan = weeklyPlanResult.data as unknown as WeeklyPlanWithEntries | null;

  const todayEntries: MealEntryWithMeal[] =
    weeklyPlan?.meal_entries?.filter((e) => e.weekday === today) ?? [];

  const todayProtein = todayEntries.reduce((sum, e) => sum + (e.meal?.protein_grams ?? 0), 0);
  const todayCalories = todayEntries.reduce((sum, e) => sum + (e.meal?.calories ?? 0), 0);
  const totalWeekEntries = weeklyPlan?.meal_entries?.length ?? 0;

  return (
    <div className="flex flex-col">
      <Header title="Dashboard" />
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold">
            Good {getGreeting()}, welcome back 👋
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NutritionSummaryCard
            label="Protein today"
            value={todayProtein}
            target={goals?.daily_protein_grams ?? 150}
            unit="g"
            color="blue"
          />
          <NutritionSummaryCard
            label="Calories today"
            value={todayCalories}
            target={goals?.daily_calories ?? 2000}
            unit="kcal"
            color="orange"
          />
          <NutritionSummaryCard
            label="Meals planned"
            value={totalWeekEntries}
            target={28}
            unit="this week"
            color="green"
          />
          <QuickAddCard />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <TodayMealsCard entries={todayEntries} today={today} />
          <WeekSummaryCard weeklyPlan={weeklyPlan} />
        </div>
      </div>
    </div>
  );
}
