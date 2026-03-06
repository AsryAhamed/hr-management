from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from extensions import db
from models import Employee, LeaveRequest, Payroll, Department
from datetime import date

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/summary', methods=['GET'])
@jwt_required()
def summary():
    today = date.today()
    total_employees = Employee.query.filter_by(status='Active').count()
    total_departments = Department.query.count()
    pending_leaves = LeaveRequest.query.filter_by(status='Pending').count()

    on_leave_today = LeaveRequest.query.filter(
        LeaveRequest.status == 'Approved',
        LeaveRequest.start_date <= today,
        LeaveRequest.end_date >= today
    ).count()

    current_month_payroll = db.session.query(db.func.sum(Payroll.net_salary)).filter(
        Payroll.month == today.month,
        Payroll.year == today.year
    ).scalar() or 0

    by_status = db.session.query(LeaveRequest.status, db.func.count(LeaveRequest.id))\
        .group_by(LeaveRequest.status).all()

    by_dept = db.session.query(Department.name, db.func.count(Employee.id))\
        .join(Employee, Employee.department_id == Department.id)\
        .group_by(Department.name).all()

    recent_leaves = LeaveRequest.query.order_by(LeaveRequest.applied_at.desc()).limit(5).all()

    monthly_payroll = db.session.query(Payroll.month, db.func.sum(Payroll.net_salary))\
        .filter(Payroll.year == today.year)\
        .group_by(Payroll.month).all()

    return jsonify({
        'total_employees': total_employees,
        'total_departments': total_departments,
        'pending_leaves': pending_leaves,
        'on_leave_today': on_leave_today,
        'monthly_payroll_total': round(current_month_payroll, 2),
        'leave_by_status': [{'status': s, 'count': c} for s, c in by_status],
        'employees_by_dept': [{'department': d, 'count': c} for d, c in by_dept],
        'recent_leaves': [l.to_dict() for l in recent_leaves],
        'monthly_payroll_chart': [{'month': m, 'total': round(t, 2)} for m, t in monthly_payroll]
    })
