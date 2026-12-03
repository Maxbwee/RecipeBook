'use client';
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Ingredient } from "../types/recipes";
import { addRecipeToList } from "../lib/client/groceries";
import { ShoppingCartPlus } from "lucide-react";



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
        setAdding(true);
        const itemsToListAdded = await addRecipeToList(recipeId, ingredients);
        setAdding(false);

        if (!itemsToListAdded) {
            return setError("Couldn't add the ingredients. Try again.");
        }
        setMessage(`Added ${ingredients.length} items to your grocery list`);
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