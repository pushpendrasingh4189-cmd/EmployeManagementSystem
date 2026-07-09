from typing import Annotated, Optional

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.api import attendance, auth, departments, employees, leaves, payroll, reports
from app.api.auth import login as login_user
from app.api.auth import logout as logout_user
from app.auth.utils import security
from app.database import get_db, init_db_and_seed
from app.schemas import LoginRequest

init_db_and_seed()

app = FastAPI(title="Employee Management System API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    init_db_and_seed()


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(employees.router, prefix="/employees", tags=["employees"])
app.include_router(departments.router, prefix="/departments", tags=["departments"])
app.include_router(attendance.router, prefix="/attendance", tags=["attendance"])
app.include_router(leaves.router, prefix="/leaves", tags=["leaves"])
app.include_router(payroll.router, prefix="/payroll", tags=["payroll"])
app.include_router(reports.router, prefix="/reports", tags=["reports"])


@app.post("/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    return login_user(payload, db)


@app.post("/logout")
def logout_route(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    return logout_user(credentials, db)
