from extensions import db
from datetime import datetime

class Payroll(db.Model):
    __tablename__ = 'payrolls'

    id = db.Column(db.Integer, primary_key=True)
    employee_id = db.Column(db.Integer, db.ForeignKey('employees.id'), nullable=False)
    month = db.Column(db.Integer, nullable=False)
    year = db.Column(db.Integer, nullable=False)
    basic_salary = db.Column(db.Float, default=0.0)
    allowances = db.Column(db.Float, default=0.0)
    bonus = db.Column(db.Float, default=0.0)
    deductions = db.Column(db.Float, default=0.0)
    unpaid_leave_deduction = db.Column(db.Float, default=0.0)
    tax = db.Column(db.Float, default=0.0)
    net_salary = db.Column(db.Float, default=0.0)
    generated_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'employee_name': f"{self.employee.first_name} {self.employee.last_name}" if self.employee else None,
            'employee_code': self.employee.employee_code if self.employee else None,
            'department': self.employee.dept.name if self.employee and self.employee.dept else None,
            'month': self.month,
            'year': self.year,
            'basic_salary': self.basic_salary,
            'allowances': self.allowances,
            'bonus': self.bonus,
            'deductions': self.deductions,
            'unpaid_leave_deduction': self.unpaid_leave_deduction,
            'tax': self.tax,
            'net_salary': self.net_salary,
            'generated_at': self.generated_at.isoformat()
        }
