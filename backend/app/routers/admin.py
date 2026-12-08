from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import require_admin
from ..models import Order, User
from ..schemas import OrderOut, StatusIn, UserOut

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/orders", response_model=list[OrderOut])
def all_orders(status: str | None = None, q: str | None = None, db: Session = Depends(get_db)):
    qs = db.query(Order)
    if status and status != "All":
        qs = qs.filter(Order.status == status)
    if q:
        like = f"%{q.strip()}%"
        qs = qs.filter(or_(Order.order_number.ilike(like), Order.customer_name.ilike(like), Order.phone.ilike(like), Order.email.ilike(like)))
    return qs.order_by(Order.created_at.desc()).all()


@router.get("/orders/{oid}", response_model=OrderOut)
def order_detail(oid: int, db: Session = Depends(get_db)):
    o = db.get(Order, oid)
    if not o:
        raise HTTPException(404, "Order not found")
    return o


@router.patch("/orders/{oid}/status", response_model=OrderOut)
def set_status(oid: int, data: StatusIn, db: Session = Depends(get_db)):
    o = db.get(Order, oid)
    if not o:
        raise HTTPException(404, "Order not found")
    o.status = data.status
    db.commit()
    return o


@router.get("/customers")
def customers(q: str | None = None, db: Session = Depends(get_db)):
    qs = db.query(User).filter(User.role == "customer")
    if q:
        like = f"%{q.strip()}%"
        qs = qs.filter(or_(User.full_name.ilike(like), User.email.ilike(like), User.phone.ilike(like)))
    stats = {uid: (n, float(s or 0)) for uid, n, s in
             db.query(Order.user_id, func.count(Order.id), func.sum(Order.total)).filter(Order.status != "Cancelled").group_by(Order.user_id)}
    return [{**UserOut.model_validate(u).model_dump(), "order_count": stats.get(u.id, (0, 0))[0], "total_spent": stats.get(u.id, (0, 0))[1]}
            for u in qs.order_by(User.created_at.desc())]


@router.get("/customers/{uid}")
def customer_detail(uid: int, db: Session = Depends(get_db)):
    u = db.get(User, uid)
    if not u or u.role != "customer":
        raise HTTPException(404, "Customer not found")
    orders = db.query(Order).filter(Order.user_id == uid).order_by(Order.created_at.desc()).all()
    return {"user": UserOut.model_validate(u), "orders": [OrderOut.model_validate(o) for o in orders]}
