# Expense Tracker

Full-stack expense tracking app built with React and Node.js for Exercise 2.

## How to Run Locally

### Step 1 - Run Backend
Open terminal 1 and type:

cd server
npm install
npm run dev

Backend runs on http://localhost:5000

### Step 2 - Run Frontend
Open terminal 2 and type:

cd client
npm install
npm run dev

Frontend runs on http://localhost:5173

Open browser at http://localhost:5173

## Tech Stack
- React + Vite
- React Router DOM
- Axios
- Recharts
- React Hot Toast
- Lucide React
- CSS Modules
- Node.js
- Express.js
- better-sqlite3 (SQLite)
- dotenv
- nodemon

## Features
- Add expense with amount, category, date, note
- Edit and delete expenses
- Filter by category and date range
- Monthly summary dashboard
- Category pie chart
- Budget tracking per category
- Over budget warnings
- Indian Rupee currency formatting

## API Endpoints

### Expenses
- GET /api/expenses - get all expenses
- GET /api/expenses/:id - get one expense
- POST /api/expenses - create expense
- PUT /api/expenses/:id - update expense
- DELETE /api/expenses/:id - delete expense
- GET /api/expenses/summary/monthly - get monthly summary

### Budgets
- GET /api/budgets - get all budgets
- POST /api/budgets - create or update budget
- DELETE /api/budgets/:category - delete budget

## Project Structure

expense-tracker/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── src/
│   │   ├── routes/
│   │   ├── database.js
│   │   └── index.js
│   └── package.json
├── .gitignore
└── README.md

## Next Steps
- CSV export for expenses
- Deploy frontend to Vercel
- Deploy backend to Render
- Add authentication for multiple users
- Better mobile responsiveness