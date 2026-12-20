import "./setup.js";
import { resetStorage } from "./setup.js";
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { addProduct, getProductById } from "../js/products.js";
import { recordMovement } from "../js/stock.js";
import { getMovements } from "../js/storage.js";
import { getInventorySummary, getCategorySummary, getMovementSummary } from "../js/reports.js";

let product;

beforeEach(() => {
    resetStorage();
    product = addProduct({ name: "Rice", sku: "RICE-01", category: "Grocery", price: 100, quantity: 10, minimum: 3 });
});

test("stock in increases quantity and logs a movement", () => {
    recordMovement({ productId: product.id, type: "in", quantity: "5", note: "delivery" });
    assert.equal(getProductById(product.id).quantity, 15);
    assert.equal(getMovements().length, 1);
    assert.equal(getMovements()[0].note, "delivery");
});

test("stock out decreases quantity", () => {
    recordMovement({ productId: product.id, type: "out", quantity: 4 });
    assert.equal(getProductById(product.id).quantity, 6);
});

test("stock out above available quantity is rejected and nothing changes", () => {
    assert.throws(() => recordMovement({ productId: product.id, type: "out", quantity: 11 }), /Not enough stock/);
    assert.equal(getProductById(product.id).quantity, 10);
    assert.equal(getMovements().length, 0);
});

test("invalid inputs are rejected", () => {
    assert.throws(() => recordMovement({ productId: "", type: "in", quantity: 1 }), /select a product/);
    assert.throws(() => recordMovement({ productId: product.id, type: "in", quantity: 0 }), /whole number/);
    assert.throws(() => recordMovement({ productId: "missing", type: "in", quantity: 1 }), /not found/);
    assert.throws(() => recordMovement({ productId: product.id, type: "bad", quantity: 1 }), /Assertion failed/);
});

test("reports calculate inventory, category and movement totals", () => {
    addProduct({ name: "Soap", sku: "SOAP-1", category: "Household", price: 50, quantity: 0, minimum: 2 });
    recordMovement({ productId: product.id, type: "in", quantity: 5 });
    recordMovement({ productId: product.id, type: "out", quantity: 2 });

    const summary = getInventorySummary();
    assert.equal(summary.totalProducts, 2);
    assert.equal(summary.totalUnits, 13);
    assert.equal(summary.outOfStock, 1);
    assert.equal(summary.inventoryValue, 1300);

    assert.equal(getCategorySummary().length, 2);
    assert.deepEqual(getMovementSummary(), { totalMovements: 2, stockIn: 5, stockOut: 2 });
});
