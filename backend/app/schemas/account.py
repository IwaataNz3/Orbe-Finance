from pydantic import BaseModel
from datetime import datetime

class AccountBase(BaseModel):
    name: str
    bank: str = ""
    color: str = "#6666FF"
    initial_balance: float = 0

class AccountCreate(AccountBase):
    pass

class AccountUpdate(BaseModel):
    name: str | None = None
    bank: str | None = None
    color: str | None = None
    initial_balance: float | None = None

class AccountResponse(AccountBase):
    id: str
    user_id: str
    created_at: datetime

    class Config:
        from_attributes = True
