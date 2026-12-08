from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import get_current_user
from ..models import User
from ..schemas import LoginIn, RegisterIn, TokenOut, UserOut
from ..utils.security import create_token, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _token(u: User) -> TokenOut:
    return TokenOut(access_token=create_token(u.id, u.role), user=UserOut.model_validate(u))


def _authenticate(db: Session, data: LoginIn) -> User:
    u = db.query(User).filter(User.email == data.email.lower()).first()
    if not u or not verify_password(data.password, u.hashed_password):
        raise HTTPException(401, "Incorrect email or password")
    return u


@router.post("/register", response_model=TokenOut, status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, "An account with this email already exists")
    u = User(full_name=data.full_name.strip(), email=email, phone=data.phone, hashed_password=hash_password(data.password), role="customer")
    db.add(u)
    db.commit()
    db.refresh(u)
    return _token(u)


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    return _token(_authenticate(db, data))


@router.post("/admin-login", response_model=TokenOut)
def admin_login(data: LoginIn, db: Session = Depends(get_db)):
    u = _authenticate(db, data)
    if u.role != "admin":
        raise HTTPException(403, "This account does not have admin access")
    return _token(u)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
