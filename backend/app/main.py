from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Recify Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MacroBreakdown(BaseModel):
    protein: int
    carbs: int
    fat: int


class Recipe(BaseModel):
    id: int
    name: str
    macros: MacroBreakdown


RECIPES = [
    Recipe(
        id=1,
        name="Mediterranean Chickpea Bowl",
        macros=MacroBreakdown(protein=22, carbs=48, fat=14),
    ),
    Recipe(
        id=2,
        name="Spicy Salmon Tacos",
        macros=MacroBreakdown(protein=28, carbs=35, fat=18),
    ),
    Recipe(
        id=3,
        name="Green Goddess Smoothie",
        macros=MacroBreakdown(protein=12, carbs=30, fat=9),
    ),
]


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/recipes", response_model=list[Recipe])
def list_recipes():
    return RECIPES
