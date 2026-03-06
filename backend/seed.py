from app import create_app
from extensions import db
from models import User, Employee, Department, LeaveRequest, Payroll
from datetime import date

app = create_app()

with app.app_context():
    db.drop_all()
    db.create_all()

    # Departments
    depts = [
        Department(name='Engineering', description='Software & Hardware Engineering'),
        Department(name='Human Resources', description='HR & People Operations'),
        Department(name='Finance', description='Finance & Accounting'),
        Department(name='Marketing', description='Marketing & Growth'),
        Department(name='Operations', description='Business Operations'),
    ]
    for d in depts:
        db.session.add(d)
    db.session.commit()

    # Employees
    employees = [
        Employee(employee_code='EMP001', first_name='Alice', last_name='Johnson',
                 email='alice@company.com', phone='555-0101', department_id=1,
                 designation='Senior Engineer', joining_date=date(2021, 3, 15),
                 basic_salary=8000, leave_balance=18, status='Active'),
        Employee(employee_code='EMP002', first_name='Bob', last_name='Smith',
                 email='bob@company.com', phone='555-0102', department_id=2,
                 designation='HR Manager', joining_date=date(2020, 6, 1),
                 basic_salary=7000, leave_balance=20, status='Active'),
        Employee(employee_code='EMP003', first_name='Carol', last_name='White',
                 email='carol@company.com', phone='555-0103', department_id=3,
                 designation='Finance Analyst', joining_date=date(2022, 1, 10),
                 basic_salary=6500, leave_balance=15, status='Active'),
        Employee(employee_code='EMP004', first_name='David', last_name='Brown',
                 email='david@company.com', phone='555-0104', department_id=4,
                 designation='Marketing Lead', joining_date=date(2021, 8, 20),
                 basic_salary=7200, leave_balance=20, status='Active'),
        Employee(employee_code='EMP005', first_name='Eva', last_name='Davis',
                 email='eva@company.com', phone='555-0105', department_id=1,
                 designation='Junior Engineer', joining_date=date(2023, 2, 14),
                 basic_salary=5000, leave_balance=20, status='Active'),
    ]
    for e in employees:
        db.session.add(e)
    db.session.commit()

    # Users
    admin = User(name='Admin User', email='admin@company.com', role='admin')
    admin.set_password('admin123')
    db.session.add(admin)

    hr_user = User(name='Bob Smith', email='hr@company.com', role='hr', employee_id=2)
    hr_user.set_password('hr123')
    db.session.add(hr_user)

    emp_user = User(name='Alice Johnson', email='alice@company.com', role='employee', employee_id=1)
    emp_user.set_password('emp123')
    db.session.add(emp_user)
    db.session.commit()

    # Leave Requests
    leaves = [
        LeaveRequest(employee_id=1, leave_type='Annual', start_date=date(2024, 12, 23),
                     end_date=date(2024, 12, 27), days_count=5, reason='Holiday vacation', status='Approved'),
        LeaveRequest(employee_id=3, leave_type='Sick', start_date=date(2025, 1, 6),
                     end_date=date(2025, 1, 7), days_count=2, reason='Fever', status='Approved'),
        LeaveRequest(employee_id=4, leave_type='Casual', start_date=date(2025, 1, 20),
                     end_date=date(2025, 1, 20), days_count=1, reason='Personal work', status='Pending'),
        LeaveRequest(employee_id=5, leave_type='Annual', start_date=date(2025, 2, 10),
                     end_date=date(2025, 2, 14), days_count=5, reason='Family event', status='Pending'),
    ]
    for l in leaves:
        db.session.add(l)
    db.session.commit()

    # Payrolls
    for emp in employees:
        for month in [10, 11, 12]:
            p = Payroll(
                employee_id=emp.id, month=month, year=2024,
                basic_salary=emp.basic_salary,
                allowances=round(emp.basic_salary * 0.2, 2),
                bonus=0,
                deductions=round(emp.basic_salary * 0.05, 2),
                unpaid_leave_deduction=0,
                tax=round(emp.basic_salary * 0.1, 2),
                net_salary=round(emp.basic_salary + emp.basic_salary * 0.2
                                  - emp.basic_salary * 0.05 - emp.basic_salary * 0.1, 2)
            )
            db.session.add(p)
    db.session.commit()

    print("\n✅ Database seeded successfully!")
    print("\nTest Accounts:")
    print("  Admin    → admin@company.com  / admin123")
    print("  HR       → hr@company.com     / hr123")
    print("  Employee → alice@company.com  / emp123\n")
