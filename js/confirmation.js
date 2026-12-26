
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

    window.addEventListener("storage", function (event) {
        if (event.key !== window.BloomOrderStore.storageKey && event.key !== null) {
            return;
        }
        try {
            const latestOrder = window.BloomOrderStore.loadOrders()
                .find(savedOrder => savedOrder.orderId === order.orderId);
            if (latestOrder) {
                updateStatus(latestOrder.status);
            }
        } catch (error) {
            console.error("Could not refresh Bloom Café order status:", error);
        }
    });
});
