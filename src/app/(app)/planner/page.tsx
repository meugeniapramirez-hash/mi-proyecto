import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { WeeklyGrid } from "@/components/planner/weekly-grid";
import { getWeekStartDate } from "@/actions/planner";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import type { Meal, WeeklyPlanWithEntries } from "@/types/database";

export default async function PlannerPage() {
  const supabase = await createClient();
  const weekStart = getWeekStartDate();

  const [weeklyPlanResult, mealsResult] = await Promise.all([
    supabase
      .from("weekly_plans")
      .select("*, meal_entries(*, meal:meals(*))")
      .eq("week_start_date", weekStart)
      .single(),
    supabase.from("meals").select("*").order("title"),
  ]);

  const weeklyPlan = weeklyPlanResult.data as unknown as WeeklyPlanWithEntries | null;
  const meals = (mealsResult.data ?? []) as unknown as Meal[];

  return (
    <div className="flex flex-col">
      <Header title="Weekly Planner" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Week of {new Date(weekStart + "T00:00:00").toLocaleDateString("en-US", {
              month: "long", day: "numeric", year: "numeric",
            })}
          </p>
          {weeklyPlan && (
            <Link href={`/shopping/generate?planId=${weeklyPlan.id}`}>
              <Button variant="outline" size="sm" className="gap-2">
                <ShoppingCart className="h-4 w-4" />
                Generate shopping list
              </Button>
            </Link>
          )}
        </div>

        <WeeklyGrid
          weeklyPlan={weeklyPlan}
          meals={meals}
          weekStartDate={weekStart}
        />
      </div>
    </div>
  );
}
