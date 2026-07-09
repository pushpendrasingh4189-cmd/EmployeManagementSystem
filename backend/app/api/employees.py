from typing import Annotated, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import get_current_user_from_credentials, security
from app.database import get_db
from app.models import Department, Employee, User
from app.schemas import EmployeeCreate, EmployeeOut, EmployeeUpdate

router = APIRouter()


def _user_role_name(user: User) -> str:
    return user.role.name if user.role else "employee"


def _employee_to_out(db: Session, employee: Employee) -> EmployeeOut:
    department = db.query(Department).filter(Department.id == employee.department_id).first()
    return EmployeeOut(
        id=employee.id,
        employee_id=employee.employee_id,
        first_name=employee.first_name,
        last_name=employee.last_name,
        email=employee.email,
        phone=employee.phone,
        gender=employee.gender,
        date_of_birth=employee.date_of_birth,
        address=employee.address,
        department_id=employee.department_id,
        designation=employee.designation,
        salary=employee.salary,
        joining_date=employee.joining_date,
        employment_status=employee.employment_status,
        emergency_contact=employee.emergency_contact,
        profile_image=employee.profile_image,
        department_name=department.name if department else "",
        created_at=employee.created_at,
    )


@router.get("", response_model=List[EmployeeOut])
def list_employees(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
    q: Optional[str] = Query(default=None),
    department_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 10,
):
    user = get_current_user_from_credentials(credentials, db)
    role_name = _user_role_name(user)
    query = db.query(Employee)
    if role_name == "employee":
        query = query.filter(Employee.email == user.email)
    if q:
        query = query.filter((Employee.first_name.ilike(f"%{q}%")) | (Employee.last_name.ilike(f"%{q}%")) | (Employee.email.ilike(f"%{q}%")))
    if department_id:
        query = query.filter(Employee.department_id == department_id)
    employees = query.offset(skip).limit(limit).all()
    return [_employee_to_out(db, employee) for employee in employees]


@router.get("/me", response_model=EmployeeOut)
def get_my_employee_profile(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    employee = db.query(Employee).filter(Employee.email == user.email).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee profile not found")
    return _employee_to_out(db, employee)


@router.post("", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    employee = Employee(**payload.model_dump())
    db.add(employee)
    db.commit()
    db.refresh(employee)
    return _employee_to_out(db, employee)


@router.get("/{employee_id}", response_model=EmployeeOut)
def get_employee(
    employee_id: int,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    if _user_role_name(user) == "employee" and employee.email != user.email:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    return _employee_to_out(db, employee)


@router.put("/{employee_id}", response_model=EmployeeOut)
def update_employee(
    employee_id: int,
    payload: EmployeeUpdate,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(employee, key, value)
    db.commit()
    db.refresh(employee)
    return _employee_to_out(db, employee)


@router.delete("/{employee_id}")
def delete_employee(
    employee_id: int,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if _user_role_name(user) not in {"admin", "hr"}:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    db.delete(employee)
    db.commit()
    return {"message": "Employee deleted"}
