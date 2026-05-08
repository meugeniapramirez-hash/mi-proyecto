"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pencil, Trash2, Search, Clock, Zap, Dumbbell } from "lucide-react";
import { deleteMeal } from "@/actions/meals";
import type { Meal, MealCategory } from "@/types/database";

interface MealListProps {
  meals: Meal[];
}

const CATEGORY_COLORS: Record<MealCategory, string> = {
  breakfast: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300",
  lunch: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300",
  snack: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300",
  dinner: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300",
};

export function MealList({ meals }: MealListProps) {
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [pending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = meals.filter((m) => {
    const matchSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "all" || m.category === filterCategory;
    return matchSearch && matchCat;
  });

  function handleDelete(id: string) {
    if (!confirm("Delete this meal?")) return;
    setDeletingId(id);
    startTransition(async () => {
      await deleteMeal(id);
      setDeletingId(null);
    });
  }

  if (meals.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <p className="text-sm">No meals yet.</p>
        <p className="text-xs mt-1">Create your first meal to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search meals…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="breakfast">Breakfast</SelectItem>
            <SelectItem value="lunch">Lunch</SelectItem>
            <SelectItem value="snack">Snack</SelectItem>
            <SelectItem value="dinner">Dinner</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">No meals match your filters.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((meal) => (
            <Card key={meal.id} className="group relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{meal.title}</p>
                    {meal.description && (
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{meal.description}</p>
                    )}
                  </div>
                  <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full border font-medium ${CATEGORY_COLORS[meal.category]}`}>
                    {meal.category}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Dumbbell className="h-3 w-3" />
                    {meal.protein_grams}g
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="h-3 w-3" />
                    {meal.calories} kcal
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {meal.prep_time_minutes}m
                  </span>
                </div>

                {meal.ingredients.length > 0 && (
                  <p className="mt-2 text-[10px] text-muted-foreground line-clamp-1">
                    {meal.ingredients.slice(0, 4).join(", ")}
                    {meal.ingredients.length > 4 && ` +${meal.ingredients.length - 4} more`}
                  </p>
                )}

                <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link href={`/meals/${meal.id}/edit`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs h-7">
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs h-7 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(meal.id)}
                    disabled={pending && deletingId === meal.id}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
