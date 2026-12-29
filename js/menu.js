
 


 

const menuGrid = document.getElementById("menuProductGrid");

const menuSearch = document.getElementById("menuSearch");

const sortProducts = document.getElementById("sortProducts");

const productCount = document.getElementById("productCount");

const menuCartList = document.getElementById("menuCartList");

const menuSubtotal = document.getElementById("menuSubtotal");

const headerCartCount = document.getElementById("headerCartCount");

const categoryButtons = document.querySelectorAll("[data-category]");

const clearFilters = document.getElementById("clearFilters");

const menuCart = document.getElementById("shoppingCart");


 

function loadMenuCart() {

    try {

        const saved = localStorage.getItem("bloomCart");

        if (saved !== null) {

            const parsed = JSON.parse(saved);

            if (
                parsed &&
                typeof parsed === "object" &&
                !Array.isArray(parsed)
            ) {
                return parsed;
            }

        }

    } catch (error) {

        console.error("Cart loading error:", error);

    }

    return {};

}

let menuCartData = loadMenuCart();
let menuProducts = [];


 

let selectedCategory = "all";

let searchTerm = "";


 

function menuPrice(price) {

    const amount = Number(price).toFixed(2).replace(/\.?0+$/, "");
    return amount + " birr ETB";

}


 

function displayMenuProducts() {

    let filteredProducts = menuProducts.filter(product => {

        const categoryMatch =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const searchMatch = (
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );

        return categoryMatch && searchMatch;

    });


     

    const sortValue = sortProducts.value;

    if (sortValue === "low") {

        filteredProducts.sort((a, b) => a.price - b.price);

    }

    if (sortValue === "high") {

        filteredProducts.sort((a, b) => b.price - a.price);

    }

    if (sortValue === "name") {

        filteredProducts.sort((a, b) =>
            a.name.localeCompare(b.name)
        );

    }


     

    productCount.textContent =
        `Showing ${filteredProducts.length} delicious treats`;


     

    if (filteredProducts.length === 0) {

        menuGrid.innerHTML = `
            <div class="menu-empty-results">
                <h3>No treats found</h3>
                <p>Try another search or category.</p>
            </div>
        `;

        return;

    }


     

    menuGrid.innerHTML = filteredProducts.map(product => `

        <article class="menu-product-card">

            <div class="menu-product-image">

                <img
                    src="${escapeMenuHTML(product.image)}"
                    alt="${escapeMenuHTML(product.name)}"
                    loading="lazy"
                >

                <span class="menu-product-badge ${product.badgeClass || ""}">
                    ${escapeMenuHTML(product.badge)}
                </span>

            </div>

            <div class="menu-product-info">

                <span class="menu-product-category">
                    ${escapeMenuHTML(product.category)}
                </span>

                <h3>${escapeMenuHTML(product.name)}</h3>

                <p>${escapeMenuHTML(product.description)}</p>

                <div class="menu-product-bottom">

                    <strong class="menu-product-price">
                        ${menuPrice(product.price)}
                    </strong>

                    <button
                        class="menu-add-btn"
                        data-menu-add="${product.id}"
                    >
                        + Add to Cart
                    </button>

                </div>

            </div>

        </article>

    `).join("");

}


 

function updateActiveFilters() {

    document.querySelectorAll(".filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === selectedCategory
        );

    });

    document.querySelectorAll(".sidebar-link").forEach(link => {

        link.classList.toggle(
            "selected",
            link.dataset.category === selectedCategory
        );

    });

}

function escapeMenuHTML(value) {
    return String(value || "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character];
    });
}


 

categoryButtons.forEach(button => {

    button.addEventListener("click", function(event) {

        event.preventDefault();

        selectedCategory = this.dataset.category;

        updateActiveFilters();

        displayMenuProducts();

    });

});


 

menuSearch.addEventListener("input", function() {

    searchTerm = this.value.trim().toLowerCase();

    displayMenuProducts();

});


 

sortProducts.addEventListener("change", function() {

    displayMenuProducts();

});


 

clearFilters.addEventListener("click", function() {

    selectedCategory = "all";

    searchTerm = "";

    menuSearch.value = "";

    sortProducts.value = "featured";

    updateActiveFilters();

    displayMenuProducts();

});


 

function saveMenuCart() {

    localStorage.setItem(
        "bloomCart",
        JSON.stringify(menuCartData)
    );

}


 

function addMenuProduct(id) {

    const product = menuProducts.find(
        item => item.id === Number(id)
    );

    if (!product) return;

    menuCartData[id] = (menuCartData[id] || 0) + 1;

    saveMenuCart();

    updateMenuCart();

    showMenuToast(product.name + " added to your cart!");

}


 

function changeMenuQuantity(id, amount) {

    if (!menuCartData[id]) return;

    menuCartData[id] += amount;

    if (menuCartData[id] <= 0) {

        delete menuCartData[id];

    }

    saveMenuCart();

    updateMenuCart();

}


 

function removeMenuProduct(id) {

    delete menuCartData[id];

    saveMenuCart();

    updateMenuCart();

    showMenuToast("Product removed.");

}


 

function displayMenuCart() {

    const entries = Object.entries(menuCartData);

    menuCartList.innerHTML = "";

    if (entries.length === 0) {

        menuCartList.innerHTML = `
            <div class="empty-cart">
                Your cart is empty.
                <br>
                Discover something delicious!
            </div>
        `;

        return;

    }


    entries.forEach(([id, quantity]) => {

        const product = menuProducts.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const item = document.createElement("div");

        item.className = "cart-item";

        const image = document.createElement("img");

        image.className = "cart-item-image";
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");

        info.className = "cart-item-info";

        const title = document.createElement("h4");

        title.textContent = product.name;

        const price = document.createElement("span");

        price.className = "cart-item-price";
        price.textContent = menuPrice(product.price);

        const actions = document.createElement("div");

        actions.className = "cart-item-actions";

        const quantityControl = document.createElement("div");

        quantityControl.className = "quantity-control";

        const minus = document.createElement("button");

        minus.textContent = "−";
        minus.dataset.menuChange = "-1";
        minus.dataset.id = id;

        const number = document.createElement("span");

        number.textContent = quantity;

        const plus = document.createElement("button");

        plus.textContent = "+";
        plus.dataset.menuChange = "1";
        plus.dataset.id = id;

        quantityControl.append(minus, number, plus);

        const remove = document.createElement("button");

        remove.className = "remove-item";
        remove.textContent = "×";
        remove.dataset.menuRemove = id;
        remove.setAttribute("aria-label", "Remove " + product.name);

        actions.append(quantityControl, remove);

        info.append(title, price, actions);

        item.append(image, info);

        menuCartList.appendChild(item);

    });

}


 

function updateMenuCart() {

    displayMenuCart();

    let count = 0;

    let subtotal = 0;

    Object.entries(menuCartData).forEach(([id, quantity]) => {

        const product = menuProducts.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        count += quantity;

        subtotal += product.price * quantity;

    });

    headerCartCount.textContent = count;

    menuSubtotal.textContent = menuPrice(subtotal);

}


 

document.addEventListener("click", function(event) {

    const addButton = event.target.closest("[data-menu-add]");

    const quantityButton = event.target.closest("[data-menu-change]");

    const removeButton = event.target.closest("[data-menu-remove]");


    if (addButton) {

        addMenuProduct(addButton.dataset.menuAdd);

    }


    if (quantityButton) {

        changeMenuQuantity(
            quantityButton.dataset.id,
            Number(quantityButton.dataset.menuChange)
        );

    }


    if (removeButton) {

        removeMenuProduct(removeButton.dataset.menuRemove);

    }

});


 

document.getElementById("closeMenuCart")
    .addEventListener("click", function() {

        menuCart.classList.add("cart-hidden");

    });


document.querySelector(".cart-header-icon")
    .addEventListener("click", function(event) {

        event.preventDefault();

        menuCart.classList.remove("cart-hidden");

        menuCart.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

    });


 

function showMenuToast(message) {

    let toast = document.querySelector(".toast");

    if (!toast) {

        toast = document.createElement("div");

        toast.className = "toast";

        document.body.appendChild(toast);

    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(window.menuToastTimer);

    window.menuToastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2200);

}


 

document.querySelector(".newsletter-form")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const email = this.querySelector("input").value.trim();

        if (!email) return;

        showMenuToast("Thank you for joining Bloom Café!");

        this.reset();

    });


 

document.getElementById("year").textContent =
    new Date().getFullYear();


 

productsReady.then(function (loadedProducts) {
    menuProducts = loadedProducts;
    displayMenuProducts();
    updateActiveFilters();
    updateMenuCart();
}).catch(function (error) {
    console.error("Could not load Bloom Café menu:", error);
    productCount.textContent = "Menu could not be loaded. Please try again.";
    menuGrid.innerHTML = `
        <div class="menu-empty-results">
            <h3>Menu unavailable</h3>
            <p>Please refresh the page or contact Bloom Café.</p>
        </div>
    `;
});
