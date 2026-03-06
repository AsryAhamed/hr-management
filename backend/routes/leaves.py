from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import LeaveRequest, Employee, User
from utils.decorators import role_required
from datetime import datetime

leaves_bp = Blueprint('leaves', __name__)

def calc_days(start, end):
    delta = end - start
    return delta.days + 1

@leaves_bp.route('', methods=['GET'])
@jwt_required()
def get_leaves():
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    query = LeaveRequest.query

    if current_user.role == 'employee':
        query = query.filter_by(employee_id=current_user.employee_id)
    else:
        emp_id = request.args.get('employee_id')
        if emp_id:
            query = query.filter_by(employee_id=emp_id)

    status = request.args.get('status')
    leave_type = request.args.get('leave_type')
    if status:
        query = query.filter_by(status=status)
    if leave_type:
        query = query.filter_by(leave_type=leave_type)

    leaves = query.order_by(LeaveRequest.applied_at.desc()).all()
    return jsonify([l.to_dict() for l in leaves])

@leaves_bp.route('/my', methods=['GET'])
@jwt_required()
def my_leaves():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user.employee_id:
        return jsonify([])
    leaves = LeaveRequest.query.filter_by(employee_id=user.employee_id)\
        .order_by(LeaveRequest.applied_at.desc()).all()
    return jsonify([l.to_dict() for l in leaves])

@leaves_bp.route('', methods=['POST'])
@jwt_required()
def apply_leave():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()

    employee_id = data.get('employee_id') or user.employee_id
    if not employee_id:
        return jsonify({'error': 'No employee linked to this account'}), 400

    if user.role == 'employee' and employee_id != user.employee_id:
        return jsonify({'error': 'Access denied'}), 403

    start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
    end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()

    if end_date < start_date:
        return jsonify({'error': 'End date must be after start date'}), 400

    days = calc_days(start_date, end_date)

    leave = LeaveRequest(
        employee_id=employee_id,
        leave_type=data['leave_type'],
        start_date=start_date,
        end_date=end_date,
        days_count=days,
        reason=data.get('reason', '')
    )
    db.session.add(leave)
    db.session.commit()
    return jsonify(leave.to_dict()), 201

@leaves_bp.route('/<int:id>/status', methods=['PUT'])
@role_required('admin', 'hr')
def update_leave_status(id):
    current_user_id = get_jwt_identity()
    leave = LeaveRequest.query.get_or_404(id)
    data = request.get_json()
    new_status = data.get('status')

    if new_status not in ['Approved', 'Rejected']:
        return jsonify({'error': 'Invalid status'}), 400

    if new_status == 'Approved' and leave.leave_type != 'Unpaid':
        emp = Employee.query.get(leave.employee_id)
        if emp.leave_balance < leave.days_count:
            return jsonify({'error': 'Insufficient leave balance'}), 400
        emp.leave_balance -= leave.days_count

    leave.status = new_status
    leave.comments = data.get('comments', '')
    leave.approved_by = current_user_id
    db.session.commit()
    return jsonify(leave.to_dict())
