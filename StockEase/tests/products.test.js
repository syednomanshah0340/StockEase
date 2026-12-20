import "./setup.js";
import { resetStorage } from "./setup.js";
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
    addProduct, updateProduct, deleteProduct, getProductById,
    getStockStatus, searchProducts, getAllProducts
} from "../js/products.js";

const sample = { name: "Rice", sku: "RICE-01", category: "Grocery", price: 100, quantity: 20, minimum: 5 };

beforeEach(resetStorage);

test("addProduct saves a product with an id and timestamp", () => {
    const p = addProduct(sample);
    assert.ok(p.id.startsWith("PRD-"));
    assert.ok(p.createdAt);
    assert.equal(getAllProducts().length, 1);
});

test("addProduct rejects duplicate SKU (case-insensitive)", () => {
    addProduct(sample);
    assert.throws(() => addProduct({ ...sample, name: "Other", sku: "rice-01" }), /already exists/);
});

test("updateProduct changes fields and keeps id", () => {
    const p = addProduct(sample);
    const updated = updateProduct(p.id, { ...sample, price: 150 });
    assert.equal(updated.price, 150);
    assert.equal(updated.id, p.id);
});

test("updateProduct allows keeping own SKU but blocks another product's SKU", () => {
    const a = addProduct(sample);
    addProduct({ ...sample, name: "Oil", sku: "OIL-01" });
    assert.doesNotThrow(() => updateProduct(a.id, sample));
    assert.throws(() => updateProduct(a.id, { ...sample, sku: "OIL-01" }), /another product/);
});

test("updateProduct / deleteProduct throw for unknown id", () => {
    assert.throws(() => updateProduct("nope", sample), /not found/);
    assert.throws(() => deleteProduct("nope"), /not found/);
});

test("deleteProduct removes the product", () => {
    const p = addProduct(sample);
    deleteProduct(p.id);
    assert.equal(getProductById(p.id), null);
});

test("getStockStatus returns out / low / available", () => {
    assert.equal(getStockStatus({ quantity: 0, minimum: 5 }), "out");
    assert.equal(getStockStatus({ quantity: 5, minimum: 5 }), "low");
    assert.equal(getStockStatus({ quantity: 6, minimum: 5 }), "available");
});

test("searchProducts filters by text, category and status", () => {
    addProduct(sample);
    addProduct({ ...sample, name: "Soap", sku: "SOAP-1", category: "Household", quantity: 2 });
    assert.equal(searchProducts("soap").length, 1);
    assert.equal(searchProducts("", "Grocery").length, 1);
    assert.equal(searchProducts("", "", "low").length, 1);
    assert.equal(searchProducts().length, 2);
});

test("corrupt localStorage data does not crash reads", () => {
    localStorage.setItem("stockease_products", "{not valid json");
    assert.deepEqual(getAllProducts(), []);
});
