from __future__ import annotations

from pydantic import BaseModel, HttpUrl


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


class RecipeDetail(BaseModel):
    id: int
    name: str
    macros: MacroBreakdown
    ingredients: list[str]
