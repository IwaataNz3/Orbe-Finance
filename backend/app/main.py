from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, categories, accounts, transactions, dashboard, subscriptions, reports, gamification, insights, users
from app.database import engine, Base

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Orbe — Finance Dashboard API")

# Configure CORS to allow all origins temporarily for Vercel deploy
origins = [
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(categories.router)
app.include_router(accounts.router)
app.include_router(transactions.router)
app.include_router(dashboard.router)
app.include_router(subscriptions.router)
app.include_router(reports.router)
app.include_router(gamification.router)
app.include_router(insights.router)

@app.get("/")
def read_root():
    return {"message": "Orbe Finance Dashboard API"}
