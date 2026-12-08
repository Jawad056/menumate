from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import get_current_user, get_optional_user
from ..models import Order, User
from ..schemas import OrderIn, OrderOut
from ..services.order_service import create_order
from ..utils.config import TAX_RATE

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.get("/config")
def config():
    return {"tax_rate": TAX_RATE}


@router.post("", response_model=OrderOut, status_code=201)
def place_order(data: OrderIn, db: Session = Depends(get_db), user: User | None = Depends(get_optional_user)):
    return create_order(db, data, user)


@router.get("/my", response_model=list[OrderOut])
def my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Order).filter(Order.user_id == user.id).order_by(Order.created_at.desc()).all()


@router.get("/track/{order_number}", response_model=OrderOut)
def track(order_number: str, db: Session = Depends(get_db)):
    o = db.query(Order).filter(Order.order_number == order_number.strip().upper()).first()
    if not o:
        raise HTTPException(404, "No order found with that number")
    return o


@router.post("/{order_number}/cancel", response_model=OrderOut)
def cancel(order_number: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    o = db.query(Order).filter(Order.order_number == order_number).first()
    if not o or o.user_id != user.id:
        raise HTTPException(404, "Order not found")
    if o.status != "Pending":
        raise HTTPException(400, "Only pending orders can be cancelled. Please call the restaurant.")
    o.status = "Cancelled"
    db.commit()
    return o
