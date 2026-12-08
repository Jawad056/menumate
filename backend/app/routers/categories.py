from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import require_admin
from ..models import Category, MenuItem
from ..schemas import CategoryIn, CategoryOut

router = APIRouter(prefix="/api/categories", tags=["categories"])


def _out(c: Category, count: int) -> CategoryOut:
    return CategoryOut(id=c.id, name=c.name, description=c.description, image=c.image, item_count=count)


@router.get("", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    counts = dict(db.query(MenuItem.category_id, func.count(MenuItem.id)).group_by(MenuItem.category_id).all())
    return [_out(c, counts.get(c.id, 0)) for c in db.query(Category).order_by(Category.id)]


@router.post("", response_model=CategoryOut, status_code=201, dependencies=[Depends(require_admin)])
def create_category(data: CategoryIn, db: Session = Depends(get_db)):
    if db.query(Category).filter(func.lower(Category.name) == data.name.strip().lower()).first():
        raise HTTPException(409, "A category with this name already exists")
    c = Category(**(data.model_dump() | {"name": data.name.strip()}))
    db.add(c)
    db.commit()
    return _out(c, 0)


@router.put("/{cid}", response_model=CategoryOut, dependencies=[Depends(require_admin)])
def update_category(cid: int, data: CategoryIn, db: Session = Depends(get_db)):
    c = db.get(Category, cid)
    if not c:
        raise HTTPException(404, "Category not found")
    dup = db.query(Category).filter(func.lower(Category.name) == data.name.strip().lower(), Category.id != cid).first()
    if dup:
        raise HTTPException(409, "A category with this name already exists")
    for k, v in data.model_dump().items():
        setattr(c, k, v)
    c.name = data.name.strip()
    db.commit()
    return _out(c, db.query(MenuItem).filter(MenuItem.category_id == cid).count())


@router.delete("/{cid}", dependencies=[Depends(require_admin)])
def delete_category(cid: int, db: Session = Depends(get_db)):
    c = db.get(Category, cid)
    if not c:
        raise HTTPException(404, "Category not found")
    if db.query(MenuItem).filter(MenuItem.category_id == cid).count():
        raise HTTPException(409, "Category still has menu items. Move or delete them first.")
    db.delete(c)
    db.commit()
    return {"ok": True}
