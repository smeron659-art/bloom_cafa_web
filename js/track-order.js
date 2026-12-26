"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const store = window.BloomOrderStore;
    const form = document.getElementById("trackOrderForm");
    const orderInput = document.getElementById("orderNumberInput");
    const phoneInput = document.getElementById("phoneInput");
    const message = document.getElementById("trackingMessage");
    const statusUpdate = document.getElementById("trackingStatusUpdate");
    const result = document.getElementById("trackingResult");
    let verifiedOrderId = null;
    let lastSeenStatus = null;

    document.getElementById("trackYear").textContent = String(new Date().getFullYear());
    const requestedOrder = new URLSearchParams(window.location.search).get("orderId");
    if (requestedOrder) {
        orderInput.value = requestedOrder;
    }

    function formatDate(value) {
        const date = value ? new Date(value) : null;
        return date && !Number.isNaN(date.getTime())
            ? date.toLocaleString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            })
            : "Date unavailable";
    }

    function phoneDigits(value) {
        return String(value || "").replace(/\D/g, "");
    }

    function statusClass(status) {
        return "status-" + status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function renderOrder(order) {
        lastSeenStatus = order.status;
        document.getElementById("trackedOrderNumber").textContent = order.orderId;
        document.getElementById("trackedOrderTitle").textContent =
            order.orderType === "Dine-In" ? "Dine-in order" : "Delivery order";
        document.getElementById("trackedOrderMeta").textContent =
            formatDate(order.date || order.createdAt) + " · " + order.paymentStatus;
        const badge = document.getElementById("trackedStatus");
        badge.textContent = order.status;
        badge.className = "customer-order-status " + statusClass(order.status);
        document.getElementById("trackingStatusMessage").textContent =
            store.getStatusMessage(order.status, order.orderType);
        const info = document.getElementById("trackedOrderInfo");
        const quantity = order.items.reduce((sum, item) =>
            sum + Number(item.quantity || item.qty || 1), 0);
        const total = order.totals && order.totals.total !== undefined
            ? Number(order.totals.total)
            : NaN;
        const amount = Number.isFinite(total)
            ? total
            : order.items.reduce((sum, item) =>
                sum + Number(item.price || 0) * Number(item.quantity || item.qty || 1), 0);
        info.replaceChildren();
        [
            ["Items", String(quantity)],
            ["Total", amount.toLocaleString("en-ET", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " ETB"]
        ].forEach(([label, value]) => {
            const detail = document.createElement("span");
            const title = document.createElement("strong");
            title.textContent = label + ": ";
            detail.append(title, document.createTextNode(value));
            info.appendChild(detail);
        });

        const steps = store.getProgressSteps(order.orderType);
        const previousStatus = order.status === "Cancelled" && order.statusHistory.length > 1
            ? order.statusHistory[order.statusHistory.length - 2].newStatus
            : "";
        const activeStatus = order.status === "Cancelled" ? previousStatus : order.status;
        const activeIndex = steps.findIndex(step => step.status === activeStatus);
        const timeline = document.getElementById("trackingTimeline");
        timeline.replaceChildren();
        steps.forEach((step, index) => {
            const item = document.createElement("li");
            const current = index === activeIndex && order.status !== "Cancelled";
            const isComplete = index < activeIndex ||
                (order.status === "Cancelled" && index === activeIndex);
            item.className = isComplete
                ? "is-complete"
                : current ? "is-current" : "is-upcoming";
            const dot = document.createElement("span");
            dot.className = "timeline-dot";
            dot.setAttribute("aria-hidden", "true");
            const content = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = step.label;
            const description = document.createElement("small");
            description.textContent = store.getStatusMessage(step.status, order.orderType);
            const historyEntry = order.statusHistory.slice().reverse()
                .find(entry => entry.newStatus === step.status);
            content.append(title, description);
            if (historyEntry) {
                const time = document.createElement("time");
                time.textContent = formatDate(historyEntry.changedAt);
                content.appendChild(time);
            } else if (current) {
                const time = document.createElement("time");
                time.textContent = "Current stage";
                content.appendChild(time);
            }
            item.append(dot, content);
            timeline.appendChild(item);
        });
        if (order.status === "Cancelled") {
            const canceled = document.createElement("li");
            canceled.className = "is-current";
            const dot = document.createElement("span");
            dot.className = "timeline-dot";
            dot.setAttribute("aria-hidden", "true");
            const content = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = "Cancelled";
            const description = document.createElement("small");
            description.textContent = store.getStatusMessage("Cancelled", order.orderType);
            content.append(title, description);
            canceled.append(dot, content);
            timeline.appendChild(canceled);
        }

        const history = document.getElementById("trackingHistory");
        history.replaceChildren();
        order.statusHistory.slice().reverse().forEach(entry => {
            const line = document.createElement("li");
            line.appendChild(document.createTextNode(
                entry.previousStatus + " → " + entry.newStatus
            ));
            const details = document.createElement("span");
            details.textContent = formatDate(entry.changedAt) + " · " + entry.staffName;
            line.appendChild(details);
            history.appendChild(line);
        });
        result.hidden = false;
    }

    function findVerifiedOrder() {
        const orderId = orderInput.value.trim().toLowerCase();
        const phone = phoneDigits(phoneInput.value);
        if (!orderId || !phone) {
            return null;
        }
        return store.loadOrders().find(order =>
            order.orderId.toLowerCase() === orderId &&
            phoneDigits((order.customer && order.customer.phone) || order.phone) === phone
        ) || null;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        try {
            const order = findVerifiedOrder();
            if (!order) {
                verifiedOrderId = null;
                result.hidden = true;
                message.textContent = "We couldn't find an order with that number and phone combination.";
                message.hidden = false;
                return;
            }
            verifiedOrderId = order.orderId;
            message.hidden = true;
            statusUpdate.hidden = true;
            renderOrder(order);
        } catch (error) {
            verifiedOrderId = null;
            result.hidden = true;
            message.textContent = "Order data could not be loaded. Check the saved order data or browser storage settings.";
            message.hidden = false;
            console.error("Could not load Bloom Café order tracking:", error);
        }
    });

    window.addEventListener("storage", function (event) {
        if (!verifiedOrderId || (event.key !== store.storageKey && event.key !== null)) {
            return;
        }
        refreshTrackedOrder();
    });
    window.addEventListener("focus", refreshTrackedOrder);
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            refreshTrackedOrder();
        }
    });

    function refreshTrackedOrder() {
        if (!verifiedOrderId) {
            return;
        }
        try {
            const order = store.loadOrders().find(item => item.orderId === verifiedOrderId);
            if (order) {
                if (lastSeenStatus && lastSeenStatus !== order.status) {
                    statusUpdate.textContent = order.orderId + " status changed from " +
                        lastSeenStatus + " to " + order.status + ".";
                    statusUpdate.hidden = false;
                }
                renderOrder(order);
            }
        } catch (error) {
            result.hidden = true;
            message.textContent = "Order data could not be refreshed. Check the saved order data or browser storage settings.";
            message.hidden = false;
            console.error("Could not refresh Bloom Café order tracking:", error);
        }
    });
});
