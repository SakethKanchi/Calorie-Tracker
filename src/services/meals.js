import { supabase } from '../supabaseClient';

export const MEALS_PER_PAGE = 10;

export function fetchMealsForDate(userId, date, page) {
    const start = page * MEALS_PER_PAGE;
    return supabase.from('meals').select('*')
        .eq('user_id', userId).eq('date', date)
        .order('timestamp', { ascending: false })
        .range(start, start + MEALS_PER_PAGE - 1);
}

export function deleteStoredMeal(userId, mealId) {
    return supabase.from('meals').delete().eq('id', mealId).eq('user_id', userId);
}

export function updateStoredMeal(userId, mealId, description, calories) {
    return supabase.from('meals').update({ description, calories })
        .eq('id', mealId).eq('user_id', userId).select().single();
}

export function fetchMealSettings(userId) {
    return supabase.from('user_settings').select('calorie_goal, openai_key')
        .eq('user_id', userId).maybeSingle();
}

export const getMealSession = () => supabase.auth.getSession();
export const insertMeal = meal => supabase.from('meals').insert(meal).select().single();
export const insertRecipe = recipe => supabase.from('recipes').insert(recipe).select().single();
