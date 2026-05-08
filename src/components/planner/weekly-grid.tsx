"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X, Loader2 } from "lucide-react";
import { assignMealToDay, removeMealEntry, getOrCreateWeeklyPlan } from "@/actions/planner";
import type { Meal, MealCategory, Weekday, WeeklyPlanWithEntries } from "@/types/database";

interface WeeklyGridProps {
  weeklyPlan: WeeklyPlanWithEntries | null;
  meals: Meal[];
  weekStartDate: string;
}

const WEEKDAYS: Weekday[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const CATEGORIES: MealCategory[] = ["breakfast", "lunch", "snack", "dinner"];

const DAY_LABELS: Record<Weekday, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed",
  thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun",
};

const CATEGORY_COLORS: Record<MealCategory, string> = {
  breakfast: "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800",
  lunch: "bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800",
  snack: "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800",
  dinner: "bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-800",
};

export function WeeklyGrid({ weeklyPlan: initialPlan, meals, weekStartDate }: WeeklyGridProps) {
  const [plan, setPlan] = useState(initialPlan);
  const [pending, startTransition] = useTransition();
  const [adding, setAdding] = useState<{ day: Weekday; category: MealCategory } | null>(null);
  const [selectedMealId, setSelectedMealId] = useState("");

  function getEntry(day: Weekday, category: MealCategory) {
    return plan?.meal_entries?.find((e) => e.weekday === day && e.category === category);
  }

  function handleAdd(day: Weekday, category: MealCategory) {
    setAdding({ day, category });
    setSelectedMealId("");
  }

  function handleConfirmAdd() {
    if (!selectedMealId || !adding) return;

    startTransition(async () => {
      let planId = plan?.id;

      if (!planId) {
        const newPlan = await getOrCreateWeeklyPlan(weekStartDate);
        planId = newPlan.id;
        setPlan(newPlan as WeeklyPlanWithEntries);
      }

      await assignMealToDay(planId, selectedMealId, adding.day, adding.category);
      setAdding(null);

      // Refresh from server
      const { createClient } = await import("@/lib/supabase/client");
      const supabase = createClient();
      const { data } = await supabase
        .from("weekly_plans")
        .select("*, meal_entries(*, meal:meals(*))")
        .eq("id", planId)
        .single();
      if (data) setPlan(data as WeeklyPlanWithEntries);
    });
  }

  function handleRemove(entryId: string) {
    startTransition(async () => {
      await removeMealEntry(entryId);
      setPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          meal_entries: prev.meal_entries.filter((e) => e.id !== entryId),
        };
      });
    });
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Category rows */}
        {CATEGORIES.map((category) => (
          <div key={category} className="mb-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground capitalize">
              {category}
            </h3>
            <div className="grid grid-cols-7 gap-2">
              {WEEKDAYS.map((day) => {
                const entry = getEntry(day, category);
                const isAdding = adding?.day === day && adding?.category === category;

                return (
                  <div
                    key={day}
                    className={`rounded-lg border p-2 min-h-[80px] ${CATEGORY_COLORS[category]}`}
                  >
                    <p className="text-xs font-medium text-muted-foreground mb-1">{DAY_LABELS[day]}</p>

                    {entry ? (
                      <div className="relative group">
                        <p className="text-xs font-medium leading-tight pr-4">{entry.meal.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          {entry.meal.protein_grams}g · {entry.meal.calories}cal
                        </p>
                        <button
                          onClick={() => handleRemove(entry.id)}
                          disabled={pending}
                          className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 rounded text-muted-foreground hover:text-destructive transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : isAdding ? (
                      <div className="space-y-1">
                        <Select value={selectedMealId} onValueChange={setSelectedMealId}>
                          <SelectTrigger className="h-6 text-xs px-1.5">
                            <SelectValue placeholder="Pick meal…" />
                          </SelectTrigger>
                          <SelectContent>
                            {meals
                              .filter((m) => m.category === category)
                              .map((m) => (
                                <SelectItem key={m.id} value={m.id} className="text-xs">
                                  {m.title}
                                </SelectItem>
                              ))}
                            {meals.filter((m) => m.category === category).length === 0 && (
                              <SelectItem value="_none" disabled className="text-xs text-muted-foreground">
                                No {category} meals
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            className="h-5 text-[10px] px-1.5 flex-1"
                            onClick={handleConfirmAdd}
                            disabled={!selectedMealId || pending}
                          >
                            {pending ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : "Add"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-5 text-[10px] px-1.5"
                            onClick={() => setAdding(null)}
                          >
                            ✕
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleAdd(day, category)}
                        className="mt-1 flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
