import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface NutritionSummaryCardProps {
  label: string;
  value: number;
  target: number;
  unit: string;
  color: "blue" | "orange" | "green" | "purple";
}

const colorMap = {
  blue: "text-blue-600 dark:text-blue-400",
  orange: "text-orange-500 dark:text-orange-400",
  green: "text-emerald-600 dark:text-emerald-400",
  purple: "text-purple-600 dark:text-purple-400",
};

export function NutritionSummaryCard({ label, value, target, unit, color }: NutritionSummaryCardProps) {
  const pct = Math.min(Math.round((value / target) * 100), 100);

  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className={cn("mt-1 text-2xl font-bold tabular-nums", colorMap[color])}>
          {typeof value === "number" ? value.toLocaleString() : value}
          <span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span>
        </p>
        <Progress value={pct} className="mt-3 h-1.5" />
        <p className="mt-1.5 text-xs text-muted-foreground">{pct}% of {target.toLocaleString()} {unit}</p>
      </CardContent>
    </Card>
  );
}
