import "./setup.js";
import test from "node:test";
import assert from "node:assert/strict";
import { validateProductData, validateMovementQuantity } from "../js/validation.js";

const valid = { name: " Rice ", sku: "rice-01", category: "Grocery", price: "120.5", quantity: "10", minimum: "5" };

test("validateProductData trims, uppercases SKU and converts numbers", () => {
    const result = validateProductData(valid);
    assert.equal(result.name, "Rice");
    assert.equal(result.sku, "RICE-01");
    assert.equal(result.price, 120.5);
    assert.equal(result.quantity, 10);
});

test("rejects missing name, SKU or category", () => {
    assert.throws(() => validateProductData({ ...valid, name: "  " }), /required/);
    assert.throws(() => validateProductData({ ...valid, sku: "" }), /required/);
    assert.throws(() => validateProductData({ ...valid, category: "" }), /required/);
});

test("rejects SKU with invalid characters", () => {
    assert.throws(() => validateProductData({ ...valid, sku: "BAD SKU!" }), /SKU may only/);
});

test("rejects zero, negative or non-numeric price", () => {
    assert.throws(() => validateProductData({ ...valid, price: "0" }), /price/);
    assert.throws(() => validateProductData({ ...valid, price: "-5" }), /price/);
    assert.throws(() => validateProductData({ ...valid, price: "abc" }), /price/);
});

test("rejects negative or decimal quantity and minimum", () => {
    assert.throws(() => validateProductData({ ...valid, quantity: "-1" }), /Quantity/);
    assert.throws(() => validateProductData({ ...valid, quantity: "2.5" }), /Quantity/);
    assert.throws(() => validateProductData({ ...valid, minimum: "-3" }), /Minimum/);
});

test("rejects non-object input via assertion", () => {
    assert.throws(() => validateProductData(null), /Assertion failed/);
});

test("validateMovementQuantity accepts positive integers only", () => {
    assert.equal(validateMovementQuantity("7"), 7);
    assert.throws(() => validateMovementQuantity("0"));
    assert.throws(() => validateMovementQuantity("-2"));
    assert.throws(() => validateMovementQuantity("1.5"));
    assert.throws(() => validateMovementQuantity(""));
});
