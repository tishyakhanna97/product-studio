from __future__ import annotations

from typing import Any

import requests


def _safe_float(value: Any) -> float | None:
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def get_nutrition_info(item_name: str) -> dict[str, Any]:
    """
    Fetch macro information for a given ingredient name from OpenFoodFacts.

    Returns a dictionary with calories, protein, carbs, and fat per 100g where possible.
    Missing values are returned as None to keep downstream processing simple.
    """
    query = item_name.replace(" ", "+")
    url = (
        "https://world.openfoodfacts.org/cgi/search.pl"
        f"?search_terms={query}&search_simple=1&action=process&json=1"
    )

    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
    except requests.RequestException:
        return {
            "ingredient": item_name,
            "calories": None,
            "protein": None,
            "carbs": None,
            "fat": None,
        }

    products = response.json().get("products", [])
    if not products:
        return {
            "ingredient": item_name,
            "calories": None,
            "protein": None,
            "carbs": None,
            "fat": None,
        }

    nutriments = products[0].get("nutriments", {})
    return {
        "ingredient": item_name,
        "calories": _safe_float(nutriments.get("energy-kcal_100g")),
        "protein": _safe_float(nutriments.get("proteins_100g")),
        "carbs": _safe_float(nutriments.get("carbohydrates_100g")),
        "fat": _safe_float(nutriments.get("fat_100g")),
    }


if __name__ == "__main__":
    # Simple manual test hook for developers.
    user_input = input("Enter the name of a food item: ")
    print(get_nutrition_info(user_input))
