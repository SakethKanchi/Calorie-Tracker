import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function DailySummary({ selectedDate, today, totalCalories, calorieGoal }) {
    return (
        <Card className="border-none shadow-md hover:shadow-lg transition-shadow duration-200 dark:bg-zinc-800">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                    <span className="text-2xl">🔥</span>
                    Daily Summary
                </CardTitle>
                <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                    {selectedDate === today ? (
                        "Today's Summary"
                    ) : (
                        new Date(selectedDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                        <div>
                            <p className="text-3xl font-bold text-slate-800 dark:text-white">
                                {totalCalories} / {calorieGoal} kcal
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                {Math.max(0, calorieGoal - totalCalories)} kcal remaining
                            </p>
                        </div>
                        <div className="text-right">
                            <p
                                className={cn(
                                    "text-sm font-medium px-3 py-1 rounded-full",
                                    totalCalories > calorieGoal
                                        ? "text-red-600 bg-red-50 dark:bg-red-900/30"
                                        : "text-green-600 bg-green-50 dark:bg-green-900/30"
                                )}
                            >
                                {totalCalories > calorieGoal ? "Over" : "Under"} by{" "}
                                {Math.abs(totalCalories - calorieGoal)} kcal
                            </p>
                        </div>
                    </div>

                    <div className="relative h-3 bg-slate-100 dark:bg-zinc-700 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "absolute h-full rounded-full transition-all duration-500",
                                totalCalories > calorieGoal
                                    ? "bg-red-500"
                                    : "bg-green-500"
                            )}
                            style={{
                                width: `${Math.min(
                                    100,
                                    (totalCalories / calorieGoal) * 100
                                )}%`
                            }}
                        />
                    </div>

                    {selectedDate === today && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                            Logging meals for <strong>today</strong>
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
