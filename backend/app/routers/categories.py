from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.utils.deps import get_current_user
from app.models.user import User
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter(prefix="/api/categories", tags=["categories"])

# Default categories to seed for new users
DEFAULT_CATEGORIES = [
    {"name": "Salário", "color": "#10B981", "icon": "briefcase", "type": "income"},
    {"name": "Freelance", "color": "#22D3EE", "icon": "laptop", "type": "income"},
    {"name": "Investimentos", "color": "#6666FF", "icon": "trending-up", "type": "income"},
    {"name": "Outros", "color": "#B8BAFF", "icon": "plus-circle", "type": "income"},
    {"name": "Alimentação", "color": "#F59E0B", "icon": "utensils", "type": "expense"},
    {"name": "Transporte", "color": "#3B82F6", "icon": "car", "type": "expense"},
    {"name": "Moradia", "color": "#8B5CF6", "icon": "home", "type": "expense"},
    {"name": "Saúde", "color": "#EF4444", "icon": "heart", "type": "expense"},
    {"name": "Educação", "color": "#14B8A6", "icon": "book-open", "type": "expense"},
    {"name": "Lazer", "color": "#EC4899", "icon": "gamepad-2", "type": "expense"},
    {"name": "Assinaturas", "color": "#F97316", "icon": "repeat", "type": "expense"},
]


def seed_default_categories(db: Session, user_id: str):
    """Create default categories for a new user if they have none."""
    existing = db.query(Category).filter(Category.user_id == user_id).first()
    if existing:
        return
    for cat in DEFAULT_CATEGORIES:
        db_cat = Category(user_id=user_id, is_default=True, **cat)
        db.add(db_cat)
    db.commit()


@router.get("/", response_model=list[CategoryResponse])
def list_categories(
    type: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Seed defaults on first access
    seed_default_categories(db, current_user.id)

    query = db.query(Category).filter(Category.user_id == current_user.id)
    if type:
        query = query.filter(Category.type == type)
    return query.order_by(Category.name).all()


@router.post("/", response_model=CategoryResponse)
def create_category(
    category: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_cat = Category(user_id=current_user.id, **category.model_dump())
    db.add(db_cat)
    db.commit()
    db.refresh(db_cat)
    return db_cat


@router.put("/{category_id}", response_model=CategoryResponse)
def update_category(
    category_id: str,
    category: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_cat = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id
    ).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Categoria não encontrada")

    update_data = category.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_cat, key, value)

    db.commit()
    db.refresh(db_cat)
    return db_cat


@router.delete("/{category_id}")
def delete_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_cat = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == current_user.id
    ).first()
    if not db_cat:
        raise HTTPException(status_code=404, detail="Categoria não encontrada")

    db.delete(db_cat)
    db.commit()
    return {"detail": "Categoria excluída"}
