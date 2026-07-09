from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Employee, Payroll, User
from app.schemas import PayrollCreate, PayrollOut

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


@router.get("", response_model=List[PayrollOut])
def list_payroll(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) in {"admin", "hr"}:
        return db.query(Payroll).all()
    employee = db.query(Employee).filter(Employee.email == user.email).first()
    if not employee:
        return []
    return db.query(Payroll).filter(Payroll.employee_id == employee.employee_id).all()


@router.post("", response_model=PayrollOut, status_code=status.HTTP_201_CREATED)
def create_payroll(
    payload: PayrollCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    payroll = Payroll(**payload.model_dump())
    db.add(payroll)
    db.commit()
    db.refresh(payroll)
    return payroll
