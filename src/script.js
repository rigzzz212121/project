
const recipes = [
    {
        id: 1,
        title: "Омлет",
        category: "Завтраки",
        ingredients: ["Яйца", "Молоко", "Соль"],
        instructions: "Взбей яйца с молоком и солью. Обжарь на сковороде до готовности."
    },
    {
        id: 2,
        title: "Куриный суп",
        category: "Обеды",
        ingredients: ["Курица", "Картофель", "Морковь", "Лук"],
        instructions: "Отвари курицу, добавь овощи и вари до их мягкости."
    },
    {
        id: 3,
        title: "Паста с сыром",
        category: "Ужины",
        ingredients: ["Макароны", "Сыр", "Сливки"],
        instructions: "Отвари макароны. Добавь сливки и тёртый сыр, перемешай."
    },
    {
        id: 4,
        title: "Сырники",
        category: "Завтраки",
        ingredients: ["Творог", "Яйцо", "Мука", "Сахар"],
        instructions: "Смешай ингредиенты, сформируй сырники и обжарь с двух сторон."
    },
    {
        id: 5,
        title: "Шоколадный кекс",
        category: "Десерты",
        ingredients: ["Мука", "Какао", "Яйца", "Сахар"],
        instructions: "Смешай ингредиенты и выпекай в духовке до готовности."
    }
];

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

const recipesContainer = document.getElementById("recipesContainer");
const favoritesContainer = document.getElementById("favoritesContainer");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

function renderRecipes(list, container, showFavoriteButton = true) {
    container.innerHTML = "";

    if (list.length === 0) {
        container.textContent = "Рецепты не найдены.";
        return;
    }

    list.forEach(recipe => {
        const card = document.createElement("div");
        card.className = "recipe-card";

        const title = document.createElement("h3");
        title.textContent = recipe.title;

title.style.cursor = "pointer";

title.addEventListener("click", () => {
    alert(
        recipe.title + "\n\nИнгредиенты:\n" +
        recipe.ingredients.join(", ") +
        "\n\nПриготовление:\n" +
        recipe.instructions
    );
});

        const category = document.createElement("p");
        category.textContent = "Категория: " + recipe.category;

        const ingredients = document.createElement("p");
        ingredients.textContent = "Ингредиенты: " + recipe.ingredients.join(", ");

        const instructions = document.createElement("p");
        instructions.textContent = recipe.instructions;

        card.append(title, category, ingredients, instructions);

        if (showFavoriteButton) {
            const button = document.createElement("button");
            const isFavorite = favorites.includes(recipe.id);

            button.textContent = isFavorite
                ? "Убрать из избранного"
                : "В избранное";

            button.addEventListener("click", () => toggleFavorite(recipe.id));
            card.append(button);
        }

        container.append(card);
    });
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateDisplay();
}

function updateDisplay() {
    const searchText = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;

    const filteredRecipes = recipes.filter(recipe => {
        const matchesSearch =
            recipe.title.toLowerCase().includes(searchText) ||
            recipe.ingredients.some(ingredient =>
                ingredient.toLowerCase().includes(searchText)
            );

        const matchesCategory =
            selectedCategory === "all" ||
            recipe.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    renderRecipes(filteredRecipes, recipesContainer);

    const favoriteRecipes = recipes.filter(recipe =>
        favorites.includes(recipe.id)
    );

    renderRecipes(favoriteRecipes, favoritesContainer, false);
}

searchInput.addEventListener("input", updateDisplay);
categoryFilter.addEventListener("change", updateDisplay);

updateDisplay();
