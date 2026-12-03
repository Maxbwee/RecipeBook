import { supabase } from "../supabase/client";

// Saves the display name. An empty name is stored as null.
// Returns false if the save failed or no profile row was found.
export async function updateDisplayName(userId: string, displayName: string) {
    const { data, error } = await supabase
        .from('profiles')
        .update({ display_name: displayName.trim() || null })
        .eq('id', userId)
        .select('id') // without this, updating 0 rows still counts as success
        .maybeSingle();

    if (error || !data) {
        console.error('Error updating display name: ', error ?? 'profile not found');
        return false;
    }
    return true;
}
