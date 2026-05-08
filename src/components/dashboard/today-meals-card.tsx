import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Utensils } from "lucide-react";
import type { MealEntryWithMeal } from "@/types/database";

interface TodayMealsCardProps {
  entries: MealEntryWithMeal[];
  today: string;
}

const categoryColors: Record<string, string> = {
  breakfast: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  lunch: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  snack: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  dinner: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
};

export function TodayMealsCard({ entries, today }: TodayMealsCardProps) {
  const categoryOrder = ["breakfast", "lunch", "snack", "dinner"];
  const sorted = [...entries].sort(
    (a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category)
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Utensils className="h-4 w-4" />
          Today&apos;s Meals
          <span className="ml-auto text-xs font-normal text-muted-foreground capitalize">{today}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sorted.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No meals planned for today. Head to the planner to add some.
          </p>
        ) : (
          <ul className="space-y-3">
            {sorted.map((entry) => (
              <li key={entry.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{entry.meal.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {entry.meal.protein_grams}g protein · {entry.meal.calories} kcal · {entry.meal.prep_time_minutes} min
                  </p>
                </div>
                <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[entry.category]}`}>
                  {entry.category}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
