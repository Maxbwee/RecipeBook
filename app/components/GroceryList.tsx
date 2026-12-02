'use client';

import { useState } from "react";
import type { GroceryItem } from "../types/groceries";
import { addGroceryItem, clearChecked, deleteGroceryItem, setChecked } from "../lib/client/groceries";
import { X } from "lucide-react";
import { ConfirmDialog } from "./ConfirmDialog";


function amount(item: GroceryItem) {
    return [item.quantity, item.unit].filter((v) => v != null && v !== "").join(" ");
}

export function GroceryList({ items }: { items: GroceryItem[] }) {
    const [list, setList] = useState(items);
    const [newName, setNewName] = useState("");
    const [newQuantity, setNewQuantity] = useState("");
    const [newUnit, setNewUnit] = useState("");
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState("");
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [clearing, setClearing] = useState(false);

    const toBuy = list.filter((i) => !i.checked);
    const done = list.filter((i) => i.checked);

    async function handleAdd(e: React.SyntheticEvent<HTMLFormElement>) {
        e.preventDefault();
        const name = newName.trim();
        if (!name) return;

        // Amount is optional. Accept "0,5" as well as "0.5".
        const quantityText = newQuantity.trim().replace(",", ".");
        const quantity = quantityText ? Number(quantityText) : null;
        if (quantity !== null && (Number.isNaN(quantity) || quantity < 0)) {
            return setError("Quantity must be a number, e.g. 800 or 0.5");
        }

        setAdding(true);
        setError("");
        const item = await addGroceryItem({
            name,
            quantity,
            unit: newUnit.trim() || null,
        });
        setAdding(false);

        if (!item) return setError("Couldn't add that item. Try again.");
        setList((l) => [...l, item]);
        setNewName("");
        setNewQuantity("");
        setNewUnit("");
    }

    async function handleToggle(item: GroceryItem) {
        const checked = !item.checked;
        setError("");
        setList((l) => l.map((i) => (i.id === item.id ? { ...i, checked } : i)));

        const ok = await setChecked(item.id, checked);
        if (!ok) {
            setList((l) => l.map((i) => (i.id === item.id ? { ...i, checked: item.checked } : i)));
            setError(`Couldn't update "${item.name}". Check your connection.`);
        }
    }

    async function handleDelete(item: GroceryItem) {
        setError("");
        const before = list;
        setList((l) => l.filter((i) => i.id !== item.id));

        const ok = await deleteGroceryItem(item.id);
        if (!ok) {
            setList(before);
            setError(`Couldn't remove "${item.name}". Try again.`);
        }
    }

    async function handleClear() {
        setClearing(true);
        setError("");
        const ok = await clearChecked();
        setClearing(false);
        setConfirmOpen(false);

        if (!ok) return setError("Couldn't clear ticked items. Try again.");
        setList((l) => l.filter((i) => !i.checked));
    }

    function renderItem(item: GroceryItem) {
        return (
            <li key={item.id} className="flex items-center gap-2 rounded-lg bg-surface pr-2 shadow-sm">
                {/* The whole label is the tap target, not just the small box */}
                <label className="flex flex-1 cursor-pointer items-center gap-3 px-3 py-3">
                    <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleToggle(item)}
                        className="size-6 shrink-0 accent-mustard"
                    />
                    {/* Name first so it's easy to scan in the shop: "Chicken – 800 g" */}
                    <span className={item.checked ? "line-through opacity-50" : ""}>
                        {item.name}
                        {amount(item) && <span className="opacity-70"> – {amount(item)}</span>}
                    </span>
                </label>
                <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Remove ${item.name}`}
                    className="shrink-0 p-2 opacity-50"
                >
                    <X size={18} aria-hidden="true" />
                </button>
            </li>
        );
    }
    return (
        <div className="flex flex-col gap-4">
            {/* Row 1: name + Add. Row 2: optional amount, so quick adds
                like "milk" only need the name. */}
            <form onSubmit={handleAdd} className="flex flex-col gap-2">
                <div className="flex gap-2">
                    <input
                        className="flex-1"
                        placeholder="Add an item, e.g. chicken"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        enterKeyHint="done"
                        aria-label="Item name"
                    />
                    <button
                        type="submit"
                        disabled={adding || !newName.trim()}
                        className="shrink-0 rounded-lg bg-mustard px-4 font-semibold text-pot disabled:opacity-50"
                    >
                        {adding ? "Adding…" : "Add"}
                    </button>
                </div>
                <div className="flex gap-2">
                    <input
                        className="w-24"
                        inputMode="decimal"
                        placeholder="Qty"
                        value={newQuantity}
                        onChange={(e) => setNewQuantity(e.target.value)}
                        enterKeyHint="done"
                        aria-label="Quantity (optional)"
                    />
                    <input
                        className="w-28"
                        placeholder="Unit, e.g. g"
                        value={newUnit}
                        onChange={(e) => setNewUnit(e.target.value)}
                        enterKeyHint="done"
                        aria-label="Unit (optional)"
                    />
                </div>
            </form>

            {error && <p role="alert" className="text-danger">{error}</p>}

            {list.length === 0 ? (
                <p className="text-center opacity-60">Your list is empty. Add something above!</p>
            ) : (
                <>
                    <ul className="flex flex-col gap-2">{toBuy.map(renderItem)}</ul>

                    {done.length > 0 && (
                        <section className="flex flex-col gap-2">
                            <div className="flex items-center justify-between">
                                <h2 className="font-semibold opacity-70">Done ({done.length})</h2>
                                <button
                                    type="button"
                                    onClick={() => setConfirmOpen(true)}
                                    className="text-sm font-semibold text-danger"
                                >
                                    Clear ticked
                                </button>
                            </div>
                            <ul className="flex flex-col gap-2">{done.map(renderItem)}</ul>
                        </section>
                    )}
                </>
            )}
            <ConfirmDialog
                open={confirmOpen}
                title="Clear ticked items?"
                message={`${done.length} ticked ${done.length === 1 ? "item" : "items"} will be removed from your list.`}
                confirmLabel={clearing ? "Clearing…" : "Clear"}
                busy={clearing}
                onConfirm={handleClear}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}