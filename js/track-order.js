document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("trackOrderForm");
    const message = document.getElementById("trackingMessage");
    const statusUpdate = document.getElementById("trackingStatusUpdate");
    const result = document.getElementById("trackingResult");
    const submitButton = form.querySelector('button[type="submit"]');
    const orderInput = document.getElementById("orderNumberInput");
    const phoneInput = document.getElementById("phoneInput");
    let trackedOrderId = "";
    let trackedPhone = "";
    let lastStatus = "";
    let refreshTimer = null;
    let isRefreshing = false;

    const statusSteps = [
        { status: "Pending", label: "Order received" },
        { status: "Confirmed", label: "Order confirmed" },
        { status: "Preparing", label: "Preparing your food" },
        { status: "Ready", label: "Ready" },
        { status: "Completed", label: "Completed" }
    ];

    const statusMessages = {
        Pending: "Your order has been received by Bloom Café.",
        Confirmed: "Bloom Café has confirmed your order.",
        Preparing: "The kitchen is preparing your food.",
        Ready: "Your order is ready.",
        Completed: "Your order is complete.",
        Cancelled: "This order has been cancelled."
    };

    function showMessage(text, isError) {
        message.textContent = text;
        message.classList.toggle("error", Boolean(isError));
        message.hidden = !text;
    }

    function formatMoney(amount) {
        const value = Number(amount);
        return Number.isFinite(value)
            ? value.toLocaleString("en-ET", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " ETB"
            : "Amount unavailable";
    }

    function formatDate(value) {
        if (!value) {
            return "Not available";
        }
        const date = new Date(value.replace(" ", "T"));
        return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
    }

    function renderItems(items) {
        const list = document.getElementById("trackingItems");
        list.replaceChildren();

        items.forEach(function (item) {
            const row = document.createElement("li");
            const name = document.createElement("span");
            const quantity = document.createElement("span");
            name.textContent = item.food_name;
            quantity.textContent = item.quantity + " × " + formatMoney(item.unit_price);
            row.append(name, quantity);
            list.appendChild(row);
        });
    }

    function orderTypeLabel(order) {
        return order.orderType === "Dine-In"
            ? "Dine-in" + (order.tableNumber ? " · Table " + order.tableNumber : "")
            : order.orderType;
    }

    function renderProgress(order) {
        const list = document.getElementById("trackingTimeline");
        list.replaceChildren();

        const currentStatus = order.status;
        const activeIndex = statusSteps.findIndex(function (step) {
            return step.status === currentStatus;
        });

        statusSteps.forEach(function (step, index) {
            const item = document.createElement("li");
            const isCurrent = currentStatus !== "Cancelled" && index === activeIndex;
            const isComplete = currentStatus !== "Cancelled" && index < activeIndex;
            item.className = isComplete
                ? "is-complete"
                : isCurrent ? "is-current" : "is-upcoming";

            const dot = document.createElement("span");
            dot.className = "timeline-dot";
            dot.setAttribute("aria-hidden", "true");

            const content = document.createElement("div");
            const title = document.createElement("strong");
            const detail = document.createElement("small");
            title.textContent = step.label;

            if (currentStatus === "Cancelled") {
                detail.textContent = "Not part of this cancelled order.";
            } else if (index < activeIndex) {
                detail.textContent = "Stage completed.";
            } else if (index === activeIndex) {
                detail.textContent = statusMessages[currentStatus] || currentStatus;
            } else {
                detail.textContent = "Waiting for this stage.";
            }

            content.append(title, detail);
            if (isCurrent) {
                const time = document.createElement("time");
                time.textContent = "Current stage · " + formatDate(order.updatedAt);
                content.appendChild(time);
            }
            item.append(dot, content);
            list.appendChild(item);
        });

        if (currentStatus === "Cancelled") {
            const item = document.createElement("li");
            item.className = "is-current";
            const dot = document.createElement("span");
            dot.className = "timeline-dot";
            const title = document.createElement("strong");
            const detail = document.createElement("small");
            title.textContent = "Cancelled";
            detail.textContent = statusMessages.Cancelled;
            const content = document.createElement("div");
            content.append(title, detail);
            item.append(dot, content);
            list.appendChild(item);
        }

        const history = document.getElementById("trackingHistory");
        history.replaceChildren();
        const latestUpdate = document.createElement("li");
        latestUpdate.appendChild(document.createTextNode("Current status: " + currentStatus));
        const timestamp = document.createElement("span");
        timestamp.textContent = formatDate(order.updatedAt);
        latestUpdate.appendChild(timestamp);
        history.appendChild(latestUpdate);
    }

    function renderOrder(order) {
        document.getElementById("trackedOrderNumber").textContent = order.orderId;
        document.getElementById("trackedOrderTitle").textContent = "Order #" + order.orderId;
        document.getElementById("trackedOrderMeta").textContent =
            "Placed " + formatDate(order.createdAt) + " · " + orderTypeLabel(order);
        const badge = document.getElementById("trackedStatus");
        badge.textContent = order.status;
        badge.className = "customer-order-status status-" +
            order.status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        document.getElementById("trackingStatusMessage").textContent =
            statusMessages[order.status] || "Your order status is " + order.status + ".";

        const info = document.getElementById("trackedOrderInfo");
        info.replaceChildren();
        [
            ["Order type", orderTypeLabel(order)],
            ["Total", formatMoney(order.total)]
        ].forEach(function (entry) {
            const field = document.createElement("div");
            const label = document.createElement("span");
            const value = document.createElement("strong");
            label.textContent = entry[0] + ": ";
            value.textContent = entry[1];
            field.append(label, value);
            info.appendChild(field);
        });

        renderItems(order.items);
        renderProgress(order);
        result.hidden = false;
    }

    async function refreshOrder() {
        if (isRefreshing || !trackedOrderId || !trackedPhone) {
            return;
        }

        isRefreshing = true;
        try {
            const response = await fetch("../../Php/track-order.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId: trackedOrderId,
                    phone: trackedPhone
                })
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "The order status could not be loaded.");
            }

            if (lastStatus && lastStatus !== data.order.status) {
                statusUpdate.textContent =
                    "Your order status changed from " + lastStatus + " to " + data.order.status + ".";
                statusUpdate.hidden = false;
            }

            lastStatus = data.order.status;
            renderOrder(data.order);
            showMessage("", false);
            if (!refreshTimer) {
                refreshTimer = window.setInterval(function () {
                    refreshOrder();
                }, 15000);
            }
        } catch (error) {
            showMessage(error.message || "The order status could not be loaded.", true);
        } finally {
            isRefreshing = false;
        }
    }

    form.addEventListener("submit", async function (event) {
        event.preventDefault();
        trackedOrderId = orderInput.value.trim();
        trackedPhone = phoneInput.value.trim();
        lastStatus = "";
        result.hidden = true;
        statusUpdate.hidden = true;
        showMessage("Looking up your order...", false);
        submitButton.disabled = true;

        try {
            await refreshOrder();
        } finally {
            submitButton.disabled = false;
        }
    });

    window.addEventListener("focus", function () {
        refreshOrder();
    });

    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            refreshOrder();
        }
    });

    const query = new URLSearchParams(window.location.search);
    const orderId = query.get("orderId") || query.get("order");
    if (orderId) {
        orderInput.value = orderId;
        phoneInput.focus();
    }
    document.getElementById("trackYear").textContent = String(new Date().getFullYear());
});
