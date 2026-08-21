# Stream-Lite

A full-stack web application for video-related functionality, user authentication, subscriptions, and real-time Watch Party sessions.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel)](https://stream-lite-eight.vercel.app/)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render)](https://stream-lite-2sks.onrender.com/)
[![Database](https://img.shields.io/badge/Database-Supabase-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)

---

## ⚠️ Important Review Notice

The deployed application currently has a limitation with **email OTP delivery**.

The backend successfully generates and verifies OTPs, but production email delivery is currently affected by restrictions on the deployed email/SMTP service. Therefore, **email/password Login and Registration may not receive the OTP email**.

### Recommended Login Method

For reviewing the deployed application, please use:

- **Google Login**
- **Facebook Login**

These authentication methods allow the application to be accessed without depending on email OTP delivery.

> The OTP generation and verification functionality is implemented in the backend. The current issue is limited to production email delivery.

---

## 🌐 Live Application

### Frontend

**Stream-Lite Live Demo**

https://stream-lite-eight.vercel.app/

### Backend

**Stream-Lite API**

https://stream-lite-2sks.onrender.com/

### Backend Health Check

https://stream-lite-2sks.onrender.com/api/health

The health endpoint confirms that the production backend is running.

---

## 📌 Project Overview

Stream-Lite is a full-stack web application developed using React, Node.js, Express, PostgreSQL, and modern web technologies.

The project combines:

- User authentication
- OAuth login
- OTP-based authentication
- User profiles
- Video functionality
- Watch Party rooms
- Real-time communication
- Subscription plans
- Payment verification
- Download history
- User preferences
- Responsive UI
- Cloud deployment

The application follows a separated frontend/backend architecture.

```text
Frontend → Vercel
Backend  → Render
Database → Supabase PostgreSQL
