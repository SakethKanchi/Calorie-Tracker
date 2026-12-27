import toast from "react-hot-toast";

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const estimateCalories = async (description, retryCount = 0) => {
    const openaiKey = localStorage.getItem("openai_key");
    if (!openaiKey) {
        toast.error("OpenAI API key not found", {
            description: "Please add your API key in Settings"
        });
        return null;
    }

    // Validate API key format
    if (!openaiKey.startsWith("sk-")) {
        toast.error("Invalid OpenAI API key", {
            description: "Your API key should start with 'sk-'. Please update it in Settings."
        });
        return null;
    }

    const loadingToast = toast.loading("Connecting to OpenAI...");

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${openaiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: `Estimate calories in: ${description}` }],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error("OpenAI error:", response.status);

            // Handle rate limiting
            if (response.status === 429) {
                if (retryCount < 3) {
                    const backoffTime = Math.pow(2, retryCount) * 1000; // Exponential backoff
                    toast.dismiss(loadingToast);
                    const retryToast = toast.loading(`Rate limit reached. Retrying in ${backoffTime / 1000}s...`);
                    await sleep(backoffTime);
                    toast.dismiss(retryToast);
                    return estimateCalories(description, retryCount + 1);
                } else {
                    toast.dismiss(loadingToast);
                    toast.error("Rate limit reached", {
                        description: "Please wait a few minutes before trying again."
                    });
                    return null;
                }
            }

            if (response.status === 401) {
                toast.dismiss(loadingToast);
                toast.error("Invalid API key", {
                    description: "Please check your API key in Settings and make sure it's correct."
                });
                return null;
            }

            toast.dismiss(loadingToast);
            toast.error("OpenAI error", {
                description: errorData.error?.message || "Failed to estimate calories"
            });
            return null;
        }

        const data = await response.json();
        const aiResponse = data.choices[0].message.content;

        // Extract number from AI output (e.g., "This meal has about 650 calories.")
        const match = aiResponse.match(/(\d+)\s*(kcal|calories)?/i);
        const estimatedCalories = match ? parseInt(match[1]) : 0;

        if (estimatedCalories === 0) {
            toast.dismiss(loadingToast);
            toast.error("Could not estimate calories", {
                description: "Please try describing your meal more specifically."
            });
            return null;
        }

        toast.dismiss(loadingToast);
        toast.success("Calories estimated!", {
            description: `${estimatedCalories} kcal for your meal.`
        });

        return estimatedCalories;
    } catch (e) {
        console.error("Error fetching calories:", e);
        toast.dismiss(loadingToast);
        toast.error("Failed to estimate calories", {
            description: "Please check your internet connection and try again."
        });
        return null;
    }
};

export const estimateRecipeCalories = async (recipe) => {
    const openaiKey = localStorage.getItem("openai_key");
    if (!openaiKey) {
        toast.error("OpenAI API key not found", {
            description: "Please add your API key in Settings"
        });
        return null;
    }

    if (!recipe.trim()) {
        toast.error("Recipe is required", {
            description: "Please enter your recipe ingredients and instructions."
        });
        return null;
    }

    const loadingToast = toast.loading("Calculating recipe calories...");

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${openaiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [{
                    role: "user",
                    content: `Calculate the total calories for this recipe. Consider all ingredients and their quantities:\n\n${recipe}`
                }],
                temperature: 0.7,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            toast.dismiss(loadingToast);
            toast.error("Failed to calculate calories", {
                description: errorData.error?.message || "Please try again"
            });
            return null;
        }

        const data = await response.json();
        const aiResponse = data.choices[0].message.content;
        const match = aiResponse.match(/(\d+)\s*(kcal|calories)?/i);
        const estimatedCalories = match ? parseInt(match[1]) : 0;

        if (estimatedCalories === 0) {
            toast.dismiss(loadingToast);
            toast.error("Could not calculate calories", {
                description: "Please provide more specific ingredient quantities."
            });
            return null;
        }

        toast.dismiss(loadingToast);
        toast.success("Calories calculated!", {
            description: `${estimatedCalories} kcal for your recipe.`
        });

        return estimatedCalories;
    } catch (e) {
        console.error("Error calculating calories:", e);
        toast.dismiss(loadingToast);
        toast.error("Failed to calculate calories", {
            description: "Please check your internet connection and try again."
        });
        return null;
    }
};
