from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Attendance, Department, Employee, Leave, Payroll, User
from app.schemas import DashboardSummary

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


@router.get("/dashboard", response_model=DashboardSummary)
def dashboard_summary(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    role_name = _user_role_name(user)
    total_employees = db.query(Employee).count()
    active_employees = db.query(Employee).filter(Employee.employment_status == "Active").count()
    departments = db.query(Department).count()
    todays_attendance = db.query(Attendance).filter(Attendance.date == date.today()).count()
    pending_leaves = db.query(Leave).filter(Leave.status == "Pending").count()
    approved_leaves = db.query(Leave).filter(Leave.status == "Approved").count()
    rejected_leaves = db.query(Leave).filter(Leave.status == "Rejected").count()
    late_arrivals = db.query(Attendance).filter(Attendance.late_arrival.is_(True)).count()
    payroll_summary = db.query(Payroll).with_entities(Payroll.net_salary).all()
    total_salary = round(sum(item[0] for item in payroll_summary), 2)
    if role_name == "employee":
        employee = db.query(Employee).filter(Employee.email == user.email).first()
        if employee:
            personal_attendance = db.query(Attendance).filter(Attendance.employee_id == employee.employee_id).count()
            personal_leaves = db.query(Leave).filter(Leave.employee_id == employee.employee_id).count()
            return DashboardSummary(
                total_employees=total_employees,
                active_employees=active_employees,
                departments=departments,
                todays_attendance=personal_attendance,
                leave_requests=personal_leaves,
                payroll_summary=total_salary,
                pending_leaves=pending_leaves,
                approved_leaves=approved_leaves,
                rejected_leaves=rejected_leaves,
                late_arrivals=late_arrivals,
            )
    return DashboardSummary(
        total_employees=total_employees,
        active_employees=active_employees,
        departments=departments,
        todays_attendance=todays_attendance,
        leave_requests=pending_leaves,
        payroll_summary=total_salary,
        pending_leaves=pending_leaves,
        approved_leaves=approved_leaves,
        rejected_leaves=rejected_leaves,
        late_arrivals=late_arrivals,
    )


@router.get("/reports")
def reports(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    role_name = _user_role_name(user)
    if role_name == "employee":
        employee = db.query(Employee).filter(Employee.email == user.email).first()
        if employee:
            return {
                "employees": 1,
                "attendance": db.query(Attendance).filter(Attendance.employee_id == employee.employee_id).count(),
                "leaves": db.query(Leave).filter(Leave.employee_id == employee.employee_id).count(),
                "payroll": db.query(Payroll).filter(Payroll.employee_id == employee.employee_id).count(),
            }
    return {
        "employees": db.query(Employee).count(),
        "attendance": db.query(Attendance).count(),
        "leaves": db.query(Leave).count(),
        "payroll": db.query(Payroll).count(),
    }
