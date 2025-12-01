from __future__ import annotations

import csv
from pathlib import Path
from typing import List

from app.models import Recipe
from app.recipes_data import RECIPE_DATA


DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)
CSV_PATH = DATA_DIR / "recipes.csv"


RecipeWithIngredients = dict[str, Recipe | List[str]]


RECIPES: list[RecipeWithIngredients] = [
    {
        "recipe": Recipe(id=data["id"], name=data["name"], macros=data["macros"]),
        "ingredients": data["ingredients"],
    }
    for data in RECIPE_DATA
]


def format_ingredients(ingredients: List[str]) -> str:
    return " | ".join(ingredients)


def generate_csv(path: Path = CSV_PATH) -> Path:
    fieldnames = ["id", "name", "protein", "carbs", "fat", "ingredients"]
    with path.open("w", newline="", encoding="utf-8") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
        writer.writeheader()
        for record in RECIPES:
            recipe: Recipe = record["recipe"]
            ingredients: List[str] = record["ingredients"]  # type: ignore[assignment]
            writer.writerow(
                {
                    "id": recipe.id,
                    "name": recipe.name,
                    "protein": recipe.macros.protein,
                    "carbs": recipe.macros.carbs,
                    "fat": recipe.macros.fat,
                    "ingredients": format_ingredients(ingredients),
                }
            )
    return path


if __name__ == "__main__":
    output_path = generate_csv()
    print(f"Wrote {len(RECIPES)} recipes to {output_path}")
