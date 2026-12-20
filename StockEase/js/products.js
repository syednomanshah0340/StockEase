/**
 * products.js
 * Product business logic: create, read, update, delete, search.
 */

import { getProducts, saveProducts } from "./storage.js";
import { validateProductData, assert } from "./validation.js";
import { STOCK_STATUS } from "./constants.js";

/** Generate a unique product id. */
function createId() {
    return `PRD-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

/**
 * Work out the stock status of a product.
 * @param {{quantity:number, minimum:number}} product
 * @returns {"available"|"low"|"out"}
 */
export function getStockStatus(product) {
    assert(product && Number.isFinite(product.quantity), "product must have a numeric quantity");

    if (product.quantity === 0) return STOCK_STATUS.OUT;
    if (product.quantity <= product.minimum) return STOCK_STATUS.LOW;
    return STOCK_STATUS.AVAILABLE;
}

export function getAllProducts() {
    return getProducts();
}

/** True if another product (excluding `ignoreId`) already uses this SKU. */
function isDuplicateSku(products, sku, ignoreId = null) {
    return products.some(
        product => product.id !== ignoreId && product.sku.toUpperCase() === sku
    );
}

/**
 * Add a new product after validating the input.
 * @throws {Error} on invalid input, duplicate SKU or storage failure
 */
export function addProduct(productData) {
    const products = getProducts();
    const clean = validateProductData(productData);

    if (isDuplicateSku(products, clean.sku)) {
        throw new Error("This SKU already exists. Use a different SKU.");
    }

    const newProduct = {
        id: createId(),
        ...clean,
        createdAt: new Date().toISOString()
    };

    products.push(newProduct);

    if (!saveProducts(products)) {
        throw new Error("Unable to save product. Browser storage may be full.");
    }

    return newProduct;
}

/**
 * Update an existing product.
 * @throws {Error} if product not found, input invalid or SKU duplicated
 */
export function updateProduct(id, productData) {
    const products = getProducts();
    const index = products.findIndex(product => product.id === id);

    if (index === -1) {
        throw new Error("Product not found.");
    }

    const clean = validateProductData(productData);

    if (isDuplicateSku(products, clean.sku, id)) {
        throw new Error("This SKU is already used by another product.");
    }

    products[index] = { ...products[index], ...clean };

    if (!saveProducts(products)) {
        throw new Error("Unable to update product.");
    }

    return products[index];
}

/**
 * Delete a product by id.
 * @throws {Error} if the product does not exist
 */
export function deleteProduct(id) {
    const products = getProducts();
    const remaining = products.filter(product => product.id !== id);

    if (remaining.length === products.length) {
        throw new Error("Product not found.");
    }

    if (!saveProducts(remaining)) {
        throw new Error("Unable to delete product.");
    }

    return true;
}

export function getProductById(id) {
    return getProducts().find(product => product.id === id) || null;
}

/**
 * Filter products by text (name or SKU), category and stock status.
 * Empty filters match everything.
 */
export function searchProducts(searchText = "", category = "", status = "") {
    const search = searchText.trim().toLowerCase();

    return getProducts().filter(product => {
        const matchesSearch =
            product.name.toLowerCase().includes(search) ||
            product.sku.toLowerCase().includes(search);
        const matchesCategory = !category || product.category === category;
        const matchesStatus = !status || getStockStatus(product) === status;

        return matchesSearch && matchesCategory && matchesStatus;
    });
}
