"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { X, Plus, Loader2 } from "lucide-react";
import { createMeal, updateMeal } from "@/actions/meals";
import type { Meal, MealCategory } from "@/types/database";

interface MealFormProps {
  meal?: Meal;
}

export function MealForm({ meal }: MealFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const [title, setTitle] = useState(meal?.title ?? "");
  const [description, setDescription] = useState(meal?.description ?? "");
  const [category, setCategory] = useState<MealCategory>(meal?.category ?? "lunch");
  const [protein, setProtein] = useState(String(meal?.protein_grams ?? ""));
  const [calories, setCalories] = useState(String(meal?.calories ?? ""));
  const [prepTime, setPrepTime] = useState(String(meal?.prep_time_minutes ?? ""));
  const [ingredients, setIngredients] = useState<string[]>(meal?.ingredients ?? [""]);
  const [recipe, setRecipe] = useState(meal?.recipe_instructions ?? "");

  function addIngredient() {
    setIngredients((prev) => [...prev, ""]);
  }

  function updateIngredient(i: number, val: string) {
    setIngredients((prev) => prev.map((ing, idx) => (idx === i ? val : ing)));
  }

  function removeIngredient(i: number) {
    setIngredients((prev) => prev.filter((_, idx) => idx !== i));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const cleanedIngredients = ingredients.map((i) => i.trim()).filter(Boolean);

    const data = {
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      protein_grams: parseFloat(protein) || 0,
      calories: parseInt(calories) || 0,
      prep_time_minutes: parseInt(prepTime) || 0,
      ingredients: cleanedIngredients,
      recipe_instructions: recipe.trim() || undefined,
    };

    startTransition(async () => {
      try {
        if (meal) {
          await updateMeal(meal.id, data);
        } else {
          await createMeal(data);
        }
        router.push("/meals");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Grilled Chicken Bowl" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={(v) => setCategory(v as MealCategory)}>
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prepTime">Prep time (minutes)</Label>
              <Input id="prepTime" type="number" min="0" value={prepTime} onChange={(e) => setPrepTime(e.target.value)} placeholder="20" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="protein">Protein (g)</Label>
              <Input id="protein" type="number" min="0" step="0.1" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder="35" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="calories">Calories (kcal)</Label>
              <Input id="calories" type="number" min="0" value={calories} onChange={(e) => setCalories(e.target.value)} placeholder="450" />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description…" rows={2} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-3">
          <Label>Ingredients</Label>
          {ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={ing}
                onChange={(e) => updateIngredient(i, e.target.value)}
                placeholder={`Ingredient ${i + 1}`}
              />
              {ingredients.length > 1 && (
                <Button type="button" variant="ghost" size="icon" onClick={() => removeIngredient(i)}>
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addIngredient} className="gap-2">
            <Plus className="h-4 w-4" />
            Add ingredient
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-1.5">
          <Label htmlFor="recipe">Recipe Instructions (optional)</Label>
          <Textarea id="recipe" value={recipe} onChange={(e) => setRecipe(e.target.value)} placeholder="Step-by-step instructions…" rows={5} />
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={pending || !title}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {meal ? "Save changes" : "Create meal"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
