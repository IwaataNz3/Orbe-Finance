from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.account import Account
from app.schemas.account import AccountCreate, AccountUpdate, AccountResponse

router = APIRouter(prefix="/api/accounts", tags=["accounts"])


@router.get("/", response_model=list[AccountResponse])
def list_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Account).filter(
        Account.user_id == current_user.id
    ).order_by(Account.name).all()


@router.post("/", response_model=AccountResponse)
def create_account(
    account: AccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_acc = Account(user_id=current_user.id, **account.model_dump())
    db.add(db_acc)
    db.commit()
    db.refresh(db_acc)
    return db_acc


@router.put("/{account_id}", response_model=AccountResponse)
def update_account(
    account_id: str,
    account: AccountUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_acc = db.query(Account).filter(
        Account.id == account_id,
        Account.user_id == current_user.id
    ).first()
    if not db_acc:
        raise HTTPException(status_code=404, detail="Conta não encontrada")

    update_data = account.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_acc, key, value)

    db.commit()
    db.refresh(db_acc)
    return db_acc


@router.delete("/{account_id}")
def delete_account(
    account_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_acc = db.query(Account).filter(
        Account.id == account_id,
        Account.user_id == current_user.id
    ).first()
    if not db_acc:
        raise HTTPException(status_code=404, detail="Conta não encontrada")

    db.delete(db_acc)
    db.commit()
    return {"detail": "Conta excluída"}
