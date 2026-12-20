/**
 * storage.js
 * Data-access layer. The only module that touches localStorage.
 */

import { STORAGE_KEYS } from "./constants.js";

/**
 * Read and parse a JSON array from localStorage.
 * Returns an empty array if the key is missing or the data is corrupt.
 * @param {string} key
 * @returns {Array}
 */
function readData(key) {
    try {
        const data = localStorage.getItem(key);
        const parsed = data ? JSON.parse(data) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error("Storage read error:", error);
        return [];
    }
}

/**
 * Write a value to localStorage as JSON.
 * @param {string} key
 * @param {Array} value
 * @returns {boolean} true on success, false if storage failed (e.g. quota full)
 */
function writeData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Storage write error (${key}):`, error);
        return false;
    }
}

export const getProducts = () => readData(STORAGE_KEYS.products);
export const saveProducts = products => writeData(STORAGE_KEYS.products, products);
export const getMovements = () => readData(STORAGE_KEYS.movements);
export const saveMovements = movements => writeData(STORAGE_KEYS.movements, movements);
