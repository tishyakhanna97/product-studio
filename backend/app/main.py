from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl

from .macro_extract import get_nutrition_info
from .recipe_ingestion import transcribe_tiktok_and_extract_recipe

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


class RecipeIngredient(BaseModel):
    name: str
    amount: str
    unit: str
    notes: str


class IngredientMacros(BaseModel):
    ingredient: str
    calories: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None


class RecipeRunRequest(BaseModel):
    url: HttpUrl


class RecipeRunResponse(BaseModel):
    title: str
    servings: str
    ingredients: list[RecipeIngredient]
    steps: list[str]
    notes: list[str]
    macros: list[IngredientMacros]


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


def run_recipe_flow(url: str) -> RecipeRunResponse:
    """Orchestrate ingestion, recipe extraction, and macro enrichment."""
    recipe_data = transcribe_tiktok_and_extract_recipe(url)

    ingredients = [
        RecipeIngredient(
            name=ingredient.get("name", "Ingredient"),
            amount=ingredient.get("amount", ""),
            unit=ingredient.get("unit", ""),
            notes=ingredient.get("notes", ""),
        )
        for ingredient in recipe_data.get("ingredients", [])
    ]
    macros = [IngredientMacros(**get_nutrition_info(ingredient.name)) for ingredient in ingredients]
    return RecipeRunResponse(
        title=recipe_data.get("title", "Recipe"),
        servings=recipe_data.get("servings", ""),
        ingredients=ingredients,
        steps=recipe_data.get("steps", []),
        notes=recipe_data.get("notes", []),
        macros=macros,
    )


@app.post("/recipes/run", response_model=RecipeRunResponse)
def run_recipe(request: RecipeRunRequest):
    try:
        return run_recipe_flow(str(request.url))
    except Exception as exc:  # pragma: no cover - simple guard rail
        raise HTTPException(status_code=500, detail=str(exc)) from exc
