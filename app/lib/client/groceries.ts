import type { GroceryItem, NewGroceryItem } from "@/app/types/groceries";
import { supabase } from "../supabase/client";
import type { Ingredient } from "@/app/types/recipes";

export async function addGroceryItem(item: NewGroceryItem): Promise<GroceryItem | null> {
    const { data, error } = await supabase
        .from('grocery_items')
        .insert(item)
        .select()
        .single();
    if (error) {
        console.error('Error adding grocery item: ', error);
        return null;
    }
    return data;
}

export async function setChecked(id: string, checked: boolean) {
    const { error } = await supabase
        .from('grocery_items')
        .update({ checked })
        .eq('id', id);
    if (error) {
        console.error('Error updating grocery items: ', error);
        return false;
    }

    return true;
}

export async function deleteGroceryItem(id: string) {
    const { error } = await supabase
        .from('grocery_items')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting grocery item', error);
        return false;
    }
    return true;
}

export async function clearChecked() {
    const { error } = await supabase
        .from('grocery_items')
        .delete()
        .eq('checked', true);

    if (error) {
        console.error('Error clearing check', error);
        return false;
    }
    return true;
}

export async function addRecipeToList(recipeId: string, ingredients: Pick<Ingredient, 'name' | 'quantity' | 'unit'>[]) {
    const rows: NewGroceryItem[] = ingredients.map((ing, i) => ({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        recipe_id: recipeId,
        position: i,
    }));
    const { error } = await supabase
        .from('grocery_items')
        .insert(rows);

    if (error) {
        console.error('Error adding recipe to list', error);
        return false;
    }

    return true;
}