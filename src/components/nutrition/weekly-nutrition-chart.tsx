import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart3 } from "lucide-react";
import type { NutritionGoal, WeeklyPlanWithEntries } from "@/types/database";

interface WeeklyNutritionChartProps {
  weeklyPlan: WeeklyPlanWithEntries | null;
  goals: NutritionGoal | null;
}

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS: Record<string, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed",
  thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun",
};

export function WeeklyNutritionChart({ weeklyPlan, goals }: WeeklyNutritionChartProps) {
  const proteinGoal = goals?.daily_protein_grams ?? 150;
  const calorieGoal = goals?.daily_calories ?? 2000;

  const days = WEEKDAYS.map((day) => {
    const entries = weeklyPlan?.meal_entries?.filter((e) => e.weekday === day) ?? [];
    const protein = entries.reduce((sum, e) => {
      const meal = e.meal as { protein_grams: number } | null;
      return sum + (meal?.protein_grams ?? 0);
    }, 0);
    const cal = entries.reduce((sum, e) => {
      const meal = e.meal as { calories: number } | null;
      return sum + (meal?.calories ?? 0);
    }, 0);
    return { day, protein, calories: cal };
  });

  const totalProtein = days.reduce((s, d) => s + d.protein, 0);
  const totalCalories = days.reduce((s, d) => s + d.calories, 0);
  const avgProtein = Math.round(totalProtein / 7);
  const avgCalories = Math.round(totalCalories / 7);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart3 className="h-4 w-4" />
          This Week&apos;s Nutrition
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-lg bg-muted p-3 text-center">
            <p className="text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">{avgProtein}g</p>
            <p className="text-xs text-muted-foreground mt-0.5">avg protein/day</p>
            <p className="text-xs text-muted-foreground">goal: {proteinGoal}g</p>
          </div>
          <div className="rounded-lg bg-muted p-3 text-center">
            <p className="text-2xl font-bold tabular-nums text-orange-500 dark:text-orange-400">{avgCalories.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">avg calories/day</p>
            <p className="text-xs text-muted-foreground">goal: {calorieGoal.toLocaleString()}</p>
          </div>
        </div>

        {/* Per-day breakdown */}
        <div className="space-y-3">
          {days.map(({ day, protein, calories }) => (
            <div key={day} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium w-8">{DAY_LABELS[day]}</span>
                <span className="text-muted-foreground">
                  {protein}g protein · {calories} kcal
                </span>
              </div>
              <div className="flex gap-1.5">
                <Progress value={Math.min((protein / proteinGoal) * 100, 100)} className="h-1.5 flex-1 [&>div]:bg-blue-500" />
                <Progress value={Math.min((calories / calorieGoal) * 100, 100)} className="h-1.5 flex-1 [&>div]:bg-orange-400" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-3 rounded-sm bg-blue-500" />Protein</span>
          <span className="flex items-center gap-1.5"><span className="inline-block h-2 w-3 rounded-sm bg-orange-400" />Calories</span>
        </div>
      </CardContent>
    </Card>
  );
}
