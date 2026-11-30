
# 🧶 Loop Loving

### Handmade Crochet Creations, Made with Love ❤️

Loop Loving is a full-stack crochet e-commerce platform designed to bring beautiful, handmade crochet products to customers through a seamless online shopping experience.

From handcrafted keychains and bags to home decor and customized gifts, Loop Loving provides a premium shopping experience with a warm, elegant interface.

---

## 🌸 Website Preview

### 🏠 Homepage
![Loop Loving Homepage](assets/screenshots/homepage.png)

### 🛍️ Shop Page
![Loop Loving Shop Page](assets/screenshots/shop-page.png)

---

## ✨ Features

### 👤 Customer Features
- Browse handmade crochet products.
- Search products by name.
- Filter products by category and price.
- Sort products according to relevance and price.
- View detailed product information.
- Add products to shopping cart.
- Secure user authentication.
- Place orders online.
- Cash on Delivery (COD) option.
- Razorpay payment integration.
- Track order status.

### 🔐 Admin Features
- Admin authentication.
- Manage products and inventory.
- Add, update and delete products.
- Manage customer orders.
- Update order statuses.
- Admin dashboard for store management.

### 🎨 UI/UX Features
- Premium handmade-inspired design.
- Responsive product grid.
- Elegant typography and color palette.
- Product-focused layouts.
- Smooth shopping experience.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive UI |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| Razorpay | Online payment integration |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
loop-loving/
│
├── loop-loving-frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── loop-loving-backend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── assets/
│   └── screenshots/
│       ├── homepage.png
│       └── shop-page.png
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/mailjayrathore/loop-loving.git
```

```bash
cd loop-loving
```

### 2. Setup Backend

```bash
cd loop-loving-backend
npm install
```

Create a `.env` file in the backend directory.

Configure the environment variables required by your application:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd loop-loving-frontend
npm install
```

Configure frontend environment variables as required by your application.

Start the frontend:

```bash
npm run dev
```

---

## 🔒 Security

- JWT-based authentication.
- Protected admin routes.
- Environment variables for sensitive credentials.
- Backend-side payment verification.
- Secure database connectivity.
- Server-side validation and authorization.

---

## 🚀 Future Enhancements

- Integration with delivery partners such as Shiprocket.
- Real-time shipment tracking.
- Order confirmation emails.
- Advanced inventory management.
- Customer reviews and ratings.
- Wishlist functionality.

---

## 👨‍💻 Developer

**Jay Rathore**

B.Tech Computer Science Engineering (AI)

- GitHub: [@mailjayrathore](https://github.com/mailjayrathore)

---

### ❤️ Made with creativity and code.
