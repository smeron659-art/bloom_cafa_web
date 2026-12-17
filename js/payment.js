
document.addEventListener("DOMContentLoaded", function () {
    const pendingOrder = JSON.parse(
        localStorage.getItem("bloomPendingOrder")
    );

    const paymentForm = document.getElementById("paymentForm");
    const paymentItems = document.getElementById("paymentItems");
    const paymentButton = document.getElementById("payButton");
    const paymentNotice = document.getElementById("paymentNotice");
    const paymentInformation = document.getElementById("paymentInformation");

    document.getElementById("paymentYear").textContent =
        new Date().getFullYear();

    
    if (!pendingOrder || !Array.isArray(pendingOrder.items) ||
        pendingOrder.items.length === 0) {
        paymentForm.innerHTML = `
            <div class="payment-information">
                <div class="information-icon">!</div>
                <div>
                    <strong>No order found</strong>
                    <p>Please return to checkout and submit your order details first.</p>
                </div>
            </div>
            <a href="checkout.html" class="pay-button">Return to Checkout</a>
        `;

        paymentItems.innerHTML = "<p class='loading-text'>No order available.</p>";
        return;
    }

    
    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-ET", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " ETB";
    }

    
    paymentItems.innerHTML = "";

    pendingOrder.items.forEach(function (item) {
        const row = document.createElement("div");
        row.className = "payment-item";

        const info = document.createElement("div");
        info.className = "payment-item-info";

        const name = document.createElement("strong");
        name.textContent = item.name || "Product";

        const quantity = document.createElement("span");
        quantity.textContent = `Quantity: ${Number(item.quantity || 1)}`;

        info.append(name, quantity);

        const price = document.createElement("strong");
        price.className = "payment-item-price";
        price.textContent = formatMoney(
            Number(item.price || 0) * Number(item.quantity || 1)
        );

        row.append(info, price);
        paymentItems.appendChild(row);
    });

    
    const totals = pendingOrder.totals || {};

    document.getElementById("paymentSubtotal").textContent =
        formatMoney(totals.subtotal);

    document.getElementById("paymentDelivery").textContent =
        formatMoney(totals.delivery);

    document.getElementById("paymentTax").textContent =
        formatMoney(totals.tax);

    document.getElementById("paymentTotal").textContent =
        formatMoney(totals.total);

    
    function updatePaymentMethod() {
        const selected = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!selected) return;

        document.querySelectorAll(".payment-option").forEach(function (option) {
            option.classList.remove("selected");
        });

        selected.closest(".payment-option").classList.add("selected");

        if (selected.value === "cash") {
            paymentInformation.querySelector("strong").textContent =
                "Cash payment";

            paymentInformation.querySelector("p").textContent =
                "Pay when your order is delivered or when you collect it.";

            paymentNotice.textContent =
                "Your order will be saved as a cash-payment order.";

            paymentButton.innerHTML =
                'Confirm Cash Order <span>→</span>';
        }

        if (selected.value === "telebirr") {
            paymentInformation.querySelector("strong").textContent =
                "Telebirr payment";

            paymentInformation.querySelector("p").textContent =
                "A Telebirr payment gateway must be connected before you can pay online.";

            paymentNotice.textContent =
                "Online payment is not active yet. No money will be charged.";

            paymentButton.innerHTML =
                'Telebirr Not Yet Connected <span>→</span>';
        }

        if (selected.value === "bank") {
            paymentInformation.querySelector("strong").textContent =
                "Bank payment";

            paymentInformation.querySelector("p").textContent =
                "A supported bank payment gateway must be connected before you can pay online.";

            paymentNotice.textContent =
                "Online payment is not active yet. No money will be charged.";

            paymentButton.innerHTML =
                'Bank Payment Not Yet Connected <span>→</span>';
        }
    }

    document.querySelectorAll(
        'input[name="paymentMethod"]'
    ).forEach(function (radio) {
        radio.addEventListener("change", updatePaymentMethod);
    });

    
    paymentForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const selected = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!selected) {
            alert("Please select a payment method.");
            return;
        }

        
        if (selected.value === "telebirr" || selected.value === "bank") {
            alert(
                "This online payment method is not connected yet. " +
                "Please choose Cash on Delivery / Pickup for this demonstration."
            );
            return;
        }

        
        const completedOrder = {
            ...pendingOrder,
            payment: "cash",
            paymentStatus: "Pay on delivery / pickup",
            status: "Pending"
        };

        const savedOrders = JSON.parse(
            localStorage.getItem("bloomOrders") || "[]"
        );

        savedOrders.push(completedOrder);

        localStorage.setItem("bloomOrders", JSON.stringify(savedOrders));
        localStorage.setItem(
            "bloomLastOrder",
            JSON.stringify(completedOrder)
        );

        localStorage.removeItem("bloomPendingOrder");
        localStorage.removeItem("bloomCart");

        window.location.href = "confirmation.html";
    });

    updatePaymentMethod();
});
