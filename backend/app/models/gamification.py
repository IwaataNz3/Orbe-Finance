import uuid
from sqlalchemy import Column, String, DateTime, Boolean, Integer
from sqlalchemy.sql import func
from app.database import Base

class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, index=True, nullable=False)
    achievement_key = Column(String, nullable=False)  # unique key like "first_account"
    unlocked_at = Column(DateTime(timezone=True), server_default=func.now())

class UserStats(Base):
    __tablename__ = "user_stats"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String, unique=True, index=True, nullable=False)
    transactions_count = Column(Integer, default=0)
    categories_count = Column(Integer, default=0)
    accounts_count = Column(Integer, default=0)
    goals_completed = Column(Integer, default=0)
    total_saved = Column(Integer, default=0)  # total amount saved across goals
