import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/layout/header";
import { ShoppingListView } from "@/components/shopping/shopping-list-view";
import type { ShoppingList, ShoppingItem } from "@/types/database";

export default async function ShoppingPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shopping_lists")
    .select("*, items:shopping_items(*)")
    .order("created_at", { ascending: false });

  const lists = (data ?? []) as unknown as (ShoppingList & { items: ShoppingItem[] })[];

  return (
    <div className="flex flex-col">
      <Header title="Shopping List" />
      <div className="p-6">
        <ShoppingListView lists={lists} />
      </div>
    </div>
  );
}
