from flask import Flask
from config import Config
from extensions import db, jwt, cors
from routes import auth_bp, employees_bp, leaves_bp, payroll_bp, departments_bp, dashboard_bp
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(employees_bp, url_prefix='/api/employees')
    app.register_blueprint(leaves_bp, url_prefix='/api/leaves')
    app.register_blueprint(payroll_bp, url_prefix='/api/payroll')
    app.register_blueprint(departments_bp, url_prefix='/api/departments')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    with app.app_context():
        db.create_all()

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, port=5000)
