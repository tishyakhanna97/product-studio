from __future__ import annotations

from pathlib import Path
import csv

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .macro_extract import get_nutrition_info
from .models import (
    IngredientMacros,
    MacroBreakdown,
    Recipe,
    RecipeDetail,
    RecipeIngredient,
    RecipeRunRequest,
    RecipeRunResponse,
)
from .recipe_ingestion import transcribe_tiktok_and_extract_recipe
from .recipes_data import RECIPE_DATA

app = FastAPI(title="Recify Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


DATA_DIR = Path(__file__).resolve().parent.parent / "data"
CSV_PATH = DATA_DIR / "recipes.csv"


def _seed_recipes() -> tuple[list[Recipe], dict[int, RecipeDetail]]:
    recipes: list[Recipe] = []
    details: dict[int, RecipeDetail] = {}
    for entry in RECIPE_DATA:
        recipe = Recipe(id=entry["id"], name=entry["name"], macros=entry["macros"])
        recipes.append(recipe)
        details[entry["id"]] = RecipeDetail(
            id=entry["id"],
            name=entry["name"],
            macros=entry["macros"],
            ingredients=entry["ingredients"],
        )
    return recipes, details


def load_recipes_from_csv() -> tuple[list[Recipe], dict[int, RecipeDetail]]:
    if not CSV_PATH.exists():
        return _seed_recipes()

    recipes: list[Recipe] = []
    details: dict[int, RecipeDetail] = {}
    with CSV_PATH.open(newline="", encoding="utf-8") as csv_file:
        reader = csv.DictReader(csv_file)
        for row in reader:
            try:
                macros = MacroBreakdown(
                    protein=int(row["protein"]),
                    carbs=int(row["carbs"]),
                    fat=int(row["fat"]),
                )
                recipe = Recipe(
                    id=int(row["id"]),
                    name=row["name"],
                    macros=macros,
                )
                recipes.append(recipe)
                ingredients_raw = row.get("ingredients", "")
                ingredients = [item.strip() for item in ingredients_raw.split("|") if item.strip()]
                details[recipe.id] = RecipeDetail(
                    id=recipe.id,
                    name=recipe.name,
                    macros=macros,
                    ingredients=ingredients,
                )
            except (KeyError, ValueError):
                continue

    return (recipes, details) if recipes else _seed_recipes()


RECIPES, RECIPE_DETAILS = load_recipes_from_csv()


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/recipes", response_model=list[Recipe])
def list_recipes():
    return RECIPES


@app.get("/recipes/{recipe_id}", response_model=RecipeDetail)
def get_recipe(recipe_id: int):
    recipe = RECIPE_DETAILS.get(recipe_id)
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe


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
