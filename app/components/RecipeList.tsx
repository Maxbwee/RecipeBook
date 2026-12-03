import { getRecipes } from "../lib/server/recipes";
import { RecipeCard } from "./RecipeCard";


export async function RecipeList() {
    const recipes = await getRecipes();

    if (recipes.length === 0) {
        return <p className="text-center opacity-60">No recipes yet. Add your first one!</p>;
    }

    return (
        <ul className="flex flex-col gap-3">
            {recipes.map((recipe) => (
                <li key={recipe.id}>
                    <RecipeCard recipe={recipe} />
                </li>
            ))}
        </ul>
    );
}
