from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import extract
from datetime import date
from pydantic import BaseModel
import calendar
import io
import csv

from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.models.category import Category
from app.models.account import Account

router = APIRouter(prefix="/api/reports", tags=["reports"])

class AnnualSummaryPoint(BaseModel):
    month: str
    income: float
    expense: float

class CategoryRankingPoint(BaseModel):
    category_name: str
    amount: float
    color: str

@router.get("/annual-summary", response_model=list[AnnualSummaryPoint])
def get_annual_summary(
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    months_pt = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    
    # Get all paid transactions for the year
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        extract('year', Transaction.date) == year,
        Transaction.is_paid == True
    ).all()

    # Initialize data array
    summary = {m: {"income": 0.0, "expense": 0.0} for m in range(1, 13)}

    for t in transactions:
        month = t.date.month
        if t.type == "income":
            summary[month]["income"] += float(t.amount)
        elif t.type == "expense":
            summary[month]["expense"] += float(t.amount)

    result = []
    for m in range(1, 13):
        result.append(AnnualSummaryPoint(
            month=months_pt[m-1],
            income=summary[m]["income"],
            expense=summary[m]["expense"]
        ))
        
    return result

@router.get("/category-ranking", response_model=list[CategoryRankingPoint])
def get_category_ranking(
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Expenses only
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        extract('year', Transaction.date) == year,
        Transaction.type == "expense",
        Transaction.is_paid == True
    ).all()

    cat_totals = {}
    for t in transactions:
        cat_totals[t.category_id] = cat_totals.get(t.category_id, 0) + float(t.amount)

    if not cat_totals:
        return []

    categories = db.query(Category).filter(Category.id.in_(cat_totals.keys())).all()
    cat_map = {c.id: c for c in categories}

    result = []
    for cat_id, total in cat_totals.items():
        if cat_id in cat_map:
            result.append(CategoryRankingPoint(
                category_name=cat_map[cat_id].name,
                amount=total,
                color=cat_map[cat_id].color
            ))

    result.sort(key=lambda x: x.amount, reverse=True)
    return result

@router.get("/export")
def export_transactions_csv(
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    transactions = db.query(Transaction).filter(
        Transaction.user_id == current_user.id,
        extract('year', Transaction.date) == year
    ).order_by(Transaction.date.asc()).all()

    # Fetch categories and accounts for names
    categories = {c.id: c.name for c in db.query(Category).filter(Category.user_id == current_user.id).all()}
    accounts = {a.id: a.name for a in db.query(Account).filter(Account.user_id == current_user.id).all()}

    output = io.StringIO()
    writer = csv.writer(output, delimiter=';')
    writer.writerow(['Data', 'Descrição', 'Categoria', 'Conta', 'Tipo', 'Status', 'Valor'])

    for t in transactions:
        date_str = t.date.strftime('%d/%m/%Y')
        cat_name = categories.get(t.category_id, "N/A")
        acc_name = accounts.get(t.account_id, "N/A")
        type_str = "Receita" if t.type == "income" else "Despesa"
        status_str = "Pago" if t.is_paid else "Pendente"
        
        # Format amount to pt-BR format (e.g. 1500,50)
        amount_str = f"{float(t.amount):.2f}".replace('.', ',')
        
        writer.writerow([date_str, t.description, cat_name, acc_name, type_str, status_str, amount_str])

    output.seek(0)
    response = StreamingResponse(iter([output.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = f"attachment; filename=transacoes_{year}.csv"
    return response
