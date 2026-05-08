"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Target, CheckCircle2 } from "lucide-react";
import { upsertNutritionGoals } from "@/actions/nutrition";
import type { NutritionGoal } from "@/types/database";

interface NutritionGoalsFormProps {
  goals: NutritionGoal | null;
}

export function NutritionGoalsForm({ goals }: NutritionGoalsFormProps) {
  const [protein, setProtein] = useState(String(goals?.daily_protein_grams ?? 150));
  const [calories, setCalories] = useState(String(goals?.daily_calories ?? 2000));
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await upsertNutritionGoals(parseFloat(protein) || 150, parseInt(calories) || 2000);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Target className="h-4 w-4" />
          Daily Targets
        </CardTitle>
        <CardDescription>Set your personal nutrition goals for each day.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="protein">Daily protein goal (g)</Label>
              <Input
                id="protein"
                type="number"
                min="0"
                max="500"
                step="1"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Recommended: 0.8–1.2g per pound of bodyweight</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="calories">Daily calorie goal (kcal)</Label>
              <Input
                id="calories"
                type="number"
                min="0"
                max="10000"
                step="50"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Average adult: 1800–2500 kcal/day</p>
            </div>
          </div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : saved ? (
              <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-500" />
            ) : null}
            {saved ? "Saved!" : "Save goals"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
