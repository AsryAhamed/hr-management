from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import Employee, User, Department
from utils.decorators import role_required
from datetime import datetime

employees_bp = Blueprint('employees', __name__)

@employees_bp.route('', methods=['GET'])
@jwt_required()
def get_employees():
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    query = Employee.query

    search = request.args.get('search', '')
    department = request.args.get('department', '')
    status = request.args.get('status', '')

    if current_user.role == 'employee':
        query = query.filter_by(id=current_user.employee_id)
    else:
        if search:
            query = query.filter(
                db.or_(
                    Employee.first_name.ilike(f'%{search}%'),
                    Employee.last_name.ilike(f'%{search}%'),
                    Employee.email.ilike(f'%{search}%'),
                    Employee.employee_code.ilike(f'%{search}%')
                )
            )
        if department:
            dept = Department.query.filter_by(name=department).first()
            if dept:
                query = query.filter_by(department_id=dept.id)
        if status:
            query = query.filter_by(status=status)

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'employees': [e.to_dict() for e in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page
    })

@employees_bp.route('/<int:id>', methods=['GET'])
@jwt_required()
def get_employee(id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    emp = Employee.query.get_or_404(id)
    if current_user.role == 'employee' and current_user.employee_id != id:
        return jsonify({'error': 'Access denied'}), 403
    return jsonify(emp.to_dict())

@employees_bp.route('', methods=['POST'])
@role_required('admin', 'hr')
def create_employee():
    data = request.get_json()
    if Employee.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    if Employee.query.filter_by(employee_code=data['employee_code']).first():
        return jsonify({'error': 'Employee code already exists'}), 400

    joining_date = None
    if data.get('joining_date'):
        joining_date = datetime.strptime(data['joining_date'], '%Y-%m-%d').date()

    emp = Employee(
        employee_code=data['employee_code'],
        first_name=data['first_name'],
        last_name=data['last_name'],
        email=data['email'],
        phone=data.get('phone'),
        department_id=data.get('department_id'),
        designation=data.get('designation'),
        joining_date=joining_date,
        basic_salary=data.get('basic_salary', 0),
        leave_balance=data.get('leave_balance', 20),
        status=data.get('status', 'Active')
    )
    db.session.add(emp)
    db.session.commit()
    return jsonify(emp.to_dict()), 201

@employees_bp.route('/<int:id>', methods=['PUT'])
@role_required('admin', 'hr')
def update_employee(id):
    emp = Employee.query.get_or_404(id)
    data = request.get_json()

    joining_date = emp.joining_date
    if data.get('joining_date'):
        joining_date = datetime.strptime(data['joining_date'], '%Y-%m-%d').date()

    emp.first_name = data.get('first_name', emp.first_name)
    emp.last_name = data.get('last_name', emp.last_name)
    emp.email = data.get('email', emp.email)
    emp.phone = data.get('phone', emp.phone)
    emp.department_id = data.get('department_id', emp.department_id)
    emp.designation = data.get('designation', emp.designation)
    emp.joining_date = joining_date
    emp.basic_salary = data.get('basic_salary', emp.basic_salary)
    emp.leave_balance = data.get('leave_balance', emp.leave_balance)
    emp.status = data.get('status', emp.status)
    db.session.commit()
    return jsonify(emp.to_dict())

@employees_bp.route('/<int:id>', methods=['DELETE'])
@role_required('admin')
def delete_employee(id):
    emp = Employee.query.get_or_404(id)
    db.session.delete(emp)
    db.session.commit()
    return jsonify({'message': 'Employee deleted'})
