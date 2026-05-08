import { redirect } from "next/navigation";
import { generateShoppingList } from "@/actions/shopping";

export default async function GenerateShoppingPage({
  searchParams,
}: {
  searchParams: Promise<{ planId?: string }>;
}) {
  const { planId } = await searchParams;
  if (!planId) redirect("/planner");

  const weekLabel = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const listId = await generateShoppingList(planId, `Week of ${weekLabel}`);
  redirect(`/shopping?list=${listId}`);
}
