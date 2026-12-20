/**
 * constants.js
 * Shared constants so labels and keys are defined in exactly one place.
 */

export const STORAGE_KEYS = Object.freeze({
    products: "stockease_products",
    movements: "stockease_movements"
});

export const STOCK_STATUS = Object.freeze({
    AVAILABLE: "available",
    LOW: "low",
    OUT: "out"
});

export const STATUS_LABELS = Object.freeze({
    [STOCK_STATUS.AVAILABLE]: "Available",
    [STOCK_STATUS.LOW]: "Low Stock",
    [STOCK_STATUS.OUT]: "Out of Stock"
});

export const MOVEMENT_TYPE = Object.freeze({
    IN: "in",
    OUT: "out"
});
