from datetime import date, datetime
from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Attendance, Employee, User
from app.schemas import AttendanceCreate, AttendanceOut, AttendanceUpdateRequest

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


def _resolve_employee_identity(db: Session, user: User):
    employee = db.query(Employee).filter(Employee.email == user.email).first()
    if employee:
        return employee.employee_id, f"{employee.first_name} {employee.last_name}".strip()
    return str(user.id), user.full_name


def _attendance_status(check_in: str, check_out: Optional[str] = None) -> tuple[str, bool]:
    if not check_in:
        return "Absent", False
    hour = int(check_in.split(":")[0]) if ":" in check_in else 0
    if hour >= 9:
        return "Late", True
    return "Present", False


@router.get("", response_model=List[AttendanceOut])
def list_attendance(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) in {"admin", "hr"}:
        return db.query(Attendance).order_by(Attendance.date.desc()).all()
    employee_id, employee_name = _resolve_employee_identity(db, user)
    return db.query(Attendance).filter((Attendance.employee_id == employee_id) | (Attendance.employee_name == employee_name)).order_by(Attendance.date.desc()).all()


@router.post("", response_model=AttendanceOut, status_code=status.HTTP_201_CREATED)
def create_attendance(
    payload: AttendanceCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    get_current_user_from_credentials(credentials, db)
    record = Attendance(**payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.post("/check-in", response_model=AttendanceOut, status_code=status.HTTP_201_CREATED)
def check_in(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    employee_id, employee_name = _resolve_employee_identity(db, user)
    record = db.query(Attendance).filter(Attendance.employee_id == employee_id, Attendance.date == date.today()).first()
    now = datetime.now().strftime("%H:%M")
    if record:
        record.check_in = now
        status, late = _attendance_status(now)
        record.status = status
        record.late_arrival = late
    else:
        status, late = _attendance_status(now)
        record = Attendance(employee_id=employee_id, employee_name=employee_name, date=date.today(), check_in=now, status=status, late_arrival=late)
        db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.post("/check-out")
def check_out(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    employee_id, _ = _resolve_employee_identity(db, user)
    record = db.query(Attendance).filter(Attendance.employee_id == employee_id, Attendance.date == date.today()).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No check-in found for today")
    record.check_out = datetime.now().strftime("%H:%M")
    if record.check_in:
        check_in_hour = int(record.check_in.split(":")[0]) if ":" in record.check_in else 0
        check_out_hour = int(record.check_out.split(":")[0]) if ":" in record.check_out else 0
        hours = max(0, check_out_hour - check_in_hour)
        record.overtime = f"{hours}h"
    db.commit()
    db.refresh(record)
    return record


@router.put("/{attendance_id}", response_model=AttendanceOut)
def update_attendance(
    attendance_id: int,
    payload: AttendanceUpdateRequest,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    record = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Attendance record not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(record, key, value)
    db.commit()
    db.refresh(record)
    return record
