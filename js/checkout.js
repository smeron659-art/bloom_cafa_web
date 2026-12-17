
 

document.addEventListener("DOMContentLoaded", function () {

    const checkoutForm = document.getElementById("checkoutForm");

    const checkoutItems = document.getElementById("checkoutItems");

    const subtotalElement = document.getElementById("checkoutSubtotal");
    const deliveryElement = document.getElementById("checkoutDelivery");
    const taxElement = document.getElementById("checkoutTax");
    const totalElement = document.getElementById("checkoutTotal");

    const dineInDetails = document.getElementById("dineInDetails");
    const deliveryDetails = document.getElementById("deliveryDetails");

    const tableNumber = document.getElementById("tableNumber");

    const deliveryAddress = document.getElementById("deliveryAddress");
    const deliveryArea = document.getElementById("deliveryArea");
    const deliveryCity = document.getElementById("deliveryCity");

    const placeOrderButton = document.getElementById("placeOrderButton");
    const placeOrderText = document.getElementById("placeOrderText");
    const checkoutTerms = document.getElementById("checkoutTerms");

    const footerYear = document.getElementById("checkoutFooterYear");

    const CART_KEY = "bloomCart";
    const ORDERS_KEY = "bloomOrders";
    const LAST_ORDER_KEY = "bloomLastOrder";

     
    const DELIVERY_FEE = 0;

     
    const TAX_RATE = 0;

    let currentCartItems = [];
    let currentSubtotal = 0;
    let currentTax = 0;
    let currentDeliveryFee = 0;
    let currentTotal = 0;


     

    if (footerYear) {
        footerYear.textContent = new Date().getFullYear();
    }


     

    function formatPrice(amount) {
        return Number(amount).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " ETB";
    }


     

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }


     

    function getCart() {

        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || {};
        } catch (error) {
            console.error("Could not read cart:", error);
            return {};
        }
    }


     

    function getProducts() {

        if (typeof products !== "undefined" && Array.isArray(products)) {
            return products;
        }

        return [];
    }



    function buildCartItems() {

        const cart = getCart();
        const productList = getProducts();

        const items = [];

        if (Array.isArray(cart)) {

            cart.forEach(cartItem => {

                const product = productList.find(item =>
                    String(item.id) === String(
                        cartItem.id || cartItem.productId
                    )
                );

                const source = product || cartItem;

                const quantity = Number(
                    cartItem.quantity || cartItem.qty || 1
                );

                const price = Number(source.price) || 0;

                if (!source.name || quantity <= 0) return;

                items.push({
                    id: source.id,
                    name: source.name,
                    price: price,
                    quantity: quantity
                });
            });

        } else {

            Object.entries(cart).forEach(([id, quantity]) => {

                const product = productList.find(item =>
                    String(item.id) === String(id)
                );

                if (!product) return;

                const qty = Number(quantity);

                if (qty <= 0) return;

                items.push({
                    id: product.id,
                    name: product.name,
                    price: Number(product.price) || 0,
                    quantity: qty
                });
            });
        }

        return items;
    }


     

    function getSelectedOrderType() {

        const selected = document.querySelector(
            'input[name="orderType"]:checked'
        );

        return selected ? selected.value : "Dine-In";
    }


     

    function updateOrderType() {

        const orderType = getSelectedOrderType();

        const isDineIn = orderType === "Dine-In";

        dineInDetails.hidden = !isDineIn;
        deliveryDetails.hidden = isDineIn;

        

        tableNumber.required = isDineIn;

        deliveryAddress.required = !isDineIn;
        deliveryArea.required = !isDineIn;
        deliveryCity.required = !isDineIn;

        

        document.querySelectorAll(".order-type-option").forEach(option => {

            const radio = option.querySelector('input[type="radio"]');

            option.classList.toggle(
                "selected",
                radio.checked
            );
        });

         if (isDineIn) {

            placeOrderText.textContent = "Send Order to Waiter";

            checkoutTerms.textContent =
                "Payment will be completed after your meal.";

        } else {

            placeOrderText.textContent = "Place Delivery Order";

            checkoutTerms.textContent =
                "Pay the delivery person when your order arrives.";
        }

        renderCheckoutItems();
    }


     

    function calculateTotals() {

        currentSubtotal = currentCartItems.reduce((sum, item) => {
            return sum + (item.price * item.quantity);
        }, 0);

        const orderType = getSelectedOrderType();

        currentDeliveryFee =
            orderType === "Delivery" ? DELIVERY_FEE : 0;

        currentTax = currentSubtotal * TAX_RATE;

        currentTotal =
            currentSubtotal + currentDeliveryFee + currentTax;

        return {
            subtotal: currentSubtotal,
            delivery: currentDeliveryFee,
            tax: currentTax,
            total: currentTotal
        };
    }


     

    function renderCheckoutItems() {

        currentCartItems = buildCartItems();

        if (!currentCartItems.length) {

            checkoutItems.innerHTML = `
                <div class="checkout-empty">
                    <p>Your cart is currently empty.</p>
                    <a href="menu.html">Explore our menu</a>
                </div>
            `;

            subtotalElement.textContent = formatPrice(0);
            deliveryElement.textContent = formatPrice(0);
            taxElement.textContent = formatPrice(0);
            totalElement.textContent = formatPrice(0);

            placeOrderButton.disabled = true;

            return;
        }

        placeOrderButton.disabled = false;

        checkoutItems.innerHTML = currentCartItems.map(item => {

            const itemTotal = item.price * item.quantity;

            return `
                <div class="checkout-item">

                    <div class="checkout-item-info">
                        <h4>${escapeHTML(item.name)}</h4>

                        <p>
                            ${item.quantity} × ${formatPrice(item.price)}
                        </p>
                    </div>

                    <strong class="checkout-item-price">
                        ${formatPrice(itemTotal)}
                    </strong>

                </div>
            `;

        }).join("");

        const totals = calculateTotals();

        subtotalElement.textContent = formatPrice(totals.subtotal);
        deliveryElement.textContent = formatPrice(totals.delivery);
        taxElement.textContent = formatPrice(totals.tax);
        totalElement.textContent = formatPrice(totals.total);
    }



    function createOrder(formData) {

        const orderType = getSelectedOrderType();
        const totals = calculateTotals();

        const order = {

            orderId: "BLM-" + Date.now(),

            date: new Date().toISOString(),

            customer: {
                firstName: formData.get("firstName").trim(),
                lastName: formData.get("lastName").trim(),
                email: formData.get("email").trim(),
                phone: formData.get("phone").trim()
            },

            orderType: orderType,

            items: currentCartItems.map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),

            totals: totals,

            notes: formData.get("orderNotes").trim(),

            status: "Pending"

        };


        if (orderType === "Dine-In") {

            order.tableNumber = formData.get("tableNumber");

            order.paymentMethod = "Pay After Meal";

            order.paymentStatus = "Unpaid";

        } else {

            order.deliveryAddress = {
                street: formData.get("deliveryAddress").trim(),
                area: formData.get("deliveryArea").trim(),
                city: formData.get("deliveryCity").trim(),
                landmark: formData.get("deliveryLandmark").trim(),
                instructions: formData.get("deliveryInstructions").trim()
            };

            order.paymentMethod = "Cash on Delivery";

            order.paymentStatus = "Unpaid";
        }

        return order;
    }


     

    function saveOrder(order) {

        let orders = [];

        try {

            orders = JSON.parse(
                localStorage.getItem(ORDERS_KEY)
            ) || [];

        } catch (error) {

            orders = [];
        }

        if (!Array.isArray(orders)) {
            orders = [];
        }

        orders.push(order);

        localStorage.setItem(
            ORDERS_KEY,
            JSON.stringify(orders)
        );

        localStorage.setItem(
            LAST_ORDER_KEY,
            JSON.stringify(order)
        );
    }


     

    document.querySelectorAll('input[name="orderType"]').forEach(radio => {

        radio.addEventListener("change", updateOrderType);

    });


     

    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();

        currentCartItems = buildCartItems();

        if (!currentCartItems.length) {
            alert("Your cart is empty. Please add meals before ordering.");
            return;
        }

        if (!checkoutForm.checkValidity()) {
            checkoutForm.reportValidity();
            return;
        }

        const formData = new FormData(checkoutForm);

        const order = createOrder(formData);

        placeOrderButton.disabled = true;

        placeOrderText.textContent = "Submitting Order...";

        try {

            saveOrder(order);

            localStorage.removeItem(CART_KEY);

            window.location.href = "confirmation.html";

        } catch (error) {

            console.error("Order submission failed:", error);

            alert("We could not save your order. Please try again.");

            placeOrderButton.disabled = false;

            updateOrderType();
        }

    });



    updateOrderType();

});
