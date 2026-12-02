import { getGroceries } from "../lib/server/groceries";
import { GroceryList } from "./GroceryList";


export async function GroceryLoader() {
    const items = await getGroceries();


    const key = items.map((i) => `${i.id}:${i.checked}`).join("|");

    return <GroceryList key={key} items={items} />;
}