import uuid
from sqlalchemy import Column, String, DateTime, Boolean, Enum, Numeric
from sqlalchemy.sql import func
from app.database import Base

class Category(Base):
    __tablename__ = "categories"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, nullable=False, index=True)
    name = Column(String, nullable=False)
    color = Column(String, nullable=False, default="#6666FF")
    icon = Column(String, nullable=False, default="tag")
    type = Column(String, nullable=False)  # "income" or "expense"
    is_default = Column(Boolean, default=False)
    budget = Column(Numeric(10, 2), default=0)  # monthly budget limit
    created_at = Column(DateTime(timezone=True), server_default=func.now())
