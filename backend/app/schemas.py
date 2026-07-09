from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    profile_image: Optional[str] = None


class RoleOut(BaseModel):
    id: int
    name: str
    description: str

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    phone: str
    role: str
    is_active: bool

    class Config:
        from_attributes = True


class DepartmentBase(BaseModel):
    name: str
    head_name: Optional[str] = ""
    description: Optional[str] = ""


class DepartmentCreate(DepartmentBase):
    pass


class DepartmentOut(DepartmentBase):
    id: int
    employee_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class EmployeeBase(BaseModel):
    employee_id: str
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = ""
    gender: Optional[str] = ""
    date_of_birth: Optional[date] = None
    address: Optional[str] = ""
    department_id: int
    designation: Optional[str] = ""
    salary: Optional[float] = 0.0
    joining_date: Optional[date] = None
    employment_status: Optional[str] = "Active"
    emergency_contact: Optional[str] = ""
    profile_image: Optional[str] = ""


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    employee_id: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    gender: Optional[str] = None
    date_of_birth: Optional[date] = None
    address: Optional[str] = None
    department_id: Optional[int] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    joining_date: Optional[date] = None
    employment_status: Optional[str] = None
    emergency_contact: Optional[str] = None
    profile_image: Optional[str] = None


class EmployeeOut(EmployeeBase):
    id: int
    department_name: Optional[str] = ""
    created_at: datetime

    class Config:
        from_attributes = True


class AttendanceBase(BaseModel):
    employee_id: str
    employee_name: str
    date: Optional[date] = None
    check_in: Optional[str] = ""
    check_out: Optional[str] = ""
    status: Optional[str] = "Present"
    late_arrival: Optional[bool] = False
    overtime: Optional[str] = "0h"


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceUpdateRequest(BaseModel):
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    status: Optional[str] = None
    late_arrival: Optional[bool] = None
    overtime: Optional[str] = None


class AttendanceOut(AttendanceBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class LeaveBase(BaseModel):
    employee_id: str
    employee_name: str
    leave_type: str
    start_date: date
    end_date: date
    reason: Optional[str] = ""
    balance: Optional[int] = 0
    approval_comment: Optional[str] = ""


class LeaveCreate(LeaveBase):
    pass


class LeaveDecisionRequest(BaseModel):
    status: str
    approval_comment: Optional[str] = ""


class LeaveOut(LeaveBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class PayrollBase(BaseModel):
    employee_id: str
    employee_name: str
    month: str
    salary: float
    bonus: Optional[float] = 0.0
    deductions: Optional[float] = 0.0
    net_salary: Optional[float] = 0.0


class PayrollCreate(PayrollBase):
    pass


class PayrollOut(PayrollBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class DashboardSummary(BaseModel):
    total_employees: int
    active_employees: int
    departments: int
    todays_attendance: int
    leave_requests: int
    payroll_summary: float
    pending_leaves: Optional[int] = 0
    approved_leaves: Optional[int] = 0
    rejected_leaves: Optional[int] = 0
    late_arrivals: Optional[int] = 0
