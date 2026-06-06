from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class CategoryBase(BaseModel):
    name: str
    color: str = "#6666FF"
    icon: str = "tag"
    type: str  # "income" or "expense"
    budget: Optional[float] = 0

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(BaseModel):
    name: str | None = None
    color: str | None = None
    icon: str | None = None
    type: str | None = None
    budget: float | None = None

class CategoryResponse(CategoryBase):
    id: str
    user_id: str
    is_default: bool
    created_at: datetime

    class Config:
        from_attributes = True
