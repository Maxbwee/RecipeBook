'use client';

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "../lib/supabase/client";

export function SignOutButton() {
    const router = useRouter();
    const [signingOut, setSigningOut] = useState(false);
    const [error, setError] = useState("");

    async function signOut() {
        setError("");
        setSigningOut(true);
        const { error } = await supabase.auth.signOut();

        if (error) {
            setSigningOut(false);
            return setError("Couldn't sign out. Check your connection and try again.");
        }
        router.push('/login');
        router.refresh();
    }

    return (
        <>
            {error && <p role="alert" className="text-danger">{error}</p>}
            {/* Outlined, not red: signing out isn't destructive */}
            <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="w-full rounded-lg border border-field-border px-4 py-3 font-semibold disabled:opacity-50"
            >
                {signingOut ? "Signing out…" : "Sign out"}
            </button>
        </>
    );
}
