from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Payroll, Employee, LeaveRequest, User
from utils.decorators import role_required

payroll_bp = Blueprint('payroll', __name__)

def calculate_payroll(emp, month, year, allowances=0, bonus=0, deductions=0):
    unpaid_days = 0
    unpaid_leaves = LeaveRequest.query.filter_by(
        employee_id=emp.id, leave_type='Unpaid', status='Approved'
    ).all()

    for leave in unpaid_leaves:
        if leave.start_date.month == month and leave.start_date.year == year:
            unpaid_days += leave.days_count

    daily_rate = emp.basic_salary / 26
    unpaid_deduction = round(daily_rate * unpaid_days, 2)

    gross = emp.basic_salary + allowances + bonus
    taxable = gross - deductions
    tax = round(max(taxable * 0.1, 0), 2)
    net = max(round(gross - deductions - tax - unpaid_deduction, 2), 0)

    return {
        'basic_salary': emp.basic_salary,
        'allowances': allowances,
        'bonus': bonus,
        'deductions': deductions,
        'unpaid_leave_deduction': unpaid_deduction,
        'tax': tax,
        'net_salary': net
    }

@payroll_bp.route('', methods=['GET'])
@jwt_required()
def get_payrolls():
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    query = Payroll.query

    if current_user.role == 'employee':
        query = query.filter_by(employee_id=current_user.employee_id)
    else:
        emp_id = request.args.get('employee_id')
        month = request.args.get('month')
        year = request.args.get('year')
        if emp_id:
            query = query.filter_by(employee_id=emp_id)
        if month:
            query = query.filter_by(month=int(month))
        if year:
            query = query.filter_by(year=int(year))

    payrolls = query.order_by(Payroll.year.desc(), Payroll.month.desc()).all()
    return jsonify([p.to_dict() for p in payrolls])

@payroll_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_payroll(id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    p = Payroll.query.get_or_404(id)
    if current_user.role == 'employee' and p.employee_id != current_user.employee_id:
        return jsonify({'error': 'Access denied'}), 403
    return jsonify(p.to_dict())

@payroll_bp.route('/generate', methods=['POST'])
@role_required('admin', 'hr')
def generate_payroll():
    data = request.get_json()
    emp = Employee.query.get_or_404(data['employee_id'])
    month = int(data['month'])
    year = int(data['year'])

    existing = Payroll.query.filter_by(employee_id=emp.id, month=month, year=year).first()
    if existing:
        db.session.delete(existing)

    calc = calculate_payroll(
        emp, month, year,
        allowances=float(data.get('allowances', 0)),
        bonus=float(data.get('bonus', 0)),
        deductions=float(data.get('deductions', 0))
    )

    payroll = Payroll(employee_id=emp.id, month=month, year=year, **calc)
    db.session.add(payroll)
    db.session.commit()
    return jsonify(payroll.to_dict()), 201

@payroll_bp.route('/generate-all', methods=['POST'])
@role_required('admin', 'hr')
def generate_all_payroll():
    data = request.get_json()
    month = int(data['month'])
    year = int(data['year'])
    employees = Employee.query.filter_by(status='Active').all()
    results = []

    for emp in employees:
        existing = Payroll.query.filter_by(employee_id=emp.id, month=month, year=year).first()
        if existing:
            db.session.delete(existing)
        calc = calculate_payroll(emp, month, year)
        payroll = Payroll(employee_id=emp.id, month=month, year=year, **calc)
        db.session.add(payroll)
        results.append(payroll)

    db.session.commit()
    return jsonify([p.to_dict() for p in results]), 201
