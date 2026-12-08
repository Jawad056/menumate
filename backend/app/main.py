from pathlib import Path
from .utils import config  # loads .env first
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .database import Base, engine
from . import models  # noqa: F401
from .routers import admin, auth, categories, dashboard, menu, orders, users

Base.metadata.create_all(bind=engine)

if config.AUTO_SEED:  # sirf pehli baar: agar DB bilkul khali hai to demo data daal do
    from .database import SessionLocal
    from .models import User
    with SessionLocal() as _db:
        _empty = _db.query(User).first() is None
    if _empty:
        import sys
        sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
        import seed
        seed.main()
UPLOADS = Path(__file__).resolve().parents[1] / "uploads"
UPLOADS.mkdir(exist_ok=True)

app = FastAPI(title="MenuMate API", version="1.0.0", description="Digital restaurant menu & online ordering system")
app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.mount("/uploads", StaticFiles(directory=UPLOADS), name="uploads")
for r in (auth, users, categories, menu, orders, admin, dashboard):
    app.include_router(r.router)


@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok"}
