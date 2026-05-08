import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { MealForm } from "@/components/meals/meal-form";
import { notFound } from "next/navigation";
import type { Meal } from "@/types/database";

export default async function EditMealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("meals").select("*").eq("id", id).single();

  if (error || !data) notFound();

  const meal = data as unknown as Meal;

  return (
    <div className="flex flex-col">
      <Header title="Edit Meal" />
      <div className="p-6 max-w-2xl">
        <MealForm meal={meal} />
      </div>
    </div>
  );
}
