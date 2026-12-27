import { useState } from "react";
import { insertMeal, insertRecipe } from "../services/meals";
import { estimateRecipeCalories } from "../utils/estimateCalories";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import toast from "react-hot-toast";
import { Loader2, PlusCircle, Calculator } from "lucide-react";
import { MdDelete } from "react-icons/md";

const RecipeInput = ({ user, onAdd }) => {
    const [loading, setLoading] = useState(false);
    const [recipe, setRecipe] = useState("");
    const [recipeCalories, setRecipeCalories] = useState("");
    const [recipeName, setRecipeName] = useState("");
    const [ingredients, setIngredients] = useState([""]);
    const [instructions, setInstructions] = useState([""]);

    const calculateRecipeCalories = async () => {
        const calories = await estimateRecipeCalories(recipe);
        if (calories !== null) setRecipeCalories(String(calories));
    };

    const addIngredient = () => {
        setIngredients([...ingredients, ""]);
    };

    const removeIngredient = (index) => {
        setIngredients(ingredients.filter((_, i) => i !== index));
    };

    const updateIngredient = (index, value) => {
        const newIngredients = [...ingredients];
        newIngredients[index] = value;
        setIngredients(newIngredients);
    };

    const addInstruction = () => {
        setInstructions([...instructions, ""]);
    };

    const removeInstruction = (index) => {
        setInstructions(instructions.filter((_, i) => i !== index));
    };

    const updateInstruction = (index, value) => {
        const newInstructions = [...instructions];
        newInstructions[index] = value;
        setInstructions(newInstructions);
    };

    const saveRecipe = async () => {
        if (!recipeName.trim()) {
            toast.error("Recipe name is required");
            return;
        }
        if (!recipe.trim()) {
            toast.error("Recipe description is required");
            return;
        }
        if (!recipeCalories) {
            toast.error("Calories are required");
            return;
        }

        setLoading(true);
        try {
            const calories = parseInt(recipeCalories);
            const { data: newRecipe, error: recipeError } = await insertRecipe({
                user_id: user.id,
                name: recipeName,
                description: recipe,
                ingredients: ingredients.filter(i => i.trim()),
                instructions: instructions.filter(i => i.trim()),
                calories
            });

            if (recipeError) {
                console.error("Recipe save error:", recipeError);
                toast.error("Failed to save recipe");
                return;
            }

            const timestamp = new Date().toISOString();
            const meal = {
                user_id: user.id,
                description: recipeName,
                calories,
                timestamp,
                date: timestamp.split("T")[0]
            };

            let result = await insertMeal(newRecipe
                ? { ...meal, is_custom_recipe: true, recipe_id: newRecipe.id }
                : meal);
            const missingRecipeColumns = result.error?.code === 'PGRST204';
            if (missingRecipeColumns) result = await insertMeal(meal);

            if (result.error) {
                console.error("Meal save error:", result.error);
                toast.error("Failed to save meal");
                return;
            }

            if (result.data) {
                onAdd(result.data);
                if (missingRecipeColumns) toast.success("Meal saved successfully!");
                setRecipeName("");
                setRecipe("");
                setRecipeCalories("");
                setIngredients([""]);
                setInstructions([""]);
            }
        } catch (err) {
            console.error("Unexpected error:", err);
            toast.error("An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="recipe-name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Recipe Name
                </Label>
                <Input
                    id="recipe-name"
                    placeholder="Enter recipe name..."
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    className="w-full"
                    disabled={loading}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="recipe" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Recipe Description
                </Label>
                <Input
                    id="recipe"
                    placeholder="Enter a brief description of your recipe..."
                    value={recipe}
                    onChange={(e) => setRecipe(e.target.value)}
                    className="w-full"
                    disabled={loading}
                />
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium leading-none">Ingredients</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addIngredient}
                        disabled={loading}
                    >
                        Add Ingredient
                    </Button>
                </div>
                <div className="space-y-2">
                    {ingredients.map((ingredient, index) => (
                        <div key={index} className="flex gap-2">
                            <Input
                                placeholder={`Ingredient ${index + 1}`}
                                value={ingredient}
                                onChange={(e) => updateIngredient(index, e.target.value)}
                                className="flex-1"
                                disabled={loading}
                            />
                            {ingredients.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeIngredient(index)}
                                    disabled={loading}
                                >
                                    <MdDelete className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium leading-none">Instructions</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={addInstruction}
                        disabled={loading}
                    >
                        Add Step
                    </Button>
                </div>
                <div className="space-y-2">
                    {instructions.map((instruction, index) => (
                        <div key={index} className="flex gap-2">
                            <Input
                                placeholder={`Step ${index + 1}`}
                                value={instruction}
                                onChange={(e) => updateInstruction(index, e.target.value)}
                                className="flex-1"
                                disabled={loading}
                            />
                            {instructions.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeInstruction(index)}
                                    disabled={loading}
                                >
                                    <MdDelete className="h-4 w-4" />
                                </Button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <Label htmlFor="calories" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        Calories
                    </Label>
                    <Switch
                        id="ai-mode"
                        checked={!loading}
                        disabled={loading}
                        onCheckedChange={(checked) => {
                            if (!checked && recipeCalories === "") {
                                calculateRecipeCalories();
                            }
                        }}
                    />
                </div>
                <Input
                    id="calories"
                    type="number"
                    placeholder="Enter calories"
                    value={recipeCalories}
                    onChange={(e) => setRecipeCalories(e.target.value)}
                    className="w-full"
                    disabled={loading}
                />
            </div>
            <div className="flex gap-3 pt-2">
                <Button
                    onClick={calculateRecipeCalories}
                    disabled={loading || !recipe.trim()}
                    variant="outline"
                    className="flex-1"
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Calculating...
                        </>
                    ) : (
                        <>
                            <Calculator className="mr-2 h-4 w-4" />
                            Calculate
                        </>
                    )}
                </Button>
                <Button
                    onClick={saveRecipe}
                    disabled={loading || !recipeName.trim() || !recipe.trim() || !recipeCalories}
                    className="flex-1"
                >
                    {loading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Save Recipe
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};

export default RecipeInput;
