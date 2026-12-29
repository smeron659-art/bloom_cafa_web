"use strict";

var products = [];
var featuredProducts = [];

var productsReady = fetch("../Php/get_foods.php?format=json", {
    cache: "no-store",
    headers: {
        Accept: "application/json"
    }
}).then(async function (response) {
    const result = await response.json();

    if (!response.ok || !result.success || !Array.isArray(result.foods)) {
        throw new Error(result.message || "The menu could not be loaded.");
    }

    products = result.foods.map(function (food) {
        return {
            id: Number(food.food_id),
            name: food.food_name,
            category: String(food.category_name || "").trim().toLowerCase(),
            description: food.description || "",
            price: Number(food.price),
            badge: "",
            badgeClass: "",
            image: food.image || ""
        };
    });
    featuredProducts = products.slice(0, 3).map(function (product) {
        return product.id;
    });

    return products;
});
