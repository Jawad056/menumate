import random
import string
from datetime import datetime
from fastapi import HTTPException
from sqlalchemy.orm import Session
from ..models import MenuItem, Order, OrderItem, User
from ..schemas import OrderIn
from ..utils.config import TAX_RATE


def _number(db: Session) -> str:
    while True:
        n = "MM-" + datetime.now().strftime("%y%m%d") + "-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
        if not db.query(Order).filter(Order.order_number == n).first():
            return n


def create_order(db: Session, data: OrderIn, user: User | None) -> Order:
    qty: dict[int, int] = {}
    for i in data.items:  # merge duplicates; prices NEVER come from the client
        qty[i.menu_item_id] = qty.get(i.menu_item_id, 0) + i.quantity
    items = {m.id: m for m in db.query(MenuItem).filter(MenuItem.id.in_(list(qty)))}
    for mid, q in qty.items():
        m = items.get(mid)
        if not m:
            raise HTTPException(404, f"Menu item {mid} no longer exists")
        if not m.is_available:
            raise HTTPException(400, f"'{m.name}' is currently unavailable")
        if q > 50:
            raise HTTPException(400, "Maximum 50 of one item per order")
    subtotal = round(sum(items[mid].price * q for mid, q in qty.items()), 2)
    tax = round(subtotal * TAX_RATE, 2)
    order = Order(order_number=_number(db), user_id=user.id if user else None,
                  customer_name=data.customer_name.strip(), phone=data.phone.strip(),
                  email=str(data.email).lower(), delivery_address=data.delivery_address.strip(),
                  subtotal=subtotal, tax=tax, total=round(subtotal + tax, 2),
                  payment_method="Cash on Delivery", status="Pending", notes=data.notes)
    for mid, q in qty.items():
        m = items[mid]
        order.items.append(OrderItem(menu_item_id=mid, item_name=m.name, quantity=q, price=m.price, subtotal=round(m.price * q, 2)))
    db.add(order)
    db.commit()
    db.refresh(order)
    return order
