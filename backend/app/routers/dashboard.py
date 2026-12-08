from datetime import timedelta
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database import get_db
from ..dependencies.auth import require_admin
from ..models import MenuItem, Order, OrderItem, User, now
from ..schemas import OrderOut

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"], dependencies=[Depends(require_admin)])


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    revenue = db.query(func.sum(Order.total)).filter(Order.status != "Cancelled").scalar() or 0
    recent = db.query(Order).order_by(Order.created_at.desc()).limit(8).all()
    return {
        "total_orders": db.query(Order).count(),
        "total_revenue": round(float(revenue), 2),
        "total_menu_items": db.query(MenuItem).count(),
        "total_customers": db.query(User).filter(User.role == "customer").count(),
        "pending_orders": db.query(Order).filter(Order.status == "Pending").count(),
        "recent_orders": [OrderOut.model_validate(o) for o in recent],
    }


@router.get("/revenue")
def revenue(days: int = Query(14, ge=1, le=90), db: Session = Depends(get_db)):
    start = (now() - timedelta(days=days - 1)).replace(hour=0, minute=0, second=0, microsecond=0)
    rows = (db.query(func.date(Order.created_at), func.sum(Order.total), func.count(Order.id))
            .filter(Order.created_at >= start, Order.status != "Cancelled").group_by(func.date(Order.created_at)).all())
    by_day = {str(d): (float(t or 0), c) for d, t, c in rows}
    out = []
    for n in range(days):
        d = (start + timedelta(days=n)).date()
        t, c = by_day.get(str(d), (0.0, 0))
        out.append({"date": str(d), "label": d.strftime("%d %b"), "revenue": round(t, 2), "orders": c})
    return out


@router.get("/popular")
def popular(limit: int = Query(5, ge=1, le=20), db: Session = Depends(get_db)):
    rows = (db.query(OrderItem.menu_item_id, OrderItem.item_name, func.sum(OrderItem.quantity).label("qty"), func.sum(OrderItem.subtotal))
            .join(Order, Order.id == OrderItem.order_id).filter(Order.status != "Cancelled")
            .group_by(OrderItem.menu_item_id, OrderItem.item_name).order_by(func.sum(OrderItem.quantity).desc()).limit(limit).all())
    return [{"menu_item_id": i, "name": n, "quantity": int(q), "revenue": float(r)} for i, n, q, r in rows]
