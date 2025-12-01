from __future__ import annotations

from .models import MacroBreakdown


RECIPE_DATA = [
    {
        "id": 1,
        "name": "Tofu with Beef",
        "macros": MacroBreakdown(protein=37, carbs=51, fat=13),
        "ingredients": [
            "Beef 96% Lean - 1 lb",
            "Tofu Extra Firm - 1 block",
            "Yellow Onion - 1 cup, diced",
            "Avocado - 1 medium",
            "Romaine Lettuce - 2 cups, chopped",
            "Cucumber - 1 medium, chopped",
        ],
    },
    {
        "id": 2,
        "name": "Mediterranean Chickpea Bowl",
        "macros": MacroBreakdown(protein=22, carbs=48, fat=14),
        "ingredients": [
            "Chickpeas - 1 can",
            "Cherry Tomatoes - 1 cup, halved",
            "Cucumber - 1 cup, diced",
            "Feta Cheese - 1/4 cup, crumbled",
            "Olive Oil - 2 tbsp",
            "Fresh Parsley - 2 tbsp, chopped",
        ],
    },
    {
        "id": 3,
        "name": "Spicy Salmon Tacos",
        "macros": MacroBreakdown(protein=28, carbs=35, fat=18),
        "ingredients": [
            "Salmon Fillet - 1 lb",
            "Corn Tortillas - 8",
            "Cabbage Slaw - 2 cups",
            "Chipotle Mayo - 3 tbsp",
            "Lime - 1, wedged",
            "Avocado - 1, sliced",
        ],
    },
    {
        "id": 4,
        "name": "Green Goddess Smoothie",
        "macros": MacroBreakdown(protein=12, carbs=30, fat=9),
        "ingredients": [
            "Spinach - 2 cups",
            "Greek Yogurt - 1/2 cup",
            "Banana - 1",
            "Pineapple - 1/2 cup, frozen",
            "Almond Milk - 1 cup",
            "Chia Seeds - 1 tbsp",
        ],
    },
    {
        "id": 5,
        "name": "Hearty Lentil Soup",
        "macros": MacroBreakdown(protein=24, carbs=40, fat=8),
        "ingredients": [
            "Brown Lentils - 1 cup, dried",
            "Carrots - 2, diced",
            "Celery - 2 stalks, diced",
            "Yellow Onion - 1, chopped",
            "Vegetable Broth - 6 cups",
            "Tomato Paste - 2 tbsp",
        ],
    },
]
