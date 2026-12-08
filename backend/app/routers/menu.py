import uuid
from pathlib import Path
from typing import Literal
from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import or_
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import require_admin
from ..models import Category, Favorite, MenuItem, OrderItem
from ..schemas import MenuItemIn, MenuItemOut
from ..services.menu_service import item_dict, popularity_map
from ..utils.config import CLOUDINARY_URL

router = APIRouter(prefix="/api/menu", tags=["menu"])
UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
ALLOWED = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


@router.get("", response_model=list[MenuItemOut])
def list_items(q: str | None = None, category_id: int | None = None, food_type: Literal["veg", "non-veg"] | None = None,
               featured: bool | None = None, available_only: bool = False,
               sort: Literal["newest", "popular", "price_asc", "price_desc"] = "newest",
               limit: int | None = Query(default=None, ge=1, le=100), db: Session = Depends(get_db)):
    qs = db.query(MenuItem)
    if q:
        like = f"%{q.strip()}%"
        qs = qs.filter(or_(MenuItem.name.ilike(like), MenuItem.description.ilike(like), MenuItem.ingredients.ilike(like)))
    if category_id:
        qs = qs.filter(MenuItem.category_id == category_id)
    if food_type:
        qs = qs.filter(MenuItem.food_type == food_type)
    if featured is not None:
        qs = qs.filter(MenuItem.is_featured == featured)
    if available_only:
        qs = qs.filter(MenuItem.is_available.is_(True))
    pop = popularity_map(db)
    rows = [item_dict(i, pop) for i in qs.all()]
    keys = {"newest": (lambda r: r["created_at"], True), "popular": (lambda r: r["popularity"], True),
            "price_asc": (lambda r: r["price"], False), "price_desc": (lambda r: r["price"], True)}
    fn, rev = keys[sort]
    rows.sort(key=fn, reverse=rev)
    return rows[:limit] if limit else rows


@router.post("/upload", dependencies=[Depends(require_admin)])
async def upload_image(file: UploadFile = File(...)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in ALLOWED:
        raise HTTPException(400, "Only JPG, PNG, WEBP or GIF images are allowed")
    data = await file.read()
    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(413, "Image must be smaller than 5 MB")
    if CLOUDINARY_URL:
        # Production: image Cloudinary par jati hai (Render ki disk restart par mit jati hai)
        import cloudinary.uploader  # reads CLOUDINARY_URL env automatically
        try:
            res = cloudinary.uploader.upload(data, folder="menumate", resource_type="image")
        except Exception:
            raise HTTPException(502, "Image upload failed, please try again")
        return {"url": res["secure_url"]}
    name = f"{uuid.uuid4().hex}{ext}"
    UPLOAD_DIR.mkdir(exist_ok=True)
    (UPLOAD_DIR / name).write_bytes(data)
    return {"url": f"/uploads/{name}"}


@router.get("/{item_id}", response_model=MenuItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    i = db.get(MenuItem, item_id)
    if not i:
        raise HTTPException(404, "Menu item not found")
    return item_dict(i, popularity_map(db))


def _check_cat(db: Session, cid: int):
    if not db.get(Category, cid):
        raise HTTPException(400, "Selected category does not exist")


@router.post("", response_model=MenuItemOut, status_code=201, dependencies=[Depends(require_admin)])
def create_item(data: MenuItemIn, db: Session = Depends(get_db)):
    _check_cat(db, data.category_id)
    i = MenuItem(**data.model_dump())
    db.add(i)
    db.commit()
    db.refresh(i)
    return item_dict(i, {})


@router.put("/{item_id}", response_model=MenuItemOut, dependencies=[Depends(require_admin)])
def update_item(item_id: int, data: MenuItemIn, db: Session = Depends(get_db)):
    i = db.get(MenuItem, item_id)
    if not i:
        raise HTTPException(404, "Menu item not found")
    _check_cat(db, data.category_id)
    for k, v in data.model_dump().items():
        setattr(i, k, v)
    db.commit()
    db.refresh(i)
    return item_dict(i, popularity_map(db))


@router.delete("/{item_id}", dependencies=[Depends(require_admin)])
def delete_item(item_id: int, db: Session = Depends(get_db)):
    i = db.get(MenuItem, item_id)
    if not i:
        raise HTTPException(404, "Menu item not found")
    db.query(OrderItem).filter(OrderItem.menu_item_id == item_id).update({"menu_item_id": None})  # keep order history
    db.query(Favorite).filter(Favorite.menu_item_id == item_id).delete()
    db.delete(i)
    db.commit()
    return {"ok": True}
