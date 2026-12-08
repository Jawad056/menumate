from sqlalchemy import func
from sqlalchemy.orm import Session
from ..models import MenuItem, Order, OrderItem

FIELDS = ["id", "name", "description", "price", "image", "category_id", "ingredients",
          "is_available", "is_featured", "food_type", "created_at"]


def popularity_map(db: Session) -> dict[int, int]:
    rows = (db.query(OrderItem.menu_item_id, func.sum(OrderItem.quantity))
            .join(Order, Order.id == OrderItem.order_id)
            .filter(Order.status != "Cancelled", OrderItem.menu_item_id.isnot(None))
            .group_by(OrderItem.menu_item_id).all())
    return {k: int(v) for k, v in rows}


def item_dict(i: MenuItem, pop: dict[int, int]) -> dict:
    d = {f: getattr(i, f) for f in FIELDS}
    d["category_name"] = i.category.name if i.category else None
    d["popularity"] = pop.get(i.id, 0)
    return d
