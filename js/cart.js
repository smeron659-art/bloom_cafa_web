
 

const CART_STORAGE_KEY = "bloomCart";



const DELIVERY_FEE = 0;
const TAX_RATE = 0;






function getCartProducts() {
    if (typeof products !== "undefined" && Array.isArray(products)) {
        return products;
    }

    return [];
}






function getCartData() {
    try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const parsedCart = savedCart ? JSON.parse(savedCart) : {};

        return parsedCart && typeof parsedCart === "object" &&
            !Array.isArray(parsedCart) ? parsedCart : {};

    } catch (error) {
        console.error("Could not read Bloom cart:", error);
        return {};
    }
}






function saveCartData(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}






function formatCartPrice(price) {
    const amount = Number(price || 0).toFixed(2).replace(/\.?0+$/, "");
    return amount + " birr ETB";
}






function escapeCartText(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}






function updateHeaderCartCount(cart) {
    const countElement = document.getElementById("headerCartCount");

    if (!countElement) return;

    const totalQuantity = Object.values(cart).reduce(
        (total, quantity) => total + Math.max(0, Number(quantity) || 0),
        0
    );

    countElement.textContent = totalQuantity;
}






function getDetailedCartItems(cart) {
    const allProducts = getCartProducts();

    return Object.entries(cart)
        .map(([productId, quantity]) => {

            const product = allProducts.find(
                item => String(item.id) === String(productId)
            );

            if (!product) return null;

            const safeQuantity = Math.max(
                1,
                Math.floor(Number(quantity) || 1)
            );

            return {
                ...product,
                quantity: safeQuantity
            };

        })
        .filter(Boolean);
}






function renderCartItems() {
    const cart = getCartData();

    const cartList = document.getElementById("cartItemsList");
    const emptyCart = document.getElementById("emptyCart");
    const itemCount = document.getElementById("cartItemCount");

    if (!cartList) return;

    const items = getDetailedCartItems(cart);

    const totalQuantity = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    updateHeaderCartCount(cart);

    if (itemCount) {
        itemCount.textContent =
            `${totalQuantity} ${totalQuantity === 1 ? "item" : "items"} in your cart`;
    }

    
    if (items.length === 0) {

        cartList.innerHTML = "";

        if (emptyCart) {
            emptyCart.hidden = false;
        }

        updateCartSummary(0);

        const checkoutButton = document.getElementById("checkoutButton");

        if (checkoutButton) {
            checkoutButton.classList.add("disabled");
            checkoutButton.setAttribute("aria-disabled", "true");
            checkoutButton.href = "menu.html";
        }

        return;
    }

    if (emptyCart) {
        emptyCart.hidden = true;
    }

    const checkoutButton = document.getElementById("checkoutButton");

    if (checkoutButton) {
        checkoutButton.classList.remove("disabled");
        checkoutButton.removeAttribute("aria-disabled");
        checkoutButton.href = "checkout.html";
    }

    
    cartList.innerHTML = items.map(item => {

        const productName = escapeCartText(item.name);
        const productCategory = escapeCartText(item.category || "Bloom Café");
        const productImage = escapeCartText(item.image || "");
        const productPrice = Number(item.price) || 0;
        const productTotal = productPrice * item.quantity;

        return `
            <article class="cart-item" data-product-id="${escapeCartText(item.id)}">

                <div class="cart-item-image">
                    <img
                        src="${productImage}"
                        alt="${productName}"
                        loading="lazy"
                        onerror="this.onerror=null;this.src='https://placehold.co/300x300/F7F4EC/28494D?text=Bloom+Cafe'">
                </div>

                <div class="cart-item-info">

                    <span class="cart-item-category">
                        ${productCategory}
                    </span>

                    <h3>${productName}</h3>

                    <p>Freshly selected from Bloom Café.</p>

                    <span class="cart-item-price">
                        ${formatCartPrice(productPrice)}
                    </span>

                </div>

                <div class="cart-item-controls">

                    <div class="quantity-control">

                        <button
                            type="button"
                            class="quantity-minus"
                            data-id="${escapeCartText(item.id)}"
                            aria-label="Decrease quantity">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            type="button"
                            class="quantity-plus"
                            data-id="${escapeCartText(item.id)}"
                            aria-label="Increase quantity">
                            +
                        </button>

                    </div>

                    <span class="cart-item-total">
                        ${formatCartPrice(productTotal)}
                    </span>

                    <button
                        type="button"
                        class="remove-item-button"
                        data-id="${escapeCartText(item.id)}">

                        <i class="fa-regular fa-trash-can"></i>
                        Remove

                    </button>

                </div>

            </article>
        `;

    }).join("");

    calculateCartTotal(items);
}






function changeCartQuantity(productId, change) {
    const cart = getCartData();

    const currentQuantity = Number(cart[productId]) || 0;
    const newQuantity = currentQuantity + change;

    if (newQuantity <= 0) {
        delete cart[productId];
    } else {
        cart[productId] = newQuantity;
    }

    saveCartData(cart);
    renderCartItems();
}






function removeCartProduct(productId) {
    const cart = getCartData();

    delete cart[productId];

    saveCartData(cart);
    renderCartItems();
}






function calculateCartTotal(items) {
    const subtotal = items.reduce(
        (total, item) => total + Number(item.price) * item.quantity,
        0
    );

    updateCartSummary(subtotal);
}






function updateCartSummary(subtotal) {

    const delivery = subtotal > 0 ? DELIVERY_FEE : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + delivery + tax;

    const subtotalElement = document.getElementById("cartSubtotal");
    const deliveryElement = document.getElementById("cartDelivery");
    const taxElement = document.getElementById("cartTax");
    const totalElement = document.getElementById("cartTotal");

    if (subtotalElement) {
        subtotalElement.textContent = formatCartPrice(subtotal);
    }

    if (deliveryElement) {
        deliveryElement.textContent = formatCartPrice(delivery);
    }

    if (taxElement) {
        taxElement.textContent = formatCartPrice(tax);
    }

    if (totalElement) {
        totalElement.textContent = formatCartPrice(total);
    }
}






document.addEventListener("click", function (event) {

    const plusButton = event.target.closest(".quantity-plus");
    const minusButton = event.target.closest(".quantity-minus");
    const removeButton = event.target.closest(".remove-item-button");

    if (plusButton) {
        changeCartQuantity(plusButton.dataset.id, 1);
    }

    if (minusButton) {
        changeCartQuantity(minusButton.dataset.id, -1);
    }

    if (removeButton) {
        removeCartProduct(removeButton.dataset.id);
    }

});






const promoButton = document.getElementById("applyPromo");

if (promoButton) {

    promoButton.addEventListener("click", function () {

        const promoInput = document.getElementById("promoCode");
        const promoMessage = document.getElementById("promoMessage");

        if (!promoInput || !promoMessage) return;

        const code = promoInput.value.trim();

        if (!code) {
            promoMessage.textContent = "Please enter a promo code.";
            return;
        }

        promoMessage.textContent =
            "This promo code is not available yet.";

    });

}






const cartFooterYear = document.getElementById("cartFooterYear");

if (cartFooterYear) {
    cartFooterYear.textContent = new Date().getFullYear();
}






productsReady.then(function () {
    renderCartItems();
}).catch(function (error) {
    console.error("Could not load products for the cart:", error);
    const cartList = document.getElementById("cartItemsList");
    if (cartList) {
        cartList.textContent = "Your cart could not be loaded. Please try again.";
    }
});



window.addEventListener("storage", function (event) {

    if (event.key === CART_STORAGE_KEY) {
        renderCartItems();
    }

});
