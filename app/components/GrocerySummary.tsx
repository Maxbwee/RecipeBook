import Link from "next/link";
import { ChevronRight, ShoppingCart } from "lucide-react";
import { getGroceriesToBuyCount } from "../lib/server/groceries";

// Home page card: how many items are left to buy, one tap to the list.
export async function GrocerySummary() {
    const count = await getGroceriesToBuyCount();

    let title = "Grocery list";
    let subtitle = "Open your list";
    if (count === 0) {
        title = "Your list is empty";
        subtitle = "Add items, or add a recipe's ingredients";
    } else if (count !== null) {
        title = `${count} ${count === 1 ? "item" : "items"} to buy`;
        subtitle = "Open your grocery list";
    }

    return (
        <Link href="/groceries" className="flex items-center gap-3 rounded-lg bg-surface p-4 shadow">
            <div
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-md bg-mustard text-pot"
            >
                <ShoppingCart size={24} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
                <p className="font-semibold">{title}</p>
                <p className="text-sm opacity-70">{subtitle}</p>
            </div>
            <ChevronRight size={20} aria-hidden="true" className="shrink-0 opacity-50" />
        </Link>
    );
}
