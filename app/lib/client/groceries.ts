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

// Two items count as the same thing when name and unit match, ignoring
// case and spaces: "Onion " + "onion" merge, but "200 g flour" and
// "1 cup flour" stay separate because the amounts can't be added up.
function mergeKey(name: string, unit: string | null) {
    return `${name.trim().toLowerCase()}|${(unit ?? "").trim().toLowerCase()}`;
}

// Adds two optional amounts. Rounds so 0.1 + 0.2 shows as 0.3, not 0.30000000000000004.
function addQuantities(a: number | null, b: number | null) {
    if (a === null) return b;
    if (b === null) return a;
    return Math.round((a + b) * 100) / 100;
}

export async function addRecipeToList(recipeId: string, ingredients: Pick<Ingredient, 'name' | 'quantity' | 'unit'>[]) {
    // 1. Load what's still on the list. Ticked items are left alone: they're
    //    already in the basket, so a new recipe should add a fresh row.
    const { data: existing, error: loadError } = await supabase
        .from('grocery_items')
        .select('id, name, unit, quantity')
        .eq('checked', false);

    if (loadError) {
        console.error('Error loading grocery list', loadError);
        return null;
    }

    const onList = new Map(existing.map((item) => [mergeKey(item.name, item.unit), item]));

    // 2. Sort each ingredient into "add to an existing row" or "new row".
    //    Both are Maps keyed the same way, so a recipe that lists salt twice
    //    also ends up as one row.
    const updates = new Map<string, { id: string; quantity: number | null }>();
    const inserts = new Map<string, NewGroceryItem>();

    ingredients.forEach((ing) => {
        const key = mergeKey(ing.name, ing.unit);
        const match = onList.get(key);

        if (match) {
            const current = updates.get(key)?.quantity ?? match.quantity;
            updates.set(key, { id: match.id, quantity: addQuantities(current, ing.quantity) });
        } else {
            const pending = inserts.get(key);
            inserts.set(key, {
                name: ing.name.trim(),
                quantity: addQuantities(pending?.quantity ?? null, ing.quantity),
                unit: ing.unit?.trim() || null,
                recipe_id: recipeId,
                position: pending?.position ?? inserts.size,
            });
        }
    });

    // 3. Save. Each update is its own request, so send them all at once.
    const results = await Promise.all([
        ...[...updates.values()].map(({ id, quantity }) =>
            supabase.from('grocery_items').update({ quantity }).eq('id', id)
        ),
        inserts.size > 0
            ? supabase.from('grocery_items').insert([...inserts.values()])
            : Promise.resolve({ error: null }),
    ]);

    const failed = results.find((r) => r.error);
    if (failed) {
        console.error('Error adding recipe to list', failed.error);
        return null;
    }

    // Counts let the button say what actually happened
    return { added: inserts.size, merged: updates.size };
}