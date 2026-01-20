# 🚛 Gate Booking System

The Gate Booking System is a critical logistics utility designed to manage vehicle traffic at warehouse or facility entry points. It transitions from an unregulated arrival model to a structured 30-minute allocation system, ensuring yard efficiency and reducing wait times.

## 🛠️ Tech Stack

- **Frontend:** React (Vite), CSS3 (Custom responsive grid)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Tools:** Concurrently (to run the full stack with one command), Axios, Date-fns

---

## ⚙️ Prerequisites

Before running the project, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally or via Atlas URL)

---

## 📥 Installation Guide

This project uses a **Monorepo** structure. Follow these steps to set it up from scratch.

Root (Global scripts):

npm install
Server (Backend):

cd server
npm install
cd ..
Client (Frontend):

cd client
npm install
cd .. 3. Environment Setup
Create a .env file in the server/ directory:

# server/.env

MONGO_URI=mongodb://localhost:27017/gate_booking_db
PORT=5000
▶️ Running the Application
We use concurrently to run both the Backend API and the React Frontend with a single command.

In the root directory, run:

npm run dev
Frontend: Open http://localhost:5173 in your browser.

Backend: Running on http://localhost:5000.

Project Structure-

gate-booking-system/
├── package.json # Root scripts (starts both apps)
├── client/ # React Frontend
│ ├── src/
│ │ ├── App.jsx # Main grid/list logic
│ │ ├── BookingModal.jsx # Form & Validation logic
│ │ └── App.css # Custom styling
│ └── vite.config.js
└── server/ # Node/Express Backend
├── models/
│ └── Booking.js # MongoDB Schema
├── routes/
│ └── bookings.js # API Routes & Logic
└── index.js # Server entry point

```

```
