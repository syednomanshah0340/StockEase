/**
 * stock.js
 * Stock movement business logic (stock in / stock out).
 * Kept separate from the UI so it can be unit tested.
 */

import { getProducts, saveProducts, getMovements, saveMovements } from "./storage.js";
import { validateMovementQuantity, assert } from "./validation.js";
import { MOVEMENT_TYPE } from "./constants.js";

/**
 * Record a stock-in or stock-out movement and update the product quantity.
 * If saving the movement history fails, the product change is rolled back.
 *
 * @param {{productId:string, type:"in"|"out", quantity:(string|number), note?:string}} input
 * @returns {object} the saved movement record
 * @throws {Error} on invalid input, unknown product, insufficient stock or storage failure
 */
export function recordMovement({ productId, type, quantity, note = "" }) {
    assert(Object.values(MOVEMENT_TYPE).includes(type), "movement type must be 'in' or 'out'");

    if (!productId) {
        throw new Error("Please select a product.");
    }

    const amount = validateMovementQuantity(quantity);
    const products = getProducts();
    const product = products.find(item => item.id === productId);

    if (!product) {
        throw new Error("Selected product was not found.");
    }

    if (type === MOVEMENT_TYPE.OUT && amount > product.quantity) {
        throw new Error("Not enough stock available!");
    }

    const updatedProducts = products.map(item =>
        item.id !== productId
            ? item
            : {
                ...item,
                quantity: type === MOVEMENT_TYPE.IN
                    ? item.quantity + amount
                    : item.quantity - amount
            }
    );

    const movement = {
        id: `MOV-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        productId,
        productName: product.name,
        sku: product.sku,
        type,
        quantity: amount,
        note: String(note).trim(),
        date: new Date().toISOString()
    };

    if (!saveProducts(updatedProducts)) {
        throw new Error("Could not save stock changes.");
    }

    if (!saveMovements([movement, ...getMovements()])) {
        saveProducts(products); // roll back
        throw new Error("Could not save movement history. Changes reverted.");
    }

    return movement;
}
