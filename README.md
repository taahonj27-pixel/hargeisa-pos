# Hargeisa POS — Point of Sale

A small, fast point-of-sale web app for a shop in Hargeisa. It runs entirely in the browser with no build step and no external dependencies — just open `index.html` and start selling.

**Author:** Abdifatax Omer Aden, Hargeisa

## Features

- **Product grid** — sample shop products priced in USD (drinks, groceries, dairy, bakery, snacks, household goods, and phone credit). Tap a product to add it to the cart.
- **Add new products** — a simple form (name, price in USD, category) adds products to the grid. Products are saved in `localStorage`, so they are still there when the page is reopened.
- **Cart** — increase or decrease quantities with `+` / `−`, remove individual items, or clear the whole cart. Subtotal and total update instantly.
- **Cash & change** — enter the cash received and the change due is calculated automatically. Checkout is blocked with a clear message if the cash received is less than the total.
- **Checkout & receipt** — completing a sale shows a receipt in a modal with every line item, subtotal, total, cash received, and change. The receipt area is printable (use the **Print Receipt** button), and the cart clears ready for the next customer.
- **Sales history** — every completed sale is stored in `localStorage`. The header always shows the total number of sales and total revenue.
- **Clean, responsive UI** — modern emerald/teal theme with a two-column layout (products on the left, current sale on the right) that stacks into a single column on phones and small screens.

## How to Run

No installation is required.

1. Open `index.html` in any modern web browser (double-click the file), **or**
2. Serve the folder with a simple local server, for example:

   ```bash
   cd hargeisa-pos
   python3 -m http.server 8000
   ```

   Then visit `http://localhost:8000` in your browser.

## How to Use

1. Tap products in the grid to add them to the current sale.
2. Adjust quantities with `+` / `−`, or remove an item with `✕`.
3. Enter the **Cash Received** to see the **Change** due.
4. Press **Checkout** to record the sale and view the receipt.
5. Print the receipt if needed, then press **Done** for the next customer.
6. Use the **Add New Product** form to grow the catalogue; new products persist between visits.

## Project Structure

| File         | Purpose                                              |
| ------------ | ---------------------------------------------------- |
| `index.html` | Page structure: product grid, cart, receipt modal    |
| `style.css`  | Emerald/teal theme, responsive two-column layout, print styles for the receipt |
| `app.js`     | All application logic: products, cart, payment, checkout, sales history |
| `README.md`  | This document                                        |

## Data Storage

All data lives in the browser's `localStorage` — nothing is sent to a server:

- `hargeisa-pos-products` — the product catalogue (seeded with sample products on first run)
- `hargeisa-pos-sales` — the history of completed sales (items, totals, cash, change, timestamp)

Clearing the browser's site data resets the catalogue to the samples and empties the sales history.

## Notes

- Prices are in **USD**.
- There is no tax calculation; subtotal and total are the same.
- If no cash amount is entered at checkout, the sale is recorded as paid in full with $0.00 change.

## Author

**Abdifatax Omer Aden** — Hargeisa
