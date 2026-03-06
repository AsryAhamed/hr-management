# HR Management System

A full-stack HR Management System built with Flask (backend) and React + Vite + Tailwind (frontend).

## Features
- JWT Authentication with role-based access (Admin, HR, Employee)
- Employee management (CRUD, search, filter, pagination)
- Leave management (apply, approve/reject, balance tracking)
- Payroll simulation (generate individual or bulk, printable payslip)
- Department management
- Dashboard with charts (Recharts)
- Employee self-service portal

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts
- **Backend:** Python Flask, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-CORS
- **Database:** SQLite

---

## Setup Instructions

### Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
python seed.py      # Creates DB and inserts sample data
python app.py       # Starts server on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev         # Starts on http://localhost:5173
```

---

## Test Accounts

| Role     | Email                 | Password  |
|----------|-----------------------|-----------|
| Admin    | admin@company.com     | admin123  |
| HR       | hr@company.com        | hr123     |
| Employee | alice@company.com     | emp123    |

---

## Project Structure

```
hr-management/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── extensions.py
│   ├── seed.py
│   ├── requirements.txt
│   ├── models/
│   │   ├── user.py
│   │   ├── employee.py
│   │   ├── department.py
│   │   ├── leave_request.py
│   │   └── payroll.py
│   ├── routes/
│   │   ├── auth.py
│   │   ├── employees.py
│   │   ├── leaves.py
│   │   ├── payroll.py
│   │   ├── departments.py
│   │   └── dashboard.py
│   └── utils/
│       └── decorators.py
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        └── pages/
```
