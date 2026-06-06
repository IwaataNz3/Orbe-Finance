from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import date, timedelta
import calendar

from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.models.category import Category
from app.models.subscription import Subscription
from app.models.account import Account

router = APIRouter(prefix="/api/insights", tags=["insights"])

# ============================
# 1. ORBE INSIGHTS
# ============================
class InsightCard(BaseModel):
    type: str     # "warning", "success", "info"
    title: str
    message: str
    icon: str     # emoji

@router.get("/tips", response_model=list[InsightCard])
def get_insights(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    insights = []
    
    # Get current month transactions
    _, last_day = calendar.monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, last_day)
    
    curr_txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start,
        Transaction.date <= end,
        Transaction.is_paid == True
    ).all()
    
    curr_income = sum(float(t.amount) for t in curr_txs if t.type == "income")
    curr_expense = sum(float(t.amount) for t in curr_txs if t.type == "expense")
    
    # Get previous month transactions for comparison
    if month == 1:
        prev_month, prev_year = 12, year - 1
    else:
        prev_month, prev_year = month - 1, year
    _, prev_last = calendar.monthrange(prev_year, prev_month)
    prev_start = date(prev_year, prev_month, 1)
    prev_end = date(prev_year, prev_month, prev_last)
    
    prev_txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= prev_start,
        Transaction.date <= prev_end,
        Transaction.is_paid == True
    ).all()
    prev_expense = sum(float(t.amount) for t in prev_txs if t.type == "expense")
    
    # Insight: Compare expense with previous month
    if prev_expense > 0 and curr_expense > 0:
        diff_pct = ((curr_expense - prev_expense) / prev_expense) * 100
        if diff_pct > 10:
            insights.append(InsightCard(
                type="warning",
                title="Gastos em alta",
                message=f"Você gastou {diff_pct:.0f}% a mais este mês comparado ao anterior.",
                icon="📈"
            ))
        elif diff_pct < -10:
            insights.append(InsightCard(
                type="success",
                title="Economia detectada",
                message=f"Você economizou {abs(diff_pct):.0f}% em relação ao mês passado. Parabéns!",
                icon="🎉"
            ))
    
    # Insight: Positive/negative balance
    balance = curr_income - curr_expense
    if curr_income > 0 and balance > 0:
        insights.append(InsightCard(
            type="success",
            title="Saldo positivo",
            message=f"Você está R$ {balance:,.2f} no azul este mês. Continue assim!",
            icon="💚"
        ))
    elif curr_expense > curr_income and curr_expense > 0:
        insights.append(InsightCard(
            type="warning",
            title="Atenção ao saldo",
            message=f"Suas despesas superam as receitas em R$ {abs(balance):,.2f} este mês.",
            icon="⚠️"
        ))
    
    # Insight: Top spending category
    cat_totals = {}
    for t in curr_txs:
        if t.type == "expense":
            cat_totals[t.category_id] = cat_totals.get(t.category_id, 0) + float(t.amount)
    
    if cat_totals:
        top_cat_id = max(cat_totals, key=cat_totals.get)
        top_cat = db.query(Category).filter(Category.id == top_cat_id).first()
        if top_cat:
            insights.append(InsightCard(
                type="info",
                title="Maior gasto do mês",
                message=f"A categoria \"{top_cat.name}\" liderou seus gastos com R$ {cat_totals[top_cat_id]:,.2f}.",
                icon="🏷️"
            ))
    
    # Insight: Subscriptions total
    subs = db.query(Subscription).filter(
        Subscription.user_id == current_user.id,
        Subscription.is_active == True
    ).all()
    if subs:
        sub_total = sum(float(s.amount) for s in subs)
        if curr_expense > 0:
            sub_pct = (sub_total / curr_expense) * 100
            insights.append(InsightCard(
                type="info",
                title="Custos fixos",
                message=f"Suas assinaturas (R$ {sub_total:,.2f}) representam {sub_pct:.0f}% das despesas do mês.",
                icon="📅"
            ))
    
    # If no insights, add an encouraging one
    if not insights:
        insights.append(InsightCard(
            type="info",
            title="Comece a registrar",
            message="Adicione transações para receber insights personalizados sobre suas finanças.",
            icon="✨"
        ))
    
    return insights


# ============================
# 2. BUDGET PER CATEGORY
# ============================
class BudgetStatus(BaseModel):
    category_id: str
    category_name: str
    color: str
    budget: float
    spent: float
    percentage: float
    status: str  # "ok", "warning", "danger"

@router.get("/budgets", response_model=list[BudgetStatus])
def get_budget_status(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Get categories that have a budget set
    categories = db.query(Category).filter(
        Category.user_id == current_user.id,
        Category.type == "expense",
        Category.budget != None,
        Category.budget > 0
    ).all()
    
    if not categories:
        return []
    
    _, last_day = calendar.monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, last_day)
    
    result = []
    for cat in categories:
        txs = db.query(Transaction).filter(
            Transaction.user_id == current_user.id,
            Transaction.category_id == cat.id,
            Transaction.date >= start,
            Transaction.date <= end,
            Transaction.type == "expense",
            Transaction.is_paid == True
        ).all()
        
        spent = sum(float(t.amount) for t in txs)
        pct = (spent / float(cat.budget)) * 100 if cat.budget > 0 else 0
        
        if pct >= 100:
            status = "danger"
        elif pct >= 80:
            status = "warning"
        else:
            status = "ok"
        
        result.append(BudgetStatus(
            category_id=cat.id,
            category_name=cat.name,
            color=cat.color,
            budget=float(cat.budget),
            spent=spent,
            percentage=min(pct, 100),
            status=status
        ))
    
    result.sort(key=lambda x: x.percentage, reverse=True)
    return result


# ============================
# 3. FINANCIAL CALENDAR
# ============================
class CalendarDay(BaseModel):
    day: int
    income: float
    expense: float
    has_subscription: bool

@router.get("/calendar", response_model=list[CalendarDay])
def get_financial_calendar(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    _, last_day = calendar.monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, last_day)
    
    txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start,
        Transaction.date <= end
    ).all()
    
    subs = db.query(Subscription).filter(
        Subscription.user_id == current_user.id,
        Subscription.is_active == True
    ).all()
    sub_days = {s.billing_day for s in subs}
    
    days = {}
    for d in range(1, last_day + 1):
        days[d] = {"income": 0.0, "expense": 0.0}
    
    for t in txs:
        day = t.date.day
        if t.type == "income":
            days[day]["income"] += float(t.amount)
        elif t.type == "expense":
            days[day]["expense"] += float(t.amount)
    
    result = []
    for d in range(1, last_day + 1):
        result.append(CalendarDay(
            day=d,
            income=days[d]["income"],
            expense=days[d]["expense"],
            has_subscription=(d in sub_days)
        ))
    
    return result


# ============================
# 4. CASH FLOW FORECAST
# ============================
class ForecastPoint(BaseModel):
    day: str
    actual: float | None = None
    projected: float | None = None

@router.get("/forecast", response_model=list[ForecastPoint])
def get_cashflow_forecast(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    _, last_day = calendar.monthrange(year, month)
    start = date(year, month, 1)
    end = date(year, month, last_day)
    today = date.today()
    
    # Get all accounts balance
    accounts = db.query(Account).filter(Account.user_id == current_user.id).all()
    initial_balance = sum(float(a.initial_balance or 0) for a in accounts)
    
    # Get all historical paid transactions BEFORE this month
    hist_txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date < start,
        Transaction.is_paid == True
    ).all()
    
    balance_before_month = initial_balance
    for t in hist_txs:
        if t.type == "income":
            balance_before_month += float(t.amount)
        else:
            balance_before_month -= float(t.amount)
    
    # Get this month's transactions
    month_txs = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        Transaction.date >= start,
        Transaction.date <= end,
        Transaction.is_paid == True
    ).all()
    
    # Daily movements
    daily = {d: 0.0 for d in range(1, last_day + 1)}
    for t in month_txs:
        if t.type == "income":
            daily[t.date.day] += float(t.amount)
        else:
            daily[t.date.day] -= float(t.amount)
    
    # Get subscriptions for projecting future expenses
    subs = db.query(Subscription).filter(
        Subscription.user_id == current_user.id,
        Subscription.is_active == True
    ).all()
    
    # Determine current day in this month context
    if today.year == year and today.month == month:
        current_day = today.day
    elif date(year, month, 1) < today:
        current_day = last_day  # past month, all actual
    else:
        current_day = 0  # future month, all projected
    
    result = []
    running_balance = balance_before_month
    
    for d in range(1, last_day + 1):
        running_balance += daily[d]
        day_label = f"{d:02d}/{month:02d}"
        
        if d <= current_day:
            result.append(ForecastPoint(
                day=day_label,
                actual=round(running_balance, 2),
                projected=round(running_balance, 2) if d == current_day else None
            ))
        else:
            # Project: subtract subscriptions on their billing days
            sub_deductions = sum(float(s.amount) for s in subs if s.billing_day == d)
            running_balance -= sub_deductions
            result.append(ForecastPoint(
                day=day_label,
                actual=None,
                projected=round(running_balance, 2)
            ))
    
    return result
