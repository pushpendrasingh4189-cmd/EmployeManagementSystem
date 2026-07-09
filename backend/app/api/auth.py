from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth.utils import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_current_user_from_credentials,
    hash_password,
    security,
    verify_password,
)
from app.database import get_db
from app.models import Employee, User
from app.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    PasswordChangeRequest,
    ProfileUpdateRequest,
    RefreshRequest,
    TokenResponse,
    UserOut,
)

router = APIRouter()


def _serialize_user(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role.name if user.role else "employee",
    }


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    access_token = create_access_token(user.email)
    refresh_token = create_refresh_token(user.email)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": _serialize_user(user),
    }


@router.post("/logout")
def logout(credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)], db: Session = Depends(get_db)):
    get_current_user_from_credentials(credentials, db)
    return {"message": "Logout successful"}


@router.post("/refresh", response_model=TokenResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    payload_data = decode_token(payload.refresh_token, "refresh")
    email = payload_data.get("sub")
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    return {
        "access_token": create_access_token(user.email),
        "refresh_token": create_refresh_token(user.email),
        "token_type": "bearer",
        "user": _serialize_user(user),
    }


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest):
    return {"message": "Password reset instructions sent to your email"}


@router.post("/change-password")
def change_password(
    payload: PasswordChangeRequest,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if not verify_password(payload.current_password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    user.hashed_password = hash_password(payload.new_password)
    user.updated_at = datetime.utcnow()
    db.commit()
    return {"message": "Password updated successfully"}


@router.get("/me", response_model=UserOut)
def get_me(credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)], db: Session = Depends(get_db)):
    user = get_current_user_from_credentials(credentials, db)
    return UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,
        role=user.role.name if user.role else "employee",
        is_active=user.is_active,
    )


@router.put("/me", response_model=UserOut)
def update_me(
    payload: ProfileUpdateRequest,
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db),
):
    user = get_current_user_from_credentials(credentials, db)
    if payload.full_name:
        user.full_name = payload.full_name
    if payload.email:
        user.email = str(payload.email)
    if payload.phone is not None:
        user.phone = payload.phone
    user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)

    employee = db.query(Employee).filter(Employee.email == user.email).first()
    if employee:
        if payload.full_name:
            employee.first_name = payload.full_name.split()[0] if len(payload.full_name.split()) > 1 else payload.full_name
            employee.last_name = payload.full_name.split()[1] if len(payload.full_name.split()) > 1 else ""
        if payload.email:
            employee.email = str(payload.email)
        if payload.phone is not None:
            employee.phone = payload.phone
        if payload.address is not None:
            employee.address = payload.address
        if payload.profile_image is not None:
            employee.profile_image = payload.profile_image
        db.commit()

    return UserOut(
        id=user.id,
        email=user.email,
        full_name=user.full_name,
        phone=user.phone,
        role=user.role.name if user.role else "employee",
        is_active=user.is_active,
    )
