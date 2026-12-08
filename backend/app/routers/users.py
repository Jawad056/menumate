from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import get_current_user
from ..models import Favorite, MenuItem, User
from ..schemas import MenuItemOut, UserOut, UserUpdate
from ..services.menu_service import item_dict, popularity_map

router = APIRouter(prefix="/api/users", tags=["users"])


@router.put("/me", response_model=UserOut)
def update_me(data: UserUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.full_name is not None:
        user.full_name = data.full_name.strip()
    if data.phone is not None:
        user.phone = data.phone.strip() or None
    db.add(user)
    db.commit()
    return user


@router.get("/me/favorites", response_model=list[MenuItemOut])
def favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = (db.query(MenuItem).join(Favorite, Favorite.menu_item_id == MenuItem.id)
             .filter(Favorite.user_id == user.id).all())
    pop = popularity_map(db)
    return [item_dict(i, pop) for i in items]


@router.post("/me/favorites/{item_id}", status_code=201)
def add_favorite(item_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not db.get(MenuItem, item_id):
        raise HTTPException(404, "Menu item not found")
    if not db.query(Favorite).filter_by(user_id=user.id, menu_item_id=item_id).first():
        db.add(Favorite(user_id=user.id, menu_item_id=item_id))
        db.commit()
    return {"ok": True}


@router.delete("/me/favorites/{item_id}")
def remove_favorite(item_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Favorite).filter_by(user_id=user.id, menu_item_id=item_id).delete()
    db.commit()
    return {"ok": True}
