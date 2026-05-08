import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Plus } from "lucide-react";

export function QuickAddCard() {
  return (
    <Link href="/meals/new">
      <Card className="group h-full cursor-pointer border-dashed transition-colors hover:border-primary hover:bg-accent">
        <CardContent className="flex flex-col items-center justify-center gap-2 pt-6 h-full min-h-[120px]">
          <div className="rounded-full border-2 border-dashed border-muted-foreground p-2 transition-colors group-hover:border-primary">
            <Plus className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
          </div>
          <p className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
            Add meal
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
