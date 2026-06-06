from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import date
from pydantic import BaseModel
import calendar

from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.account import Account
from app.models.transaction import Transaction
from app.models.category import Category

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

class SummaryResponse(BaseModel):
    total_balance: float
    income: float
    expense: float

class ChartDataPoint(BaseModel):
    name: str
    income: float
    expense: float

class CategoryDataPoint(BaseModel):
    name: str
    value: float
    color: str

@router.get("/summary", response_model=SummaryResponse)
def get_summary(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Calculate Total Balance from accounts
    accounts = db.query(Account).filter(Account.user_id == current_user.id).all()
    initial_balance_sum = sum(acc.initial_balance or 0 for acc in accounts)
    
    # Add all historical transactions to get current balance
    # Paid incomes add up, paid expenses subtract
    all_transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.is_paid == True
    ).all()
    
    total_balance = float(initial_balance_sum)
    for t in all_transactions:
        if t.type == "income":
            total_balance += float(t.amount)
        elif t.type == "expense":
            total_balance -= float(t.amount)

    # Monthly income and expense
    _, last_day = calendar.monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    month_transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start_date,
        Transaction.date <= end_date,
        Transaction.is_paid == True
    ).all()

    income = sum(float(t.amount) for t in month_transactions if t.type == "income")
    expense = sum(float(t.amount) for t in month_transactions if t.type == "expense")

    return SummaryResponse(
        total_balance=total_balance,
        income=income,
        expense=expense
    )


@router.get("/line-chart", response_model=list[ChartDataPoint])
def get_line_chart_data(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Group by week or day? Let's group by day for the selected month to keep it simple and accurate
    _, last_day = calendar.monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start_date,
        Transaction.date <= end_date,
        Transaction.is_paid == True
    ).all()

    # Create a dictionary of days
    days = {day: {"income": 0.0, "expense": 0.0} for day in range(1, last_day + 1)}

    for t in transactions:
        day = t.date.day
        if t.type == "income":
            days[day]["income"] += float(t.amount)
        elif t.type == "expense":
            days[day]["expense"] += float(t.amount)

    # Return grouped by chunks (e.g. 4 weeks) or simply all days. Recharts can handle days.
    # To avoid 30 points which can look crowded, we can aggregate by intervals of 5 days
    result = []
    current_chunk_income = 0
    current_chunk_expense = 0
    
    # Or just return all days, it looks better on standard charts
    for day in range(1, last_day + 1):
        result.append(ChartDataPoint(
            name=f"{day:02d}/{month:02d}",
            income=days[day]["income"],
            expense=days[day]["expense"]
        ))
        
    return result

@router.get("/donut-chart", response_model=list[CategoryDataPoint])
def get_donut_chart_data(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    _, last_day = calendar.monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, last_day)

    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start_date,
        Transaction.date <= end_date,
        Transaction.type == "expense",
        Transaction.is_paid == True
    ).all()

    # Aggregate by category ID
    cat_totals = {}
    for t in transactions:
        cat_totals[t.category_id] = cat_totals.get(t.category_id, 0) + float(t.amount)

    if not cat_totals:
        return []

    # Get category details
    categories = db.query(Category).filter(Category.id.in_(cat_totals.keys())).all()
    cat_map = {c.id: c for c in categories}

    result = []
    for cat_id, total in cat_totals.items():
        if total > 0 and cat_id in cat_map:
            result.append(CategoryDataPoint(
                name=cat_map[cat_id].name,
                value=total,
                color=cat_map[cat_id].color
            ))
            
    # Sort by value desc
    result.sort(key=lambda x: x.value, reverse=True)
    return result
