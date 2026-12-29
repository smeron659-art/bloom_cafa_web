
const productGrid = document.getElementById("productGrid");

const cartList = document.getElementById("cartList");

const subtotalElement = document.getElementById("subtotal");

const headerCartCount = document.getElementById("headerCartCount");

const searchInput = document.getElementById("searchInput");

const closeCartButton = document.getElementById("closeCart");

const cartPanel = document.getElementById("cartPanel");


function loadCart() {

    try {

        const savedCart = localStorage.getItem("bloomCart");

        if (savedCart !== null) {
            return JSON.parse(savedCart);
        }

    } catch (error) {

        console.error("Unable to load saved cart:", error);

    }

    return {};

}

let cart = loadCart();


function saveCart() {

    localStorage.setItem(
        "bloomCart",
        JSON.stringify(cart)
    );

}


function formatPrice(price) {

    const amount = Number(price).toFixed(2).replace(/\.?0+$/, "");
    return amount + " birr ETB";

}


function findProduct(id) {

    return products.find(
        product => product.id === Number(id)
    );

}


function displayProducts(productList) {

    productGrid.innerHTML = "";

    if (productList.length === 0) {

        productGrid.innerHTML = `
            <p class="no-results">
                No treats found. Try another search.
            </p>
        `;

        return;

    }

    productList.forEach(product => {

        const card = document.createElement("article");

        card.className = "product-card";

        const imageWrapper = document.createElement("div");

        imageWrapper.className = "product-image-wrapper";

        const image = document.createElement("img");

        image.className = "product-image";
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        const badge = document.createElement("span");

        badge.className = `product-badge ${product.badgeClass || ""}`;
        badge.textContent = product.badge;

        imageWrapper.append(image, badge);

        const details = document.createElement("div");

        details.className = "product-details";

        const title = document.createElement("h3");
        title.textContent = product.name;

        const description = document.createElement("p");
        description.textContent = product.description;

        const bottom = document.createElement("div");

        bottom.className = "product-bottom";

        const price = document.createElement("strong");

        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const addButton = document.createElement("button");

        addButton.className = "add-to-cart";
        addButton.dataset.add = product.id;
        addButton.textContent = "🛒 Add to Cart";

        bottom.append(price, addButton);

        details.append(title, description, bottom);

        card.append(imageWrapper, details);

        productGrid.appendChild(card);

    });

}




function addToCart(id) {

    const product = findProduct(id);

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();

    updateCart();

    showToast(product.name + " added to your cart!");

}


function changeQuantity(id, amount) {

    if (!cart[id]) return;

    cart[id] += amount;

    if (cart[id] <= 0) {

        delete cart[id];

    }

    saveCart();

    updateCart();

}


function removeProduct(id) {

    delete cart[id];

    saveCart();

    updateCart();

    showToast("Product removed from your cart.");

}


function calculateCartCount() {

    return Object.values(cart).reduce(
        (total, quantity) => total + quantity,
        0
    );

}


function calculateSubtotal() {

    return Object.entries(cart).reduce(
        (total, [id, quantity]) => {

            const product = findProduct(id);

            if (!product) return total;

            return total + product.price * quantity;

        },
        0
    );

}


function displayCart() {

    cartList.innerHTML = "";

    const cartEntries = Object.entries(cart);

    if (cartEntries.length === 0) {

        cartList.innerHTML = `
            <div class="empty-cart">
                Your cart is empty.
                <br>
                Discover something delicious!
            </div>
        `;

        return;

    }

    cartEntries.forEach(([id, quantity]) => {

        const product = findProduct(id);

        if (!product) return;

        const item = document.createElement("div");

        item.className = "cart-item";

        const image = document.createElement("img");

        image.className = "cart-item-image";
        image.src = product.image;
        image.alt = product.name;

        const information = document.createElement("div");

        information.className = "cart-item-info";

        const name = document.createElement("h4");
        name.textContent = product.name;

        const price = document.createElement("span");

        price.className = "cart-item-price";
        price.textContent = formatPrice(product.price);

        const actions = document.createElement("div");

        actions.className = "cart-item-actions";

        const quantityControl = document.createElement("div");

        quantityControl.className = "quantity-control";

        const minus = document.createElement("button");

        minus.textContent = "−";
        minus.dataset.change = "-1";
        minus.dataset.id = id;
        minus.setAttribute("aria-label", "Decrease quantity");

        const quantityText = document.createElement("span");

        quantityText.textContent = quantity;

        const plus = document.createElement("button");

        plus.textContent = "+";
        plus.dataset.change = "1";
        plus.dataset.id = id;
        plus.setAttribute("aria-label", "Increase quantity");

        quantityControl.append(minus, quantityText, plus);

        const remove = document.createElement("button");

        remove.className = "remove-item";
        remove.textContent = "♜";
        remove.dataset.remove = id;
        remove.setAttribute("aria-label", "Remove " + product.name);

        actions.append(quantityControl, remove);

        information.append(name, price, actions);

        item.append(image, information);

        cartList.appendChild(item);

    });

}


function updateCart() {

    displayCart();

    headerCartCount.textContent = calculateCartCount();

    subtotalElement.textContent = formatPrice(
        calculateSubtotal()
    );

}


document.addEventListener("click", function(event) {

    const addButton = event.target.closest("[data-add]");

    const quantityButton = event.target.closest("[data-change]");

    const removeButton = event.target.closest("[data-remove]");


    if (addButton) {

        addToCart(addButton.dataset.add);

    }


    if (quantityButton) {

        changeQuantity(
            quantityButton.dataset.id,
            Number(quantityButton.dataset.change)
        );

    }


    if (removeButton) {

        removeProduct(removeButton.dataset.remove);

    }

});


searchInput.addEventListener("input", function() {

    const searchTerm = this.value.trim().toLowerCase();

    if (!searchTerm) {

        displayProducts(
            products.filter(product =>
                featuredProducts.includes(product.id)
            )
        );

        return;

    }

    const results = products.filter(product => {

        return (
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        );

    });

    displayProducts(results);

});


closeCartButton.addEventListener("click", function() {

    cartPanel.classList.add("hidden");

});


function showToast(message) {

    let toast = document.querySelector(".toast");

    if (!toast) {

        toast = document.createElement("div");

        toast.className = "toast";

        document.body.appendChild(toast);

    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(window.bloomToastTimer);

    window.bloomToastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 2200);

}


document.getElementById("year").textContent =
    new Date().getFullYear();


productsReady.then(function () {
    const searchTerm = searchInput.value.trim().toLowerCase();
    const visibleProducts = searchTerm
        ? products.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.category.includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm)
        )
        : products.filter(product =>
            featuredProducts.includes(product.id)
        );

    displayProducts(visibleProducts);
    updateCart();
}).catch(function (error) {
    console.error("Could not load Bloom Café products:", error);
    productGrid.textContent = "Menu could not be loaded. Please try again.";
});
