"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { ShoppingList, ShoppingItem } from "@/types/database";

export async function generateShoppingList(weeklyPlanId: string, name: string): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  // Gather all ingredients from this week's meals
  const { data: entries } = await supabase
    .from("meal_entries")
    .select("meal:meals(ingredients)")
    .eq("weekly_plan_id", weeklyPlanId);

  const allIngredients: string[] = [];
  (entries ?? []).forEach((entry) => {
    const meal = (entry as unknown as { meal: { ingredients: string[] } | null }).meal;
    if (meal?.ingredients) allIngredients.push(...meal.ingredients);
  });

  // Deduplicate
  const unique = [...new Set(allIngredients.map((i) => i.trim().toLowerCase()))].filter(Boolean);

  // Create list
  const { data: list, error: listError } = await supabase
    .from("shopping_lists")
    .insert({ user_id: user.id, weekly_plan_id: weeklyPlanId, name } as never)
    .select()
    .single();

  if (listError) throw new Error(listError.message);
  const listData = list as unknown as ShoppingList;

  if (unique.length > 0) {
    const { error: itemsError } = await supabase.from("shopping_items").insert(
      unique.map((ingredient) => ({ shopping_list_id: listData.id, ingredient })) as never[]
    );
    if (itemsError) throw new Error(itemsError.message);
  }

  revalidatePath("/shopping");
  return listData.id;
}

export async function getShoppingLists(): Promise<(ShoppingList & { items: ShoppingItem[] })[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shopping_lists")
    .select("*, items:shopping_items(*)")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as (ShoppingList & { items: ShoppingItem[] })[];
}

export async function toggleShoppingItem(itemId: string, checked: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("shopping_items")
    .update({ checked } as never)
    .eq("id", itemId);

  if (error) throw new Error(error.message);
  revalidatePath("/shopping");
}

export async function deleteShoppingList(listId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("shopping_lists").delete().eq("id", listId);
  if (error) throw new Error(error.message);
  revalidatePath("/shopping");
}
