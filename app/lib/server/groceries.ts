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