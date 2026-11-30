# 🧶 Loop Loving – Handmade Crochet E-Commerce Platform

Loop Loving is a full-stack e-commerce platform designed for handmade crochet products, providing customers with a seamless shopping experience and administrators with an efficient order management system.

The platform focuses on combining a premium shopping experience with secure payment processing and efficient backend management.

## ✨ Features

- **Product Catalog:** Browse handmade crochet products with detailed product information.
- **Shopping Cart:** Add, remove, and manage products before checkout.
- **Secure Checkout:** Complete orders through a structured checkout process.
- **Online Payments:** Razorpay payment gateway integration with server-side payment verification.
- **Cash on Delivery:** Alternative COD payment option.
- **Admin Dashboard:** Manage products, orders, and customer information.
- **Authentication:** Secure user authentication and protected routes.
- **Order Management:** Track order details and payment statuses.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Payment Gateway | Razorpay |
| Authentication | JWT |
| Deployment | Render |

*Adjust the technology list to match the actual implementation.*

## 📁 Project Structure

```text
LoopLoving/
│
├── loop-loving-frontend/
│   ├── index.html
│   ├── css/
│   ├── js/
│   └── assets/
│
├── loop-loving-backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
│
└── README.md
```

*The structure above is illustrative; actual folders may differ.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd LoopLoving
```

### 2. Backend Setup

```bash
cd loop-loving-backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

Start the backend:

```bash
npm run dev
```

Use the actual start script defined in your backend `package.json`.

### 3. Frontend Setup

Open the frontend folder and run it using your configured local development server or browser, depending on the project setup.

## 💳 Payment Integration

Loop Loving integrates Razorpay to support online payments.

The payment workflow includes:

1. Creating a payment order through the backend.
2. Opening the Razorpay Checkout interface.
3. Verifying payment signatures on the server.
4. Updating payment and order statuses.
5. Supporting Cash on Delivery as an alternative payment method.

## 🔐 Security

- Environment variables for sensitive credentials.
- Server-side validation of order amounts.
- Secure payment signature verification.
- Protected API endpoints.
- Authentication and authorization for restricted operations.

## 🚀 Future Improvements

- Integration with delivery partners for shipment tracking.
- Automated order notifications.
- Customer reviews and ratings.
- Advanced sales analytics in the admin dashboard.

## 👨‍💻 Developer

**Jay Rathore**

B.Tech – Computer Science Engineering (AI)

- GitHub: https://github.com/mailjayrathore

---

⭐ If you find this project interesting, consider giving it a star!
