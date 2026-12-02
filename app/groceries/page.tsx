import { Suspense } from "react";
import { GroceryLoader } from "../components/GroceryLoader";

export default function GroceriesPage() {
    return (
        <div className="flex flex-1 flex-col gap-4 p-4">
            <h1 className="text-2xl font-bold">Groceries</h1>
            <Suspense fallback={<p>Loading your list…</p>}>
                <GroceryLoader />
            </Suspense>
        </div>
    );
}