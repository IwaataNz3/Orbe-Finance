import uuid
from sqlalchemy import Column, String, DateTime, Numeric, Boolean, ForeignKey, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, index=True, nullable=False)
    account_id = Column(String, ForeignKey("accounts.id"), nullable=False)
    category_id = Column(String, ForeignKey("categories.id"), nullable=False)
    
    amount = Column(Numeric(10, 2), nullable=False)
    type = Column(String, nullable=False)  # "income" or "expense"
    description = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    is_paid = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    account = relationship("Account")
    category = relationship("Category")
