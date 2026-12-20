# StockEase – Inventory Management System

StockEase is a lightweight web-based inventory management application for small shops and stores.
It replaces paper registers and scattered spreadsheets with one simple dashboard that tracks products,
stock levels, stock movements and basic reports.

> Course project – Software Construction and Development 
> Sindh Madressatul Islam University, Karachi

**Group members:** _[SYED NOMAN SHAH – BSE-24F-032]_, _[KHIZER NAEEM – BSE-25F-103]_, _[HUSSAIN RAZA – BSE-24F-009]_
**Instructor:** Mahnoor

## Problem it solves
Small businesses often track stock by hand, which causes wrong counts, duplicate entries,
forgotten re-orders and no history of what came in or went out. StockEase keeps all of this in one place
and warns the owner when a product is running low.

## Features
- Dashboard with totals, inventory value, recent products and low-stock alerts
- Add, edit, delete products (name, SKU, category, price, quantity, minimum stock)
- Search and filter by name/SKU, category and stock status
- Stock In / Stock Out with a notes field and complete movement history
- Reports: inventory summary, category summary, stock received vs. issued
- Export inventory to CSV (opens in Excel)
- Input validation and friendly error messages (toast notifications)
- Data saved in the browser (`localStorage`) – no server or database needed

## Tech stack
| Item | Used |
|------|------|
| Language | JavaScript (ES6 modules), HTML5, CSS3 |
| Storage | Browser `localStorage` (Web Storage API) |
| Export | `Blob` / `URL.createObjectURL` browser APIs |
| Testing | Node.js built-in test runner (`node:test`, `node:assert`) |
| Version control | Git + GitHub |

No external runtime libraries are used.

## Project structure
```
StockEase/
├── index.html          # page layout (all screens)
├── css/style.css       # styling
├── js/
│   ├── app.js          # UI layer: events and rendering
│   ├── products.js     # product CRUD, search, stock status
│   ├── stock.js        # stock in / out logic with rollback
│   ├── reports.js      # summaries and CSV export
│   ├── validation.js   # assertions and input validation
│   ├── storage.js      # localStorage data-access layer
│   └── constants.js    # shared constants and labels
├── tests/              # unit tests
├── docs/screenshots/   # application screenshots
├── package.json
└── README.md
```

## How to run
The app uses ES modules, so it must be opened through a local web server (double-clicking `index.html` will be blocked by the browser).

**Option 1 – Python (no install needed)**
```bash
cd StockEase
python3 -m http.server 8000
# open http://localhost:8000
```

**Option 2 – VS Code:** install the *Live Server* extension, right-click `index.html` → *Open with Live Server*.

## How to run the tests
Requires Node.js 18 or newer (no `npm install` needed).
```bash
npm test
```
21 unit tests cover validation, product CRUD, duplicate SKU, stock in/out, insufficient stock,
corrupt storage data and report calculations.

## Software construction practices applied
- **Coding standards:** meaningful names, consistent formatting, JSDoc comments on every exported function
- **Modularity / abstraction:** UI, business logic, validation and storage are separate modules
- **Defensive programming:** input validation, `assert()` helper, `try/catch` around storage, rollback if saving fails
- **Reusable components:** shared `validateProductData`, `STATUS_LABELS`, `escapeHTML`, `showToast`
- **Refactoring:** duplicated validation (add/update) and duplicated stock logic moved out of the UI
- **Testing and debugging:** unit tests plus bug fixes documented in the project report
- **Security:** user text is escaped before being inserted into HTML (prevents XSS)

## Acknowledgements
Built with standard browser APIs only. Fonts and icons are system/Unicode characters.
