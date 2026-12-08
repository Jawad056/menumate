"""Reset the database and insert demo data.  Run:  python seed.py"""
import random
from datetime import timedelta
from app.database import Base, SessionLocal, engine
from app import models as m
from app.models import now
from app.utils.config import ADMIN_PASSWORD, TAX_RATE
from app.utils.security import hash_password

U = lambda pid: f"https://images.unsplash.com/photo-{pid}?auto=format&fit=crop&w=900&q=70"

CATEGORIES = [
    ("Burgers", "Juicy stacked burgers grilled to order", "1568901346375-23c9450c58cd"),
    ("Pizza", "Stone-baked, hand-stretched pizzas", "1513104890138-7c749659a591"),
    ("Fast Food", "Crispy, loaded, shareable favourites", "1573080496219-bb080dd4f877"),
    ("BBQ", "Charcoal-grilled desi barbecue", "1529193591184-b1d58069ecdd"),
    ("Pasta", "Italian classics made creamy or spicy", "1621996346565-e3dbc646d9a9"),
    ("Desserts", "Sweet endings, warm and cold", "1578985545062-69928b1d9587"),
    ("Drinks", "Fresh shakes, mocktails and coffee", "1544145945-f90425340c7e"),
]

# name, description, price, category, image id, ingredients, type, featured
ITEMS = [
    ("Classic Beef Burger", "Flame-grilled beef patty with cheddar, lettuce and house sauce.", 850, "Burgers", "1568901346375-23c9450c58cd", "Beef patty, cheddar, lettuce, tomato, pickles, brioche bun, house sauce", "non-veg", True),
    ("Zinger Crunch Burger", "Spicy crispy chicken fillet with creamy mayo and slaw.", 750, "Burgers", "1550547660-d9450f859349", "Fried chicken fillet, chilli mayo, coleslaw, sesame bun", "non-veg", False),
    ("Crispy Veggie Burger", "Golden vegetable patty with fresh greens and mint dip.", 650, "Burgers", "1572802419224-296b0aeee0d9", "Potato & pea patty, lettuce, tomato, mint mayo, bun", "veg", False),
    ("Double Smash Burger", "Two smashed patties, double cheese, caramelised onions.", 1250, "Burgers", "1594212699903-ec8a3eca50f5", "2 beef patties, double cheese, caramelised onion, smoky sauce, bun", "non-veg", True),
    ("Chicken Tikka Pizza", "Desi favourite: tikka chunks, onions, peppers and mozzarella.", 1450, "Pizza", "1565299624946-b28f40a0ae38", "Chicken tikka, mozzarella, onion, capsicum, tikka sauce, dough", "non-veg", True),
    ("Margherita", "Tomato, fresh mozzarella and basil on a thin crust.", 1100, "Pizza", "1574071318508-1cdbab80d002", "Tomato sauce, mozzarella, basil, olive oil, dough", "veg", False),
    ("Pepperoni Feast", "Loaded with beef pepperoni and extra cheese.", 1650, "Pizza", "1513104890138-7c749659a591", "Beef pepperoni, mozzarella, tomato sauce, oregano, dough", "non-veg", False),
    ("Veggie Supreme", "Mushrooms, olives, jalapenos, peppers and sweet corn.", 1300, "Pizza", "1571407970349-bc81e7e96d47", "Mushroom, olives, jalapeno, capsicum, corn, mozzarella", "veg", False),
    ("Loaded Fries", "Crispy fries with cheese sauce, jalapenos and chilli drizzle.", 550, "Fast Food", "1573080496219-bb080dd4f877", "Potato, cheese sauce, jalapeno, chilli sauce, herbs", "veg", True),
    ("Crispy Chicken Nuggets", "Ten golden nuggets with garlic mayo and chilli dips.", 650, "Fast Food", "1562967914-608f82629710", "Chicken, breadcrumbs, spices, garlic mayo", "non-veg", False),
    ("Club Sandwich", "Triple-decker with grilled chicken, egg, cheese and fries.", 800, "Fast Food", "1528735602780-2552fd46c7af", "Toasted bread, chicken, egg, cheese, lettuce, mayo, fries", "non-veg", False),
    ("Chicken Seekh Kebab", "Minced chicken kebabs grilled over charcoal with mint chutney.", 900, "BBQ", "1599487488170-d11ec9c172f0", "Minced chicken, green chilli, coriander, spices, mint chutney", "non-veg", False),
    ("Beef Boti Platter", "Tender marinated beef boti, naan, raita and salad.", 1800, "BBQ", "1544025162-d76694265947", "Beef, yoghurt marinade, spices, naan, raita, salad", "non-veg", True),
    ("Chicken Malai Boti", "Creamy, mildly spiced chicken boti grilled to perfection.", 1100, "BBQ", "1529193591184-b1d58069ecdd", "Chicken, cream, cheese, white pepper, cardamom", "non-veg", False),
    ("Creamy Alfredo Pasta", "Fettuccine in garlic parmesan cream sauce with grilled chicken.", 1050, "Pasta", "1645112411341-6c4fd023714a", "Fettuccine, cream, parmesan, garlic, grilled chicken", "non-veg", True),
    ("Spaghetti Bolognese", "Slow-cooked beef ragu over al dente spaghetti.", 1150, "Pasta", "1551183053-bf91a1d81141", "Spaghetti, minced beef, tomato, onion, herbs", "non-veg", False),
    ("Penne Arrabbiata", "Spicy tomato and garlic sauce with a basil finish.", 950, "Pasta", "1621996346565-e3dbc646d9a9", "Penne, tomato, garlic, red chilli, basil, olive oil", "veg", False),
    ("Chocolate Lava Cake", "Warm cake with a molten chocolate centre and vanilla ice cream.", 650, "Desserts", "1606313564200-e75d5e30476c", "Dark chocolate, butter, eggs, flour, vanilla ice cream", "veg", True),
    ("Brownie with Ice Cream", "Fudgy walnut brownie topped with ice cream and chocolate sauce.", 700, "Desserts", "1564355808539-22fda35bed7e", "Brownie, walnuts, ice cream, chocolate sauce", "veg", False),
    ("Classic Cheesecake", "New York style baked cheesecake with berry compote.", 750, "Desserts", "1578985545062-69928b1d9587", "Cream cheese, biscuit base, berries, sugar", "veg", False),
    ("Mint Margarita", "Cooling mint, lime and soda over crushed ice.", 350, "Drinks", "1544145945-f90425340c7e", "Mint, lime, sugar, soda, ice", "veg", False),
    ("Fresh Mango Shake", "Thick shake made from sweet Sindhri mangoes.", 450, "Drinks", "1553530666-ba11a7da3888", "Mango, milk, sugar, ice cream", "veg", True),
    ("Iced Cold Coffee", "Chilled espresso blended with milk and caramel.", 500, "Drinks", "1461023058943-07fcbe16d735", "Espresso, milk, caramel, ice, whipped cream", "veg", False),
]

NAMES = ["Ayesha Khan", "Ali Raza", "Sara Malik", "Hamza Sheikh", "Fatima Noor", "Usman Tariq", "Hira Aslam", "Bilal Ahmed"]
AREAS = ["Gulberg III", "DHA Phase 5", "Johar Town", "Model Town", "Bahria Town", "Wapda Town"]


def main():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    db = SessionLocal()
    random.seed(7)

    cats = {}
    for name, desc, img in CATEGORIES:
        c = m.Category(name=name, description=desc, image=U(img))
        db.add(c)
        cats[name] = c
    db.flush()

    items = []
    for n, d, p, c, img, ing, t, f in ITEMS:
        it = m.MenuItem(name=n, description=d, price=p, category_id=cats[c].id, image=U(img), ingredients=ing, food_type=t, is_featured=f)
        db.add(it)
        items.append(it)
    items[16].is_available = False  # one sold-out item to demo the status

    db.add(m.User(full_name="MenuMate Admin", email="admin@menumate.pk", phone="03001234567", hashed_password=hash_password(ADMIN_PASSWORD), role="admin"))
    customers = [m.User(full_name="Demo Customer", email="customer@menumate.pk", phone="03211234567", hashed_password=hash_password("Customer@123"))]
    for i, n in enumerate(NAMES):
        customers.append(m.User(full_name=n, email=f"{n.split()[0].lower()}@example.com", phone=f"0300{random.randint(1000000, 9999999)}",
                                hashed_password=hash_password("Password@123"), created_at=now() - timedelta(days=random.randint(1, 25))))
    db.add_all(customers)
    db.flush()

    sellable = [i for i in items if i.is_available]
    weights = [3 if i.is_featured else 1 for i in sellable]
    for k in range(40):
        cu = random.choice(customers)
        created = now() - timedelta(days=random.randint(0, 17), hours=random.randint(0, 12), minutes=random.randint(0, 59))
        picks = {}
        for it in random.choices(sellable, weights, k=random.randint(1, 4)):
            picks[it.id] = (it, picks.get(it.id, (it, 0))[1] + random.randint(1, 2))
        sub = sum(it.price * q for it, q in picks.values())
        age = (now() - created).days
        status = random.choice(["Delivered"] * 6 + ["Cancelled"]) if age >= 2 else random.choice(["Pending", "Confirmed", "Preparing", "Ready", "Delivered"])
        o = m.Order(order_number=f"MM-SEED-{k:03d}", user_id=cu.id, customer_name=cu.full_name, phone=cu.phone, email=cu.email,
                    delivery_address=f"House {random.randint(1, 300)}, {random.choice(AREAS)}, Lahore", subtotal=sub,
                    tax=round(sub * TAX_RATE, 2), total=round(sub * (1 + TAX_RATE), 2), status=status, created_at=created)
        for it, q in picks.values():
            o.items.append(m.OrderItem(menu_item_id=it.id, item_name=it.name, quantity=q, price=it.price, subtotal=it.price * q))
        db.add(o)
    db.commit()
    print(f"Seeded {len(CATEGORIES)} categories, {len(ITEMS)} items, {len(customers) + 1} users, 40 orders.")
    print("Admin:    admin@menumate.pk / (ADMIN_PASSWORD env, default Admin@123)")
    print("Customer: customer@menumate.pk / Customer@123")


if __name__ == "__main__":
    main()
