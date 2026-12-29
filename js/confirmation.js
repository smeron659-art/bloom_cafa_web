
document.addEventListener("DOMContentLoaded", function () {
    const order = JSON.parse(localStorage.getItem("bloomLastOrder"));

    const confirmationContent = document.getElementById("confirmationContent");
    const emptyConfirmation = document.getElementById("emptyConfirmation");

    document.getElementById("footerYear").textContent =
        new Date().getFullYear();

    if (!order) {
        confirmationContent.hidden = true;
        emptyConfirmation.hidden = false;
        document.querySelector(".success-section").hidden = true;
        return;
    }

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString("en-ET", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + " ETB";
    }

    function setText(id, value) {
        document.getElementById(id).textContent = value || "-";
    }

    setText("orderNumber", order.orderId);

    const customer = order.customer || {};

    setText(
        "customerName",
        `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
    );

    setText("customerEmail", customer.email);
    setText("customerPhone", customer.phone);

    const date = order.date ? new Date(order.date) : new Date();

    setText(
        "orderDate",
        date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
    );

    const fulfillment = order.orderType || order.fulfillment || "pickup";

    setText(
        "fulfillmentType",
        String(fulfillment).toLowerCase().indexOf("deliver") !== -1
            ? "Home Delivery"
            : fulfillment === "Dine-In" ? "Dine-in" : "Store Pickup"
    );

    setText(
        "paymentMethod",
        order.paymentMethod || (order.payment === "cash"
            ? "Cash on Delivery / Pickup"
            : order.payment)
    );

    const statusElement = document.getElementById("orderStatus");
    const successMessage = document.getElementById("successMessage");
    function updateStatus(status) {
        const currentStatus = status || "Pending";
        statusElement.textContent = currentStatus;
        statusElement.className = "status-badge status-" +
            currentStatus.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }
    updateStatus(order.status);
    const trackOrderLink = document.getElementById("trackOrderLink");
    trackOrderLink.href = "customer/track-order.html?orderId=" +
        encodeURIComponent(order.orderId);

    const statusMessages = {
        Pending: "Your order has been received by Bloom Café.",
        Confirmed: "Bloom Café has confirmed your order.",
        Preparing: "The kitchen is preparing your food.",
        Ready: "Your order is ready.",
        Completed: "Your order is complete.",
        Cancelled: "This order has been cancelled."
    };
    const databaseOrderId = String(order.orderId).replace(/^BLM-/i, "");
    if (/^\d+$/.test(databaseOrderId) && customer.phone) {
        let isRefreshingStatus = false;

        async function refreshDatabaseStatus() {
            if (isRefreshingStatus) {
                return;
            }
            isRefreshingStatus = true;
            try {
                const response = await fetch("../Php/track-order.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        orderId: databaseOrderId,
                        phone: customer.phone
                    })
                });
                const result = await response.json();
                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Latest order status is unavailable.");
                }
                updateStatus(result.order.status);
                successMessage.textContent =
                    statusMessages[result.order.status] || "Your order status is " + result.order.status + ".";
            } catch (error) {
                successMessage.textContent =
                    "Your order was placed, but its latest status could not be loaded. Use Track This Order to check again.";
                console.error("Could not refresh the Bloom Café order status:", error);
            } finally {
                isRefreshingStatus = false;
            }
        }

        refreshDatabaseStatus();
        window.setInterval(refreshDatabaseStatus, 15000);
        window.addEventListener("focus", refreshDatabaseStatus);
        document.addEventListener("visibilitychange", function () {
            if (!document.hidden) {
                refreshDatabaseStatus();
            }
        });
    }

    const deliveryDetails = document.getElementById("deliveryDetails");

    if (String(fulfillment).toLowerCase().indexOf("deliver") !== -1) {
        deliveryDetails.hidden = false;

        const address = order.deliveryAddress || order.address || {};

        setText(
            "deliveryAddress",
            [address.street, address.area, address.city, address.landmark]
                .filter(Boolean)
                .join(", ")
        );

        setText(
            "deliveryInstructions",
            address.instructions ? "Instructions: " + address.instructions : ""
        );
    } else {
        deliveryDetails.hidden = true;
    }

    const orderedItems = document.getElementById("orderedItems");
    orderedItems.innerHTML = "";

    (order.items || []).forEach(function (item) {
        const row = document.createElement("div");
        row.className = "ordered-item";

        const info = document.createElement("div");

        const name = document.createElement("div");
        name.className = "item-name";
        name.textContent = item.name || "Product";

        const quantity = document.createElement("div");
        quantity.className = "item-quantity";
        quantity.textContent = `Quantity: ${item.quantity || 1}`;

        info.append(name, quantity);

        const price = document.createElement("strong");
        price.className = "item-price";
        price.textContent = formatMoney(
            Number(item.price || 0) * Number(item.quantity || 1)
        );

        row.append(info, price);
        orderedItems.appendChild(row);
    });

    const totals = order.totals || {};

    setText("subtotal", formatMoney(totals.subtotal));
    setText("deliveryFee", formatMoney(totals.delivery));
    setText("taxAmount", formatMoney(totals.tax));
    setText("totalAmount", formatMoney(totals.total));

});
