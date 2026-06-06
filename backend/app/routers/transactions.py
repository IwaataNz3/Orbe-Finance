from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import date
from typing import Optional
from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionUpdate, TransactionResponse

router = APIRouter(prefix="/api/transactions", tags=["transactions"])

@router.get("/", response_model=list[TransactionResponse])
def list_transactions(
    month: int = Query(None, description="Month (1-12)"),
    year: int = Query(None, description="Year (YYYY)"),
    type: str = Query(None, description="income or expense"),
    account_id: str = Query(None),
    category_id: str = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Transaction).filter(Transaction.user_id == current_user.id)
    
    if month and year:
        # Extract function depends on the DB dialect, but for SQLite/Postgres we can use date logic
        # For universal simple support we can just filter by date ranges
        import calendar
        _, last_day = calendar.monthrange(year, month)
        start_date = date(year, month, 1)
        end_date = date(year, month, last_day)
        query = query.filter(Transaction.date >= start_date, Transaction.date <= end_date)
        
    if type:
        query = query.filter(Transaction.type == type)
    if account_id:
        query = query.filter(Transaction.account_id == account_id)
    if category_id:
        query = query.filter(Transaction.category_id == category_id)
        
    return query.order_by(Transaction.date.desc(), Transaction.created_at.desc()).all()


@router.post("/", response_model=TransactionResponse)
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_trans = Transaction(user_id=current_user.id, **transaction.model_dump())
    db.add(db_trans)
    db.commit()
    db.refresh(db_trans)
    return db_trans


@router.put("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: str,
    transaction: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_trans = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()
    
    if not db_trans:
        raise HTTPException(status_code=404, detail="Transação não encontrada")

    update_data = transaction.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_trans, key, value)

    db.commit()
    db.refresh(db_trans)
    return db_trans


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_trans = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()
    
    if not db_trans:
        raise HTTPException(status_code=404, detail="Transação não encontrada")

    db.delete(db_trans)
    db.commit()
    return {"detail": "Transação excluída"}
