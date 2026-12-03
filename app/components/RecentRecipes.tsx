import Link from "next/link";
import { getRecentRecipes } from "../lib/server/recipes";
import { RecipeCard } from "./RecipeCard";

// Home page: the newest few recipes, or a first-time prompt when there are none.
export async function RecentRecipes() {
    const recipes = await getRecentRecipes(4);

    if (recipes.length === 0) {
        return (
            <section className="flex flex-col items-center gap-3 rounded-lg bg-surface p-6 text-center shadow">
                <h2 className="text-lg font-semibold">Your recipe book is empty</h2>
                <p className="opacity-70">Save a favourite recipe and it will show up here.</p>
                <Link href="/recipes/new" className="rounded-lg bg-mustard px-4 py-3 font-semibold text-pot">
                    Add your first recipe
                </Link>
            </section>
        );
    }

    return (
        <>
            <section aria-labelledby="recent-recipes" className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <h2 id="recent-recipes" className="text-lg font-semibold">Recently added</h2>
                    <Link href="/recipes" className="text-sm font-semibold underline underline-offset-4">
                        See all →
                    </Link>
                </div>
                <ul className="flex flex-col gap-3">
                    {recipes.map((recipe) => (
                        <li key={recipe.id}>
                            <RecipeCard recipe={recipe} />
                        </li>
                    ))}
                </ul>
            </section>

            {/* Only shown here: the empty state above already has its own "Add your first recipe" button */}
            <Link href="/recipes/new" className="rounded-lg bg-mustard py-3 text-center font-semibold text-pot">
                + New recipe
            </Link>
        </>
    );
}
