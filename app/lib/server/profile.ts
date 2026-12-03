import { createClient } from "../supabase/server";

export type Account = {
    id: string;
    email: string | null;
    displayName: string | null;
};

// The logged-in user's id and email (from their login token) plus their
// display name (from the profiles table). Null if no one is logged in.
export async function getAccount(): Promise<Account | null> {
    const supabase = await createClient();
    const { data: auth } = await supabase.auth.getClaims();
    const claims = auth?.claims;
    if (!claims) return null;

    const { data: profile, error } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', claims.sub)
        .maybeSingle();

    if (error) {
        console.error('Error fetching profile: ', error);
    }

    return {
        id: claims.sub,
        email: claims.email ?? null,
        displayName: profile?.display_name ?? null,
    };
}
