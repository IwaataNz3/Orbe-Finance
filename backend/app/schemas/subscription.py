from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from app.schemas.category import CategoryResponse
from app.schemas.account import AccountResponse

class SubscriptionBase(BaseModel):
    name: str
    amount: float
    billing_day: int
    category_id: str
    account_id: str
    color: str = "#6666FF"
    is_active: bool = True

class SubscriptionCreate(SubscriptionBase):
    pass

class SubscriptionUpdate(BaseModel):
    name: Optional[str] = None
    amount: Optional[float] = None
    billing_day: Optional[int] = None
    category_id: Optional[str] = None
    account_id: Optional[str] = None
    color: Optional[str] = None
    is_active: Optional[bool] = None

class SubscriptionResponse(SubscriptionBase):
    id: str
    user_id: str
    created_at: datetime
    
    category: Optional[CategoryResponse] = None
    account: Optional[AccountResponse] = None

    class Config:
        from_attributes = True
