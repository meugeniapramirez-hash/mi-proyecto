import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";
import type { WeeklyPlanWithEntries } from "@/types/database";

interface WeekSummaryCardProps {
  weeklyPlan: WeeklyPlanWithEntries | null;
}

const WEEKDAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS: Record<string, string> = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed",
  thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun",
};

export function WeekSummaryCard({ weeklyPlan }: WeekSummaryCardProps) {
  const today = new Date().getDay();
  const todayName = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][today];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <CalendarDays className="h-4 w-4" />
          This Week
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1">
          {WEEKDAYS.map((day) => {
            const dayEntries = weeklyPlan?.meal_entries?.filter((e) => e.weekday === day) ?? [];
            const isToday = day === todayName;

            return (
              <div key={day} className="flex flex-col items-center gap-1">
                <span className={`text-xs font-medium ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                  {DAY_LABELS[day]}
                </span>
                <div
                  className={`h-8 w-8 rounded-lg flex items-center justify-center text-xs font-semibold transition-colors ${
                    isToday
                      ? "bg-primary text-primary-foreground"
                      : dayEntries.length > 0
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {dayEntries.length}
                </div>
                <span className="text-[10px] text-muted-foreground">meals</span>
              </div>
            );
          })}
        </div>
        {!weeklyPlan && (
          <p className="mt-4 text-center text-xs text-muted-foreground">
            No plan for this week yet. Visit the planner to start.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
