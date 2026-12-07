from typing import Annotated

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, StringConstraints

app = FastAPI(title="KT4 Products API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ProductBase(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
    category: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=60)]
    price: float = Field(..., gt=0)
    in_stock: bool = True
    description: Annotated[str, StringConstraints(strip_whitespace=True, min_length=5, max_length=500)]


class ProductCreate(ProductBase):
    pass


class ProductOut(ProductBase):
    id: int


PRODUCTS_DB: list[ProductOut] = [
    ProductOut(
        id=1,
        title="Механическая клавиатура Keychron K2",
        category="Периферия",
        price=8990.0,
        in_stock=True,
        description="Беспроводная механическая клавиатура с переключателями Gateron Brown.",
    ),
    ProductOut(
        id=2,
        title='Монитор 27" 4K IPS',
        category="Мониторы",
        price=34500.0,
        in_stock=True,
        description="IPS-матрица с 99% sRGB и подключением по USB-C.",
    ),
    ProductOut(
        id=3,
        title="Мышь Logitech MX Master 3S",
        category="Периферия",
        price=9490.0,
        in_stock=True,
        description="Эргономичная беспроводная мышь с тихими кликами.",
    ),
    ProductOut(
        id=4,
        title="Наушники Sony WH-1000XM5",
        category="Аудио",
        price=29990.0,
        in_stock=False,
        description="Наушники с активным шумоподавлением и автономностью до 30 часов.",
    ),
]


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/products", response_model=list[ProductOut])
def list_products(category: str | None = None) -> list[ProductOut]:
    if category:
        return [p for p in PRODUCTS_DB if p.category.lower() == category.lower()]
    return PRODUCTS_DB


@app.get("/api/products/simulate-error")
def simulate_error() -> None:
    raise HTTPException(status_code=500, detail="Имитация ошибки сервера FastAPI (500)")


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int) -> ProductOut:
    for product in PRODUCTS_DB:
        if product.id == product_id:
            return product
    raise HTTPException(status_code=404, detail="Товар не найден")


@app.post("/api/products", response_model=ProductOut, status_code=201)
def create_product(payload: ProductCreate) -> ProductOut:
    next_id = max((p.id for p in PRODUCTS_DB), default=0) + 1
    new_product = ProductOut(id=next_id, **payload.model_dump())
    PRODUCTS_DB.append(new_product)
    return new_product
