'use client';

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { updateDisplayName } from "../lib/client/profile";

type Props = {
    userId: string;
    displayName: string | null;
};

export function DisplayNameForm({ userId, displayName }: Props) {
    const router = useRouter();
    const saved = displayName ?? "";
    const [name, setName] = useState(saved);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Hide "Saved" after a few seconds
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(""), 3000);
        return () => clearTimeout(timer);
    }, [message]);

    const unchanged = name.trim() === saved;

    async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        setError("");
        setMessage("");
        setSaving(true);
        const ok = await updateDisplayName(userId, name);
        setSaving(false);

        if (!ok) return setError("Couldn't save your name. Try again.");
        setMessage("Saved");
        router.refresh(); // updates the account card above
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label htmlFor="display-name" className="font-semibold">Display name</label>
            <div className="flex gap-2">
                <input
                    id="display-name"
                    className="flex-1"
                    placeholder="What should we call you?"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="nickname"
                    enterKeyHint="done"
                    maxLength={50}
                />
                <button
                    type="submit"
                    disabled={saving || unchanged}
                    className="shrink-0 rounded-lg bg-mustard px-4 font-semibold text-pot disabled:opacity-50"
                >
                    {saving ? "Saving…" : "Save"}
                </button>
            </div>
            {error && <p role="alert" className="text-danger">{error}</p>}
            <p role="status" className="text-sm opacity-70 empty:hidden">{message}</p>
        </form>
    );
}
