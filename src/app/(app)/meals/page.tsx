import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { MealList } from "@/components/meals/meal-list";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Meal } from "@/types/database";

export default async function MealsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("meals")
    .select("*")
    .order("created_at", { ascending: false });

  const meals = (data ?? []) as unknown as Meal[];

  return (
    <div className="flex flex-col">
      <Header title="Meals" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{meals.length} meals in your database</p>
          <Link href="/meals/new">
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              New meal
            </Button>
          </Link>
        </div>
        <MealList meals={meals} />
      </div>
    </div>
  );
}
