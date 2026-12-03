import type { GroceryItem } from "@/app/types/groceries";
import { createClient } from "../supabase/server";

export async function getGroceries(): Promise<GroceryItem[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('grocery_items')
        .select('*')
        .order('checked')
        .order('created_at')
        .order('position');

    if (error) {
        console.error('Error fetching groceries:', error);
        return [];
    }
    return data;
}

// How many items are still to buy. `head: true` asks Supabase for just the
// count, without sending any rows. Returns null if the count couldn't be loaded.
export async function getGroceriesToBuyCount(): Promise<number | null> {
    const supabase = await createClient();
    const { count, error } = await supabase
        .from('grocery_items')
        .select('id', { count: 'exact', head: true })
        .eq('checked', false);

    if (error) {
        console.error('Error counting groceries:', error);
        return null;
    }
    return count;
}