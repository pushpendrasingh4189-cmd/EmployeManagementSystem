from datetime import date
from typing import Optional

from sqlalchemy.orm import Session

from app.auth.utils import hash_password
from app.models import Attendance, Department, Employee, Leave, Notification, Payroll, Permission, Role, User


def seed_data(db: Optional[Session] = None):
    from app.database import SessionLocal

    session = db or SessionLocal()
    try:
        if not session.query(Role).count():
            admin_role = Role(name="admin", description="Administrator")
            hr_role = Role(name="hr", description="Human Resources")
            employee_role = Role(name="employee", description="Employee")
            session.add_all([admin_role, hr_role, employee_role])
            session.flush()

            session.add_all(
                [
                    Permission(name="manage_employees", role_id=admin_role.id),
                    Permission(name="manage_departments", role_id=admin_role.id),
                    Permission(name="view_reports", role_id=admin_role.id),
                    Permission(name="manage_leaves", role_id=hr_role.id),
                    Permission(name="view_attendance", role_id=hr_role.id),
                    Permission(name="view_dashboard", role_id=employee_role.id),
                ]
            )

        if not session.query(User).count():
            admin_role = session.query(Role).filter(Role.name == "admin").first()
            hr_role = session.query(Role).filter(Role.name == "hr").first()
            employee_role = session.query(Role).filter(Role.name == "employee").first()
            session.add_all(
                [
                    User(
                        email="admin@ems.com",
                        hashed_password=hash_password("Admin@123"),
                        full_name="System Administrator",
                        phone="1234567890",
                        role_id=admin_role.id,
                    ),
                    User(
                        email="hr@ems.com",
                        hashed_password=hash_password("Hr@123"),
                        full_name="HR Manager",
                        phone="1234567891",
                        role_id=hr_role.id,
                    ),
                    User(
                        email="employee@ems.com",
                        hashed_password=hash_password("Employee@123"),
                        full_name="Jane Employee",
                        phone="1234567892",
                        role_id=employee_role.id,
                    ),
                ]
            )

        if not session.query(Department).count():
            session.add_all(
                [
                    Department(name="Engineering", head_name="Alicia Stone", description="Product engineering"),
                    Department(name="HR", head_name="Mina Cruz", description="People operations"),
                    Department(name="Sales", head_name="John Miles", description="Revenue team"),
                ]
            )
            session.flush()

        if not session.query(Employee).count():
            engineering = session.query(Department).filter(Department.name == "Engineering").first()
            hr = session.query(Department).filter(Department.name == "HR").first()
            session.add_all(
                [
                    Employee(
                        employee_id="EMP-1001",
                        first_name="Maya",
                        last_name="Patel",
                        email="maya@ems.com",
                        phone="9876543210",
                        gender="Female",
                        date_of_birth=date(1993, 4, 18),
                        address="123 Main St",
                        department_id=engineering.id,
                        designation="Senior Engineer",
                        salary=120000,
                        joining_date=date(2021, 5, 1),
                        employment_status="Active",
                        emergency_contact="9876543211",
                        profile_image="",
                    ),
                    Employee(
                        employee_id="EMP-1002",
                        first_name="Leo",
                        last_name="Morgan",
                        email="leo@ems.com",
                        phone="9876543212",
                        gender="Male",
                        date_of_birth=date(1990, 8, 10),
                        address="456 Park Ave",
                        department_id=hr.id,
                        designation="HR Specialist",
                        salary=85000,
                        joining_date=date(2022, 2, 15),
                        employment_status="Active",
                        emergency_contact="9876543213",
                        profile_image="",
                    ),
                ]
            )

        if not session.query(Attendance).count():
            session.add_all(
                [
                    Attendance(employee_id="EMP-1001", employee_name="Maya Patel", date=date.today(), check_in="09:00", check_out="18:00", status="Present", late_arrival=False, overtime="1h"),
                    Attendance(employee_id="EMP-1002", employee_name="Leo Morgan", date=date.today(), check_in="09:30", check_out="17:30", status="Late", late_arrival=True, overtime="0h"),
                ]
            )

        if not session.query(Leave).count():
            session.add_all(
                [
                    Leave(employee_id="EMP-1001", employee_name="Maya Patel", leave_type="Casual Leave", start_date=date.today(), end_date=date.today(), reason="Family event", status="Pending", balance=5),
                ]
            )

        if not session.query(Payroll).count():
            session.add_all(
                [
                    Payroll(employee_id="EMP-1001", employee_name="Maya Patel", month="July", salary=120000, bonus=5000, deductions=2000, net_salary=123000),
                ]
            )

        if not session.query(Notification).count():
            session.add_all(
                [
                    Notification(title="Welcome", message="Welcome to the Employee Management System"),
                    Notification(title="Policy update", message="Leave policy updated for Q3"),
                ]
            )

        session.commit()
    finally:
        if db is None:
            session.close()
