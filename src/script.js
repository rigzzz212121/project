let recipes = [];
let favorites = [];

const recipesContainer = document.getElementById("recipesContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const catalogStatus = document.getElementById("catalogStatus");

function readFavorites() {
    try {
        const saved = JSON.parse(localStorage.getItem("favorites") || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

favorites = readFavorites();

function renderRecipes(list, container, showFavoriteButton = true) {
    container.replaceChildren();

    if (list.length === 0) {
        container.textContent = "Рецепты не найдены.";
        return;
    }

    list.forEach(recipe => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const title = document.createElement("h3");
        title.textContent = recipe.title;

        const category = document.createElement("p");
        category.textContent = "Категория: " + recipe.category;

        const ingredients = document.createElement("p");
        ingredients.textContent = "Ингредиенты: " + recipe.ingredients.join(", ");

        const instructions = document.createElement("p");
        instructions.textContent = recipe.instructions;

        card.append(title, category, ingredients, instructions);

        if (showFavoriteButton) {
            const button = document.createElement("button");
            button.type = "button";
            const isFavorite = favorites.includes(recipe.id);
            button.textContent = isFavorite ? "Убрать из избранного" : "В избранное";
            button.setAttribute("aria-pressed", String(isFavorite));
            button.addEventListener("click", () => toggleFavorite(recipe.id));
            card.append(button);
        }

        container.append(card);
    });
}

function toggleFavorite(id) {
    favorites = favorites.includes(id)
        ? favorites.filter(item => item !== id)
        : [...favorites, id];

    try {
        localStorage.setItem("favorites", JSON.stringify(favorites));
    } catch {
        catalogStatus.textContent = "Не удалось сохранить избранное в этом браузере.";
    }
    updateDisplay();
}

function updateDisplay() {
    const searchText = searchInput.value.trim().toLocaleLowerCase("ru");
    const selectedCategory = categoryFilter.value;

    const filteredRecipes = recipes.filter(recipe => {
        const matchesSearch =
            recipe.title.toLocaleLowerCase("ru").includes(searchText) ||
            recipe.ingredients.some(ingredient =>
                ingredient.toLocaleLowerCase("ru").includes(searchText)
            );
        const matchesCategory =
            selectedCategory === "all" || recipe.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    renderRecipes(filteredRecipes, recipesContainer);
    renderRecipes(
        recipes.filter(recipe => favorites.includes(recipe.id)),
        favoritesContainer,
        false
    );
}

function isValidRecipeCatalog(data) {
    if (!Array.isArray(data)) {
        return false;
    }

    const validRecipes = data.every(recipe =>
        recipe !== null &&
        typeof recipe === "object" &&
        Number.isInteger(recipe.id) &&
        typeof recipe.title === "string" &&
        typeof recipe.category === "string" &&
        Array.isArray(recipe.ingredients) &&
        recipe.ingredients.every(ingredient => typeof ingredient === "string") &&
        typeof recipe.instructions === "string"
    );

    return validRecipes && new Set(data.map(recipe => recipe.id)).size === data.length;
}

async function loadRecipes() {
    try {
        const response = await fetch("../data/recipes.json");
        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();
        if (!isValidRecipeCatalog(data)) {
            throw new Error("Invalid recipe data");
        }

        recipes = data;
        catalogStatus.textContent = "Загружено рецептов: " + recipes.length;
        updateDisplay();
    } catch {
        catalogStatus.textContent = "Не удалось загрузить каталог. Обновите страницу позже.";
        recipesContainer.textContent = "Каталог временно недоступен.";
        favoritesContainer.replaceChildren();
    }
}

searchInput.addEventListener("input", updateDisplay);
categoryFilter.addEventListener("change", updateDisplay);
loadRecipes();
