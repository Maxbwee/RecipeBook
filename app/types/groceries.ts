export type GroceryItem = {
    id: string;
    user_id: string;
    name: string;
    quantity: number | null;
    unit: string | null;
    checked: boolean;
    recipe_id: string | null;
    position: number;
    created_at: string;
};


export type NewGroceryItem = Pick<GroceryItem, 'name'> &
    Partial<Pick<GroceryItem, 'quantity' | 'unit' | 'recipe_id' | 'position'>>;