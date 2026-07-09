from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Department, Employee, User
from app.schemas import DepartmentCreate, DepartmentOut

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


@router.get("", response_model=List[DepartmentOut])
def list_departments(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    get_current_user_from_credentials(credentials, db)
    departments = db.query(Department).all()
    result = []
    for department in departments:
        count = db.query(Employee).filter(Employee.department_id == department.id).count()
        result.append(
            DepartmentOut(
                id=department.id,
                name=department.name,
                head_name=department.head_name,
                description=department.description,
                employee_count=count,
                created_at=department.created_at,
            )
        )
    return result


@router.post("", response_model=DepartmentOut, status_code=status.HTTP_201_CREATED)
def create_department(
    payload: DepartmentCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    department = Department(**payload.model_dump())
    db.add(department)
    db.commit()
    db.refresh(department)
    return DepartmentOut(
        id=department.id,
        name=department.name,
        head_name=department.head_name,
        description=department.description,
        employee_count=0,
        created_at=department.created_at,
    )


@router.put("/{department_id}", response_model=DepartmentOut)
def update_department(
    department_id: int,
    payload: DepartmentCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    department = db.query(Department).filter(Department.id == department_id).first()
    if not department:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    for key, value in payload.model_dump().items():
        setattr(department, key, value)
    db.commit()
    db.refresh(department)
    return DepartmentOut(
        id=department.id,
        name=department.name,
        head_name=department.head_name,
        description=department.description,
        employee_count=db.query(Employee).filter(Employee.department_id == department.id).count(),
        created_at=department.created_at,
    )


@router.delete("/{department_id}")
def delete_department(
    department_id: int,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    department = db.query(Department).filter(Department.id == department_id).first()
    if not department:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Department not found")
    db.delete(department)
    db.commit()
    return {"message": "Department deleted"}
