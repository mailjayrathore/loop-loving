# Loop Loving – handmade crochet storefront

Static storefront for Loop Loving (bags, keychains, Kanha Ji dresses, home decor, custom gifts).
Plain HTML/CSS/JS – no build step.

## Run locally
Open `index.html` in a browser, or serve the folder:

    npx serve .          # or: python3 -m http.server 8000

## Structure
    index.html          page shell
    css/style.css       all styles
    js/photos.js        product photo map (key -> images/<key>.webp)
    js/app.js           catalogue, cart, checkout, tracking, demo admin
    js/api-layer.js     backend connection (off until a URL is set)
    images/             real product photos (lossless WebP)
    dev/mock-server.js  throwaway API for trying the live-mode flow (no dependencies)

## Demo mode vs live mode
By default `LL_API_URL` in `js/api-layer.js` is empty, so the site is a **browser-only demo**:
orders, stock and payments are stored in the visitor's localStorage. Nothing real is charged or shipped.
The demo admin (password in `js/app.js`) only edits that browser's own data – **do not rely on it for a real shop.**

Set `LL_API_URL` to your deployed backend (e.g. `https://your-api.onrender.com`) to switch to live mode:
prices/stock come from the server, checkout creates real orders (COD or Razorpay), and the demo admin is hidden.

### API the storefront expects
| Method | Path | Notes |
|---|---|---|
| GET | `/api/products` | `{products:[{id,name,price,stock,mrp?}]}` – ids match `SEED` in `js/app.js` |
| POST | `/api/orders` | body `{customer:{name,phone,email},address,pincode,paymentMethod:'COD'|'ONLINE',items:[{productId,variant,note,quantity}]}` → `{order}` (+ `razorpay:{keyId,orderId,amount,currency}` for ONLINE). Server computes all prices. |
| POST | `/api/payments/verify` | `{orderId,razorpay_order_id,razorpay_payment_id,razorpay_signature}` → `{order}` |
| GET | `/api/orders/track?id=&phone=` | `{order:{id,total,status,paymentMethod,history,items,shipment?}}`; 404 if id/phone don't match |

The backend must also allow your site's origin via CORS.

### Try live mode locally
    node dev/mock-server.js        # fake API on :8799
    # then set LL_API_URL='http://localhost:8799' and open the site

## Changing products
Catalogue, prices and stock placeholders are in `SEED` in `js/app.js` (prices/stock were invented – check them).
Add a photo: put `images/<key>.webp`, add `<key>:"images/<key>.webp"` in `js/photos.js`, and reference `ph:['<key>']` on the product.
Photo background fill is configured in `PHM` in `js/photos.js`.

## Contact
WhatsApp +91 82188 74448 · rajputjay2509@gmail.com
