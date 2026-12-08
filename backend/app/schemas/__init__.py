from datetime import datetime
from typing import Literal
from pydantic import BaseModel, ConfigDict, EmailStr, Field

Status = Literal["Pending", "Confirmed", "Preparing", "Ready", "Delivered", "Cancelled"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserOut(ORM):
    id: int
    full_name: str
    email: str
    phone: str | None = None
    role: str
    created_at: datetime


class RegisterIn(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str | None = Field(default=None, max_length=30)
    password: str = Field(min_length=6, max_length=72)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone: str | None = Field(default=None, max_length=30)


class CategoryIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    description: str | None = None
    image: str | None = None


class CategoryOut(ORM):
    id: int
    name: str
    description: str | None = None
    image: str | None = None
    item_count: int = 0


class MenuItemIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str | None = None
    price: float = Field(gt=0, le=1_000_000)
    image: str | None = None
    category_id: int
    ingredients: str | None = None
    is_available: bool = True
    is_featured: bool = False
    food_type: Literal["veg", "non-veg"] = "non-veg"


class MenuItemOut(MenuItemIn):
    id: int
    category_name: str | None = None
    popularity: int = 0
    created_at: datetime


class OrderItemIn(BaseModel):
    menu_item_id: int
    quantity: int = Field(ge=1, le=50)


class OrderIn(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=7, max_length=30)
    email: EmailStr
    delivery_address: str = Field(min_length=5)
    notes: str | None = Field(default=None, max_length=500)
    items: list[OrderItemIn] = Field(min_length=1)


class OrderItemOut(ORM):
    id: int
    menu_item_id: int | None
    item_name: str
    quantity: int
    price: float
    subtotal: float


class OrderOut(ORM):
    id: int
    order_number: str
    user_id: int | None
    customer_name: str
    phone: str
    email: str
    delivery_address: str
    subtotal: float
    tax: float
    total: float
    payment_method: str
    status: str
    notes: str | None
    created_at: datetime
    items: list[OrderItemOut] = []


class StatusIn(BaseModel):
    status: Status
