from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from extensions import db
from models import Department
from utils.decorators import role_required

departments_bp = Blueprint('departments', __name__)

@departments_bp.route('', methods=['GET'])
@jwt_required()
def get_departments():
    depts = Department.query.all()
    return jsonify([d.to_dict() for d in depts])

@departments_bp.route('', methods=['POST'])
@role_required('admin', 'hr')
def create_department():
    data = request.get_json()
    if Department.query.filter_by(name=data['name']).first():
        return jsonify({'error': 'Department name already exists'}), 400
    dept = Department(name=data['name'], description=data.get('description', ''))
    db.session.add(dept)
    db.session.commit()
    return jsonify(dept.to_dict()), 201

@departments_bp.route('/<int:id>', methods=['PUT'])
@role_required('admin', 'hr')
def update_department(id):
    dept = Department.query.get_or_404(id)
    data = request.get_json()
    dept.name = data.get('name', dept.name)
    dept.description = data.get('description', dept.description)
    db.session.commit()
    return jsonify(dept.to_dict())

@departments_bp.route('/<int:id>', methods=['DELETE'])
@role_required('admin')
def delete_department(id):
    dept = Department.query.get_or_404(id)
    db.session.delete(dept)
    db.session.commit()
    return jsonify({'message': 'Department deleted'})
