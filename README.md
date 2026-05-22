# Odoo POS Cafe

A production-level Point of Sale system for cafes with modern UI/UX.

## Tech Stack

- **Frontend**: React + Vite, Tailwind CSS, Framer Motion
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Auth**: JWT
- **Email**: Nodemailer (Gmail SMTP)

## Setup Instructions

### Prerequisites
- Node.js (v16+)
- MongoDB (local or Atlas)
- Gmail account for email service

### Installation

1. Install all dependencies:
```bash
npm run install-all
```

2. Configure environment variables:

**Backend** (.env in /backend):
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/odoo-pos-cafe
JWT_SECRET=your_jwt_secret_key_here
EMAIL_USER=odooposcafe@gmail.com
EMAIL_PASS=izehbcuvlrzyobgx
```

**Frontend** (.env in /frontend):
```
VITE_API_URL=http://localhost:5000/api
```

3. Start the application:
```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Features

- ✅ JWT Authentication
- ✅ Multi-currency support with auto-detection
- ✅ Dark/Light mode
- ✅ Floor view & table management
- ✅ Product ordering system
- ✅ Multiple payment methods (Cash, Card, UPI)
- ✅ Email notifications
- ✅ Kitchen Display System
- ✅ Customer Display
- ✅ Reporting with charts
- ✅ Export to PDF/XLS

## Default Credentials

Email: admin@odooposcafe.com
Password: admin123

## Contact

Email: odooposcafe@gmail.com
Phone: +91 9313568334
