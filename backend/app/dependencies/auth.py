from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..utils.security import decode_token

bearer = HTTPBearer(auto_error=False)


def _user(creds: HTTPAuthorizationCredentials | None, db: Session):
    if not creds:
        return None
    payload = decode_token(creds.credentials)
    return db.get(User, int(payload["sub"])) if payload else None


def get_optional_user(creds=Depends(bearer), db: Session = Depends(get_db)):
    return _user(creds, db)


def get_current_user(creds=Depends(bearer), db: Session = Depends(get_db)) -> User:
    user = _user(creds, db)
    if not user:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated", headers={"WWW-Authenticate": "Bearer"})
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin access required")
    return user
