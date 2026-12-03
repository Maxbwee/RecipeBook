'use client';
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Ingredient } from "../types/recipes";
import { addRecipeToList } from "../lib/client/groceries";
import { ShoppingCartPlus } from "lucide-react";



const items = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

// e.g. "Added 3 items. Updated 2 items already on your list."
function describeResult(added: number, merged: number) {
    const parts = [];
    if (added > 0) parts.push(`Added ${items(added)} to your grocery list.`);
    if (merged > 0) parts.push(`Updated ${items(merged)} already on your list.`);
    return parts.join(" ");
}

type Props = {
    recipeId: string;
    ingredients: Pick<Ingredient, 'name' | 'quantity' | 'unit'>[];
};

export function RecipeToGroceryButton({ recipeId, ingredients }: Props) {
    const router = useRouter();
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(() => setMessage(""), 3000);
        return () => clearTimeout(timer);
    }, [message]);
    
    const handleAddToGroceries = async () => {
        setError("");
        // Clear first: setting the exact same text again wouldn't count as a
        // change, so the message wouldn't reappear or restart its timer.
        setMessage("");
        setAdding(true);
        const result = await addRecipeToList(recipeId, ingredients);
        setAdding(false);

        if (!result) {
            return setError("Couldn't add the ingredients. Try again.");
        }
        setMessage(describeResult(result.added, result.merged));
        router.refresh();
    }

    return (
        <>
            {error && <p role="alert" className="text-danger">{error}</p>}
            {<p role="status">{message}</p>}
            <button onClick={handleAddToGroceries} disabled={adding}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-mustard py-3 font-semibold text-pot disabled:opacity-50">
                {adding ? "Adding…" : "Add to grocery list"}
                <ShoppingCartPlus size={20} />
            </button>
        </>

    )



}