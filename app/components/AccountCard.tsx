import Link from "next/link";
import { getAccount } from "../lib/server/profile";
import { getRecipeCount } from "../lib/server/recipes";
import { getGroceriesToBuyCount } from "../lib/server/groceries";
import { DisplayNameForm } from "./DisplayNameForm";

// Profile page: who you are, a couple of numbers, and your display name.
export async function AccountCard() {
    // The three queries don't depend on each other, so run them at the same time
    const [account, recipeCount, groceryCount] = await Promise.all([
        getAccount(),
        getRecipeCount(),
        getGroceriesToBuyCount(),
    ]);

    // proxy.ts already sends logged-out visitors to /login, so this is a fallback
    if (!account) return <p>You&apos;re not logged in.</p>;

    const name = account.displayName ?? account.email ?? "You";

    return (
        <div className="flex flex-col gap-6">
            <section className="flex items-center gap-3 rounded-lg bg-surface p-4 shadow">
                <div
                    aria-hidden="true"
                    className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mustard text-2xl font-bold text-pot"
                >
                    {name.charAt(0).toUpperCase()}
                </div>
                <div className="flex min-w-0 flex-col">
                    <p className="truncate text-lg font-semibold">{name}</p>
                    {/* Don't show the email twice when there's no display name yet */}
                    {account.displayName && account.email && (
                        <p className="truncate text-sm opacity-70">{account.email}</p>
                    )}
                </div>
            </section>

            <section aria-label="Your stats" className="grid grid-cols-2 gap-3">
                <Link href="/recipes" className="flex flex-col rounded-lg bg-surface p-4 shadow">
                    <span className="text-2xl font-bold">{recipeCount ?? "–"}</span>
                    <span className="text-sm opacity-70">
                        {recipeCount === 1 ? "recipe" : "recipes"}
                    </span>
                </Link>
                <Link href="/groceries" className="flex flex-col rounded-lg bg-surface p-4 shadow">
                    <span className="text-2xl font-bold">{groceryCount ?? "–"}</span>
                    <span className="text-sm opacity-70">
                        {groceryCount === 1 ? "item" : "items"} to buy
                    </span>
                </Link>
            </section>

            {/* key: start from the saved name again after it changes */}
            <DisplayNameForm
                key={account.displayName ?? ""}
                userId={account.id}
                displayName={account.displayName}
            />
        </div>
    );
}
