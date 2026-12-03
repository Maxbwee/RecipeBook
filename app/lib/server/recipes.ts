import { createClient } from "../supabase/server";
import type { RecipeListItem, RecipeWithIngredients } from "../../types/recipes";

export async function getRecipes(): Promise<RecipeListItem[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('recipes')
        .select('*, recipe_ingredients(count)')
        .order('position')
        .order('created_at', { ascending: false });
    if (error) {
        console.error('Error fetching recipes: ', error);
        return [];
    }
    return data;
}

// Newest first, for the home page. Ignores the custom `position` order on purpose.
export async function getRecentRecipes(limit: number): Promise<RecipeListItem[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('recipes')
        .select('*, recipe_ingredients(count)')
        .order('created_at', { ascending: false })
        .limit(limit);
    if (error) {
        console.error('Error fetching recent recipes: ', error);
        return [];
    }
    return data;
}

// Number of recipes, without loading them. Null if the count couldn't be loaded.
export async function getRecipeCount(): Promise<number | null> {
    const supabase = await createClient();
    const { count, error } = await supabase
        .from('recipes')
        .select('id', { count: 'exact', head: true });
    if (error) {
        console.error('Error counting recipes: ', error);
        return null;
    }
    return count;
}

export async function getRecipe(id: string): Promise<RecipeWithIngredients | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('recipes')
        .select('*, recipe_ingredients(*)')
        .eq('id', id)
        .order('position', { referencedTable: 'recipe_ingredients' })
        .maybeSingle();
    if (error) {
        console.error('Error fetching recipe: ', error);
        return null;
    }
    return data;
}
