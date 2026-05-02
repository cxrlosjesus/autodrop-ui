from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import listings, market, deals, insights

app = FastAPI(title="AutoPulse API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(listings.router)
app.include_router(market.router)
app.include_router(deals.router)
app.include_router(insights.router)


@app.get("/health")
def health():
    return {"status": "ok"}
