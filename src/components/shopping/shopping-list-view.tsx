"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Trash2, ShoppingCart, ChevronDown, ChevronUp } from "lucide-react";
import { toggleShoppingItem, deleteShoppingList } from "@/actions/shopping";
import type { ShoppingList, ShoppingItem } from "@/types/database";

interface ShoppingListViewProps {
  lists: (ShoppingList & { items: ShoppingItem[] })[];
}

export function ShoppingListView({ lists: initialLists }: ShoppingListViewProps) {
  const [lists, setLists] = useState(initialLists);
  const [expanded, setExpanded] = useState<string | null>(initialLists[0]?.id ?? null);
  const [pending, startTransition] = useTransition();

  function handleToggle(listId: string, itemId: string, checked: boolean) {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? { ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, checked } : i)) }
          : l
      )
    );
    startTransition(() => toggleShoppingItem(itemId, checked));
  }

  function handleDeleteList(listId: string) {
    if (!confirm("Delete this shopping list?")) return;
    setLists((prev) => prev.filter((l) => l.id !== listId));
    startTransition(() => deleteShoppingList(listId));
  }

  if (lists.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <ShoppingCart className="mx-auto h-10 w-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No shopping lists yet.</p>
        <p className="text-xs mt-1">Generate one from the weekly planner.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl">
      {lists.map((list) => {
        const isOpen = expanded === list.id;
        const checkedCount = list.items.filter((i) => i.checked).length;
        const total = list.items.length;

        return (
          <Card key={list.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <button
                  className="flex items-center gap-2 text-left"
                  onClick={() => setExpanded(isOpen ? null : list.id)}
                >
                  <CardTitle className="text-base">{list.name}</CardTitle>
                  {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {checkedCount}/{total}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDeleteList(list.id)}
                    disabled={pending}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Progress bar */}
              {total > 0 && (
                <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all rounded-full"
                    style={{ width: `${(checkedCount / total) * 100}%` }}
                  />
                </div>
              )}
            </CardHeader>

            {isOpen && (
              <CardContent className="pt-0">
                {list.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-3">No items.</p>
                ) : (
                  <ul className="space-y-2">
                    {list.items
                      .sort((a, b) => Number(a.checked) - Number(b.checked))
                      .map((item, idx) => (
                        <li key={item.id}>
                          {idx > 0 && list.items[idx - 1].checked !== item.checked && (
                            <Separator className="my-2" />
                          )}
                          <label className={`flex items-center gap-3 cursor-pointer group ${item.checked ? "opacity-50" : ""}`}>
                            <Checkbox
                              checked={item.checked}
                              onCheckedChange={(v) => handleToggle(list.id, item.id, Boolean(v))}
                            />
                            <span className={`text-sm flex-1 ${item.checked ? "line-through text-muted-foreground" : ""}`}>
                              {item.ingredient}
                            </span>
                          </label>
                        </li>
                      ))}
                  </ul>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
