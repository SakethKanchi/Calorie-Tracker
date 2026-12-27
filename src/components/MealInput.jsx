import { useState } from "react";
import { getMealSession, insertMeal } from "../services/meals";
import { estimateCalories } from "../utils/estimateCalories";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import toast from "react-hot-toast";
import { Loader2, PlusCircle, Calculator, ChefHat } from "lucide-react";
import RecipeInput from "./RecipeInput";

const MealInput = ({ user, onAdd }) => {
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);
    const handleSubmit = async () => {
        if (!description.trim()) return;

        setLoading(true);
        try {
            const calories = await estimateCalories(description);

            if (calories === null) {
                setLoading(false);
                return;
            }

            const now = new Date();
            const meal = {
                user_id: user.id,
                description,
                calories,
                timestamp: now.toISOString(),
                date: now.toISOString().split("T")[0],
                is_custom_recipe: false
            };

            // First check if the user has the necessary permissions
            const { data: { session }, error: sessionError } = await getMealSession();
            if (sessionError || !session) {
                toast.error("Authentication error", {
                    description: "Please log out and log back in to refresh your session."
                });
                setLoading(false);
                return;
            }

            // Try to insert the meal
            const { data: newMeal, error } = await insertMeal(meal);

            if (error) {
                console.error("Database error:", error);
                if (error.code === "23505") { // Unique violation
                    toast.error("Duplicate meal entry", {
                        description: "This meal has already been logged."
                    });
                } else if (error.code === "42501") { // Insufficient privilege
                    toast.error("Permission denied", {
                        description: "You don't have permission to add meals. Please contact support."
                    });
                } else {
                    toast.error("Failed to save meal", {
                        description: "Please try again or contact support if the problem persists."
                    });
                }
                setLoading(false);
                return;
            }

            if (newMeal) {
                onAdd(newMeal);
                setDescription("");
            } else {
                toast.error("Failed to add meal", {
                    description: "The meal was saved but couldn't be retrieved. Please refresh the page."
                });
            }
        } catch (err) {
            console.error("Unexpected error:", err);
            toast.error("An unexpected error occurred", {
                description: "Please try again or contact support if the problem persists."
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="text-xl font-semibold">Log a Meal</CardTitle>
                <CardDescription>
                    Choose between quick meal logging or custom recipe entry
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="quick" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="quick" className="flex items-center justify-center gap-2">
                            <ChefHat className="w-4 h-4" />
                            Quick Log
                        </TabsTrigger>
                        <TabsTrigger value="custom" className="flex items-center justify-center gap-2">
                            <Calculator className="w-4 h-4" />
                            Custom Recipe
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="quick" className="mt-0">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1">
                                <Input
                                    placeholder="e.g., chicken burrito bowl with rice, beans, and guacamole"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full"
                                    disabled={loading}
                                />
                            </div>
                            <Button
                                onClick={handleSubmit}
                                disabled={loading || !description.trim()}
                                className="min-w-[100px]"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Estimating...
                                    </>
                                ) : (
                                    <>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Add Meal
                                    </>
                                )}
                            </Button>
                        </div>
                    </TabsContent>
                    <TabsContent value="custom">
                        <RecipeInput user={user} onAdd={onAdd} />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
};

export default MealInput;
