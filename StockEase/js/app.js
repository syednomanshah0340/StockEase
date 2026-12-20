
/**
 * app.js
 * UI layer: handles DOM events and rendering.
 * Business logic lives in products.js, stock.js and reports.js.
 */

import { getProducts, getMovements } from "./storage.js";
import { recordMovement } from "./stock.js";
import { STATUS_LABELS, MOVEMENT_TYPE } from "./constants.js";

import {
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getStockStatus,
    searchProducts
} from "./products.js";

import {
    getInventorySummary,
    getCategorySummary,
    getMovementSummary,
    exportInventoryCSV
} from "./reports.js";

// DOM ELEMENTS
const $ = selector => document.querySelector(selector);

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");

let toastTimer;

// HELPERS
function money(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showToast(message, type = "success") {
    const toast = $("#toast");

    toast.textContent = message;
    toast.style.background = type === "error" ? "#b91c1c" : "#166534";
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

// NAVIGATION
function showPage(pageName) {
    const page = document.getElementById(pageName);

    if (!page) return;

    pages.forEach(section => section.classList.remove("active"));

    navLinks.forEach(link => link.classList.remove("active"));

    page.classList.add("active");

    const activeLink = document.querySelector(
        `.nav-link[data-page="${pageName}"]`
    );

    if (activeLink) activeLink.classList.add("active");

    const titles = {
        dashboard: "Dashboard",
        products: "Products",
        stock: "Stock Movement",
        reports: "Reports"
    };

    $("#page-title").textContent = titles[pageName];

    renderAll();
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.goto);
    });
});

// PRODUCT MODAL
function openModal(product = null) {
    $("#product-form").reset();
    $("#edit-id").value = "";

    if (product) {
        $("#modal-title").textContent = "Edit Product";

        $("#edit-id").value = product.id;
        $("#product-name").value = product.name;
        $("#product-sku").value = product.sku;
        $("#product-category").value = product.category;
        $("#product-price").value = product.price;
        $("#product-quantity").value = product.quantity;
        $("#product-minimum").value = product.minimum;
    } else {
        $("#modal-title").textContent = "Add New Product";
        $("#product-minimum").value = 5;
    }

    $("#product-modal").hidden = false;
    $("#product-name").focus();
}

function closeModal() {
    $("#product-modal").hidden = true;
    $("#product-form").reset();
}

$("#add-product-btn").addEventListener("click", () => openModal());

$("#products-add-btn").addEventListener("click", () => openModal());

$("#close-modal").addEventListener("click", closeModal);

$("#cancel-modal").addEventListener("click", closeModal);

$("#product-modal").addEventListener("click", event => {
    if (event.target === $("#product-modal")) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !$("#product-modal").hidden) {
        closeModal();
    }
});

// ADD OR UPDATE PRODUCT
$("#product-form").addEventListener("submit", event => {
    event.preventDefault();

    const productData = {
        name: $("#product-name").value,
        sku: $("#product-sku").value,
        category: $("#product-category").value,
        price: $("#product-price").value,
        quantity: $("#product-quantity").value,
        minimum: $("#product-minimum").value
    };

    const editId = $("#edit-id").value;

    try {
        if (editId) {
            updateProduct(editId, productData);
            showToast("Product updated successfully!");
        } else {
            addProduct(productData);
            showToast("New product added successfully!");
        }

        closeModal();
        renderAll();

    } catch (error) {
        showToast(error.message, "error");
    }
});

// PRODUCT TABLE
function renderProducts() {
    const search = $("#product-search").value;
    const category = $("#category-filter").value;
    const status = $("#status-filter").value;

    const products = searchProducts(search, category, status);

    const tbody = $("#products-table");

    tbody.innerHTML = products.map(product => {
        const stockStatus = getStockStatus(product);


        return `
            <tr>
                <td>${escapeHTML(product.sku)}</td>
                <td><strong>${escapeHTML(product.name)}</strong></td>
                <td>${escapeHTML(product.category)}</td>
                <td>${money(product.price)}</td>
                <td>${product.quantity}</td>
                <td>
                    <span class="status ${stockStatus}">
                        ${STATUS_LABELS[stockStatus]}
                    </span>
                </td>
                <td>
                    <button class="action-btn edit-btn"
                        data-action="edit"
                        data-id="${escapeHTML(product.id)}">
                        Edit
                    </button>
                    <button class="action-btn delete-btn"
                        data-action="delete"
                        data-id="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    $("#products-empty").hidden = products.length > 0;
}

$("#product-search").addEventListener("input", renderProducts);

$("#category-filter").addEventListener("change", renderProducts);

$("#status-filter").addEventListener("change", renderProducts);

// EDIT AND DELETE
$("#products-table").addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    try {
        if (action === "edit") {
            const product = getProductById(id);

            if (!product) {
                throw new Error("Product not found.");
            }

            openModal(product);
        }

        if (action === "delete") {
            const product = getProductById(id);

            if (!product) {
                throw new Error("Product not found.");
            }

            const confirmed = confirm(
                `Are you sure you want to delete "${product.name}"?`
            );

            if (!confirmed) return;

            deleteProduct(id);

            showToast("Product deleted successfully!");
            renderAll();
        }

    } catch (error) {
        showToast(error.message, "error");
    }
});

// DASHBOARD
function renderDashboard() {
    const summary = getInventorySummary();
    const products = getProducts();

    $("#total-products").textContent = summary.totalProducts;
    $("#total-units").textContent = summary.totalUnits;
    // Items needing restock = low stock + out of stock (matches the alert list)
    $("#low-stock").textContent = summary.lowStock + summary.outOfStock;
    $("#inventory-value").textContent = money(summary.inventoryValue);

    const recentProducts = [...products].reverse().slice(0, 5);

    $("#recent-products").innerHTML = recentProducts.map(product => {
        const status = getStockStatus(product);


        return `
            <tr>
                <td><strong>${escapeHTML(product.name)}</strong></td>
                <td>${escapeHTML(product.category)}</td>
                <td>${product.quantity}</td>
                <td>
                    <span class="status ${status}">
                        ${STATUS_LABELS[status]}
                    </span>
                </td>
            </tr>
        `;
    }).join("");

    if (!recentProducts.length) {
        $("#recent-products").innerHTML = `
            <tr><td colspan="4">No products added yet.</td></tr>
        `;
    }

    const lowProducts = products.filter(
        product => getStockStatus(product) === "low" ||
                   getStockStatus(product) === "out"
    );

    $("#low-stock-list").innerHTML = lowProducts.length
        ? lowProducts.map(product => `
            <div class="alert-item">
                <div>
                    <strong>${escapeHTML(product.name)}</strong>
                    <small>${escapeHTML(product.sku)}</small>
                </div>
                <span class="alert-quantity">
                    ${product.quantity} left
                </span>
            </div>
        `).join("")
        : `<div class="empty-state">All products have sufficient stock.</div>`;
}

// STOCK MOVEMENT
function renderMovementOptions() {
    const products = getProducts();
    const select = $("#movement-product");
    const currentValue = select.value;

    select.innerHTML = `
        <option value="">Choose product</option>
        ${products.map(product => `
            <option value="${escapeHTML(product.id)}">
                ${escapeHTML(product.name)} (${escapeHTML(product.sku)})
            </option>
        `).join("")}
    `;

    if (products.some(product => product.id === currentValue)) {
        select.value = currentValue;
    }
}

$("#stock-form").addEventListener("submit", event => {
    event.preventDefault();

    try {
        const type = $("#movement-type").value;

        recordMovement({
            productId: $("#movement-product").value,
            type,
            quantity: $("#movement-quantity").value,
            note: $("#movement-note").value
        });

        $("#stock-form").reset();

        showToast(
            type === MOVEMENT_TYPE.IN
                ? "Stock received successfully!"
                : "Stock issued successfully!"
        );

        renderAll();
    } catch (error) {
        showToast(error.message, "error");
    }
});

function renderMovements() {
    const movements = getMovements();

    $("#movement-table").innerHTML = movements.map(item => `
        <tr>
            <td>${new Date(item.date).toLocaleString()}</td>
            <td>${escapeHTML(item.productName)}</td>
            <td>
                <span class="status ${item.type === MOVEMENT_TYPE.IN ? "available" : "low"}">
                    ${item.type === MOVEMENT_TYPE.IN ? "Stock In" : "Stock Out"}
                </span>
            </td>
            <td>${item.quantity}</td>
            <td>${escapeHTML(item.note || "—")}</td>
        </tr>
    `).join("");

    if (!movements.length) {
        $("#movement-table").innerHTML = `
            <tr><td colspan="5">No stock movements recorded.</td></tr>
        `;
    }
}

// REPORTS
function renderReports() {
    const summary = getInventorySummary();
    const movement = getMovementSummary();
    const categories = getCategorySummary();

    $("#report-stats").innerHTML = `
        <div class="report-box">
            <span>Total Products</span>
            <h2>${summary.totalProducts}</h2>
        </div>
        <div class="report-box">
            <span>Stock Received</span>
            <h2>${movement.stockIn}</h2>
        </div>
        <div class="report-box">
            <span>Stock Issued</span>
            <h2>${movement.stockOut}</h2>
        </div>
    `;

    $("#category-summary").innerHTML = categories.length
        ? categories.map(category => `
            <div class="category-row">
                <strong>${escapeHTML(category.name)}</strong>
                <span>${category.products} products · ${category.units} units · ${money(category.value)}</span>
            </div>
        `).join("")
        : `<p class="empty-state">No category data available.</p>`;

    $("#stock-summary").innerHTML = `
        <div class="stock-row">
            <span>Available Stock</span>
            <strong>${summary.totalUnits} units</strong>
        </div>
        <div class="stock-row">
            <span>Low Stock Products</span>
            <strong>${summary.lowStock}</strong>
        </div>
        <div class="stock-row">
            <span>Out of Stock Products</span>
            <strong>${summary.outOfStock}</strong>
        </div>
        <div class="stock-row">
            <span>Total Inventory Value</span>
            <strong>${money(summary.inventoryValue)}</strong>
        </div>
    `;
}

// CSV EXPORT
$("#export-btn").addEventListener("click", () => {
    try {
        exportInventoryCSV();
        showToast("Inventory CSV exported!");
    } catch (error) {
        showToast("Could not export inventory.", "error");
        console.error(error);
    }
});

// RENDER EVERYTHING
function renderAll() {
    renderDashboard();
    renderProducts();
    renderMovementOptions();
    renderMovements();
    renderReports();
}

// DATE
$("#current-date").textContent = new Date().toLocaleDateString(
    "en-PK",
    {
        day: "numeric",
        month: "short",
        year: "numeric"
    }
);

// INITIALIZE
renderAll();
