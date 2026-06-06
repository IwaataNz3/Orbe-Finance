from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.subscription import Subscription
from app.schemas.subscription import SubscriptionCreate, SubscriptionUpdate, SubscriptionResponse

router = APIRouter(prefix="/api/subscriptions", tags=["subscriptions"])

@router.get("/", response_model=list[SubscriptionResponse])
def list_subscriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Subscription).filter(
        Subscription.user_id == current_user.id
    ).order_by(Subscription.billing_day.asc()).all()

@router.post("/", response_model=SubscriptionResponse)
def create_subscription(
    sub: SubscriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_sub = Subscription(user_id=current_user.id, **sub.model_dump())
    db.add(db_sub)
    db.commit()
    db.refresh(db_sub)
    return db_sub

@router.put("/{sub_id}", response_model=SubscriptionResponse)
def update_subscription(
    sub_id: str,
    sub: SubscriptionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_sub = db.query(Subscription).filter(
        Subscription.id == sub_id,
        Subscription.user_id == current_user.id
    ).first()
    
    if not db_sub:
        raise HTTPException(status_code=404, detail="Assinatura não encontrada")

    update_data = sub.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_sub, key, value)

    db.commit()
    db.refresh(db_sub)
    return db_sub

@router.delete("/{sub_id}")
def delete_subscription(
    sub_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_sub = db.query(Subscription).filter(
        Subscription.id == sub_id,
        Subscription.user_id == current_user.id
    ).first()
    
    if not db_sub:
        raise HTTPException(status_code=404, detail="Assinatura não encontrada")

    db.delete(db_sub)
    db.commit()
    return {"detail": "Assinatura excluída"}
