/**
 * validation.js
 * Defensive-programming helpers: assertions and input validation.
 * Used by products.js and stock.js so the rules live in one place.
 */

/**
 * Assertion helper. Throws if the condition is false.
 * Used for programmer errors (things that should never happen).
 * @param {boolean} condition
 * @param {string} message
 */
export function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

/**
 * Validate and normalise raw product form data.
 * @param {{name:string, sku:string, category:string,
 *          price:(string|number), quantity:(string|number),
 *          minimum:(string|number)}} data raw values from the form
 * @returns {{name:string, sku:string, category:string,
 *            price:number, quantity:number, minimum:number}}
 * @throws {Error} with a user-friendly message when input is invalid
 */
export function validateProductData(data) {
    assert(data !== null && typeof data === "object", "product data must be an object");

    const name = String(data.name ?? "").trim();
    const sku = String(data.sku ?? "").trim().toUpperCase();

    if (!name || !sku || !data.category) {
        throw new Error("Please fill in all required product details.");
    }

    if (!/^[A-Z0-9_-]+$/.test(sku)) {
        throw new Error("SKU may only contain letters, numbers, dash and underscore.");
    }

    const price = Number(data.price);
    const quantity = Number(data.quantity);
    const minimum = Number(data.minimum);

    if (!Number.isFinite(price) || price <= 0) {
        throw new Error("Product price must be greater than zero.");
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
        throw new Error("Quantity must be a whole number and cannot be negative.");
    }

    if (!Number.isInteger(minimum) || minimum < 0) {
        throw new Error("Minimum stock must be a whole number and cannot be negative.");
    }

    return { name, sku, category: data.category, price, quantity, minimum };
}

/**
 * Validate a stock movement quantity.
 * @param {(string|number)} value
 * @returns {number} the quantity as a positive integer
 * @throws {Error} if not a positive whole number
 */
export function validateMovementQuantity(value) {
    const quantity = Number(value);

    if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new Error("Enter a valid whole number quantity.");
    }

    return quantity;
}
