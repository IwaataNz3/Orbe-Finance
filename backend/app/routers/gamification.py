from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.gamification import UserAchievement, UserStats
from app.models.transaction import Transaction
from app.models.category import Category
from app.models.account import Account
from app.models.subscription import Subscription

router = APIRouter(prefix="/api/gamification", tags=["gamification"])

# ============================
# DEFINIÇÃO DAS CONQUISTAS
# ============================
ACHIEVEMENTS = [
    {
        "key": "first_account",
        "title": "Primeiro Passo",
        "description": "Criou sua primeira conta bancária.",
        "icon": "🏦",
        "check": lambda stats: stats.get("accounts", 0) >= 1
    },
    {
        "key": "first_category",
        "title": "Organizador",
        "description": "Criou sua primeira categoria.",
        "icon": "🏷️",
        "check": lambda stats: stats.get("categories", 0) >= 1
    },
    {
        "key": "first_transaction",
        "title": "Iniciante",
        "description": "Registrou sua primeira transação.",
        "icon": "📝",
        "check": lambda stats: stats.get("transactions", 0) >= 1
    },
    {
        "key": "ten_transactions",
        "title": "Comprometido",
        "description": "Registrou 10 transações.",
        "icon": "🔥",
        "check": lambda stats: stats.get("transactions", 0) >= 10
    },
    {
        "key": "fifty_transactions",
        "title": "Mestre das Finanças",
        "description": "Registrou 50 transações.",
        "icon": "👑",
        "check": lambda stats: stats.get("transactions", 0) >= 50
    },
    {
        "key": "five_categories",
        "title": "Catalogador",
        "description": "Criou 5 categorias diferentes.",
        "icon": "📚",
        "check": lambda stats: stats.get("categories", 0) >= 5
    },
    {
        "key": "three_accounts",
        "title": "Diversificado",
        "description": "Possui 3 contas cadastradas.",
        "icon": "💳",
        "check": lambda stats: stats.get("accounts", 0) >= 3
    },
    {
        "key": "first_subscription",
        "title": "Assinante",
        "description": "Cadastrou sua primeira assinatura.",
        "icon": "📅",
        "check": lambda stats: stats.get("subscriptions", 0) >= 1
    },
    {
        "key": "budget_warrior",
        "title": "Guerreiro do Orçamento",
        "description": "Mais de R$ 1.000 em receitas registradas.",
        "icon": "⚔️",
        "check": lambda stats: stats.get("total_income", 0) >= 1000
    },
    {
        "key": "saver",
        "title": "Poupador",
        "description": "Saldo positivo: receitas superam despesas.",
        "icon": "🐷",
        "check": lambda stats: stats.get("total_income", 0) > stats.get("total_expense", 0) and stats.get("total_income", 0) > 0
    },
]

class AchievementResponse(BaseModel):
    key: str
    title: str
    description: str
    icon: str
    unlocked: bool
    unlocked_at: Optional[datetime] = None

class MissionResponse(BaseModel):
    title: str
    description: str
    current: int
    target: int
    completed: bool

class GamificationSummary(BaseModel):
    achievements: list[AchievementResponse]
    missions: list[MissionResponse]
    unlocked_count: int
    total_count: int

def _get_user_stats(db: Session, user_id: str) -> dict:
    """Gather all stats needed for achievement checks."""
    transactions = db.query(Transaction).filter(Transaction.user_id == user_id).all()
    categories = db.query(Category).filter(Category.user_id == user_id).count()
    accounts = db.query(Account).filter(Account.user_id == user_id).count()
    subscriptions = db.query(Subscription).filter(Subscription.user_id == user_id).count()
    
    total_income = sum(float(t.amount) for t in transactions if t.type == "income" and t.is_paid)
    total_expense = sum(float(t.amount) for t in transactions if t.type == "expense" and t.is_paid)
    
    return {
        "transactions": len(transactions),
        "categories": categories,
        "accounts": accounts,
        "subscriptions": subscriptions,
        "total_income": total_income,
        "total_expense": total_expense,
    }

def _build_missions(stats: dict) -> list[MissionResponse]:
    """Build dynamic missions based on current progress."""
    missions = []
    
    # Mission 1: Register transactions
    tx_count = stats.get("transactions", 0)
    if tx_count < 10:
        missions.append(MissionResponse(
            title="Registre 10 transações",
            description="Lance receitas e despesas para ter controle total.",
            current=tx_count,
            target=10,
            completed=False
        ))
    elif tx_count < 50:
        missions.append(MissionResponse(
            title="Registre 50 transações",
            description="Quanto mais dados, melhor a análise!",
            current=tx_count,
            target=50,
            completed=False
        ))
    else:
        missions.append(MissionResponse(
            title="50 transações registradas!",
            description="Você é um mestre da organização financeira.",
            current=50,
            target=50,
            completed=True
        ))

    # Mission 2: Create categories
    cat_count = stats.get("categories", 0)
    if cat_count < 5:
        missions.append(MissionResponse(
            title="Crie 5 categorias",
            description="Organize suas finanças com categorias personalizadas.",
            current=cat_count,
            target=5,
            completed=False
        ))
    else:
        missions.append(MissionResponse(
            title="5 categorias criadas!",
            description="Suas finanças estão bem organizadas.",
            current=5,
            target=5,
            completed=True
        ))

    # Mission 3: Positive balance
    income = stats.get("total_income", 0)
    expense = stats.get("total_expense", 0)
    if income <= expense or income == 0:
        missions.append(MissionResponse(
            title="Feche no positivo",
            description="Faça suas receitas superarem as despesas.",
            current=int(income),
            target=int(max(expense, 1)),
            completed=False
        ))
    else:
        missions.append(MissionResponse(
            title="Saldo positivo!",
            description="Parabéns, você está no azul!",
            current=int(income),
            target=int(expense),
            completed=True
        ))

    return missions

@router.get("/", response_model=GamificationSummary)
def get_gamification(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    stats = _get_user_stats(db, current_user.id)
    
    # Get already unlocked achievements
    unlocked_records = db.query(UserAchievement).filter(
        UserAchievement.user_id == current_user.id
    ).all()
    unlocked_map = {r.achievement_key: r.unlocked_at for r in unlocked_records}
    
    # Check and unlock new achievements
    achievements_response = []
    newly_unlocked = []
    
    for ach in ACHIEVEMENTS:
        is_unlocked = ach["key"] in unlocked_map
        
        if not is_unlocked and ach["check"](stats):
            # Unlock it now!
            new_record = UserAchievement(
                user_id=current_user.id,
                achievement_key=ach["key"]
            )
            db.add(new_record)
            is_unlocked = True
            newly_unlocked.append(ach["key"])
        
        achievements_response.append(AchievementResponse(
            key=ach["key"],
            title=ach["title"],
            description=ach["description"],
            icon=ach["icon"],
            unlocked=is_unlocked,
            unlocked_at=unlocked_map.get(ach["key"])
        ))
    
    if newly_unlocked:
        db.commit()
    
    # Build missions
    missions = _build_missions(stats)
    
    unlocked_count = sum(1 for a in achievements_response if a.unlocked)
    
    return GamificationSummary(
        achievements=achievements_response,
        missions=missions,
        unlocked_count=unlocked_count,
        total_count=len(ACHIEVEMENTS)
    )
