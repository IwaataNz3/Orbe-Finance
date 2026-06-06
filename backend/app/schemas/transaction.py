from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional
from app.schemas.category import CategoryResponse
from app.schemas.account import AccountResponse

class TransactionBase(BaseModel):
    account_id: str
    category_id: str
    amount: float
    type: str  # "income" or "expense"
    description: str
    date: date
    is_paid: bool = True

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    account_id: Optional[str] = None
    category_id: Optional[str] = None
    amount: Optional[float] = None
    type: Optional[str] = None
    description: Optional[str] = None
    date: Optional[date] = None
    is_paid: Optional[bool] = None

class TransactionResponse(TransactionBase):
    id: str
    user_id: str
    created_at: datetime
    
    # We can include nested category and account info for the frontend to easily display them
    category: Optional[CategoryResponse] = None
    account: Optional[AccountResponse] = None

    class Config:
        from_attributes = True
