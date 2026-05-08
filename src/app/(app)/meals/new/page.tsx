import { Header } from "@/components/layout/header";
import { MealForm } from "@/components/meals/meal-form";

export default function NewMealPage() {
  return (
    <div className="flex flex-col">
      <Header title="New Meal" />
      <div className="p-6 max-w-2xl">
        <MealForm />
      </div>
    </div>
  );
}
