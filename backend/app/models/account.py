import uuid
from sqlalchemy import Column, String, DateTime, Numeric
from sqlalchemy.sql import func
from app.database import Base

class Account(Base):
    __tablename__ = "accounts"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False, index=True)
    name = Column(String, nullable=False)
    bank = Column(String, nullable=True, default="")
    color = Column(String, nullable=False, default="#6666FF")
    initial_balance = Column(Numeric(10, 2), default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
