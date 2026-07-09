from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Employee, Leave, User
from app.schemas import LeaveCreate, LeaveDecisionRequest, LeaveOut

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


def _resolve_employee_identity(db: Session, user: User):
    employee = db.query(Employee).filter(Employee.email == user.email).first()
    if employee:
        return employee.employee_id, f"{employee.first_name} {employee.last_name}".strip()
    return str(user.id), user.full_name


@router.get("", response_model=List[LeaveOut])
def list_leaves(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    role_name = _user_role_name(user)
    if role_name in {"admin", "hr"}:
        return db.query(Leave).order_by(Leave.created_at.desc()).all()
    employee_id, employee_name = _resolve_employee_identity(db, user)
    return db.query(Leave).filter((Leave.employee_id == employee_id) | (Leave.employee_name == employee_name)).order_by(Leave.created_at.desc()).all()


@router.post("", response_model=LeaveOut, status_code=status.HTTP_201_CREATED)
def create_leave(
    payload: LeaveCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    employee_id, employee_name = _resolve_employee_identity(db, user)
    leave = Leave(
        employee_id=employee_id,
        employee_name=employee_name,
        leave_type=payload.leave_type,
        start_date=payload.start_date,
        end_date=payload.end_date,
        reason=payload.reason,
        balance=payload.balance or 0,
        status="Pending",
    )
    db.add(leave)
    db.commit()
    db.refresh(leave)
    return leave


@router.patch("/{leave_id}/decision", response_model=LeaveOut)
def decide_leave(
    leave_id: int,
    payload: LeaveDecisionRequest,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    leave = db.query(Leave).filter(Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
    leave.status = payload.status.title()
    if payload.approval_comment:
        leave.reason = f"{leave.reason}\nApproval: {payload.approval_comment}".strip()
    db.commit()
    db.refresh(leave)
    return leave


@router.delete("/{leave_id}")
def cancel_leave(
    leave_id: int,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    leave = db.query(Leave).filter(Leave.id == leave_id).first()
    if not leave:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leave request not found")
    employee_id, employee_name = _resolve_employee_identity(db, user)
    if _user_role_name(user) == "employee" and leave.status != "Pending":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only pending leave requests can be cancelled")
    if _user_role_name(user) == "employee" and leave.employee_id != employee_id and leave.employee_name != employee_name:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    db.delete(leave)
    db.commit()
    return {"message": "Leave request cancelled"}
