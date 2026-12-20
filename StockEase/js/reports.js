
import { getProducts, getMovements } from "./storage.js";
import { getStockStatus } from "./products.js";

export function getInventorySummary() {
    const products = getProducts();

    const totalProducts = products.length;

    const totalUnits = products.reduce(
        (total, product) => total + product.quantity, 0
    );

    const lowStock = products.filter(
        product => getStockStatus(product) === "low"
    ).length;

    const outOfStock = products.filter(
        product => getStockStatus(product) === "out"
    ).length;

    const inventoryValue = products.reduce(
        (total, product) => total + product.price * product.quantity, 0
    );

    return {
        totalProducts,
        totalUnits,
        lowStock,
        outOfStock,
        inventoryValue
    };
}

export function getCategorySummary() {
    const products = getProducts();
    const categories = {};

    products.forEach(product => {
        if (!categories[product.category]) {
            categories[product.category] = {
                products: 0,
                units: 0,
                value: 0
            };
        }

        categories[product.category].products++;
        categories[product.category].units += product.quantity;
        categories[product.category].value +=
            product.price * product.quantity;
    });

    return Object.entries(categories).map(([name, data]) => ({
        name,
        ...data
    }));
}

export function getMovementSummary() {
    const movements = getMovements();

    const stockIn = movements
        .filter(item => item.type === "in")
        .reduce((total, item) => total + item.quantity, 0);

    const stockOut = movements
        .filter(item => item.type === "out")
        .reduce((total, item) => total + item.quantity, 0);

    return {
        totalMovements: movements.length,
        stockIn,
        stockOut
    };
}

function escapeCSV(value) {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
}

export function exportInventoryCSV() {
    const products = getProducts();

    const headers = [
        "SKU",
        "Product Name",
        "Category",
        "Unit Price",
        "Quantity",
        "Minimum Stock",
        "Stock Status",
        "Total Value"
    ];

    const rows = products.map(product => [
        product.sku,
        product.name,
        product.category,
        product.price,
        product.quantity,
        product.minimum,
        getStockStatus(product),
        product.price * product.quantity
    ]);

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `StockEase_Inventory_${new Date()
        .toISOString().slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}
