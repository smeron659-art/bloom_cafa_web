"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const store = window.BloomOrderStore;
    const list = document.getElementById("customerOrderList");
    const empty = document.getElementById("emptyCustomerOrders");
    const message = document.getElementById("ordersMessage");



    const statusUpdate = document.getElementById("customerStatusUpdate");
    const dialog = document.getElementById("customerDetailsDialog");
    const detailsContent = document.getElementById("customerDetailsContent");
    let orders = [];
    let openOrderId = null;

    document.getElementById("ordersYear").textContent = String(new Date().getFullYear());

    function formatMoney(amount) {
        const value = Number(amount);
        return Number.isFinite(value)
            ? value.toLocaleString("en-ET", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " ETB"
            : "—";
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

    function orderTotal(order) {
        const total = order.totals && order.totals.total !== undefined
            ? Number(order.totals.total)
            : NaN;
        return Number.isFinite(total) ? total : order.items.reduce((sum, item) =>
            sum + Number(item.price || 0) * Number(item.quantity || item.qty || 1), 0);
    }

    function statusClass(status) {
        return "status-" + status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function customerName(order) {
        const customer = order.customer || {};
        return [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
            customer.name || order.customerName || "Guest";
    }

    function renderTimeline(container, order) {
        const steps = store.getProgressSteps(order.orderType);
        const previousStatus = order.status === "Cancelled" && order.statusHistory.length > 1
            ? order.statusHistory[order.statusHistory.length - 2].newStatus
            : "";
        const activeStatus = order.status === "Cancelled" ? previousStatus : order.status;
        const activeIndex = steps.findIndex(step => step.status === activeStatus);
        const timeline = document.createElement("ol");
        timeline.className = "customer-timeline";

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
            content.appendChild(title);
            content.appendChild(description);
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

        container.replaceChildren(timeline);
        if (order.status === "Cancelled") {
            const cancelled = document.createElement("p");
            cancelled.className = "tracking-status-message";
            cancelled.textContent = store.getStatusMessage("Cancelled", order.orderType);
            container.appendChild(cancelled);
        }
    }

    function renderDetails(order) {
        document.getElementById("customerDetailsTitle").textContent = order.orderId;
        detailsContent.replaceChildren();
        detailsContent.className = "customer-dialog-content";
        const customer = order.customer || {};
        const details = document.createElement("div");
        details.className = "customer-detail-grid";
        [
            ["Customer", customerName(order)],
            ["Phone", customer.phone || order.phone || "—"],
            ["Email", customer.email || "—"],
            ["Order date", formatDate(order.date || order.createdAt)],
            ["Order type", order.orderType === "Dine-In" ? "Dine-in" : "Delivery"],
            ["Payment status", order.paymentStatus],
            ["Current status", order.status]
        ].forEach(([label, value]) => {
            const field = document.createElement("div");
            const caption = document.createElement("span");
            caption.textContent = label;
            const text = document.createElement("strong");
            text.textContent = String(value);
            field.append(caption, text);
            details.appendChild(field);
        });
        detailsContent.appendChild(details);

        const deliveryAddress = order.deliveryAddress || order.address;
        if (deliveryAddress && typeof deliveryAddress === "object") {
            const addressHeading = document.createElement("h3");
            addressHeading.textContent = "Delivery address";
            const address = document.createElement("p");
            address.textContent = [
                deliveryAddress.street,
                deliveryAddress.area,
                deliveryAddress.city,
                deliveryAddress.landmark
            ].filter(Boolean).join(", ") || "Address not provided";
            detailsContent.append(addressHeading, address);
        } else if (typeof deliveryAddress === "string" && deliveryAddress) {
            const addressHeading = document.createElement("h3");
            addressHeading.textContent = "Delivery address";
            const address = document.createElement("p");
            address.textContent = deliveryAddress;
            detailsContent.append(addressHeading, address);
        } else if (order.tableNumber) {
            const table = document.createElement("p");
            table.textContent = "Table: " + order.tableNumber;
            detailsContent.appendChild(table);
        }
        if (order.notes) {
            const notes = document.createElement("p");
            notes.textContent = "Order notes: " + order.notes;
            detailsContent.appendChild(notes);
        }

        const itemsHeading = document.createElement("h3");
        itemsHeading.textContent = "Food items";
        detailsContent.appendChild(itemsHeading);
        const itemList = document.createElement("div");
        order.items.forEach(item => {
            const quantity = Number(item.quantity || item.qty || 1);
            const line = document.createElement("div");
            line.className = "customer-detail-line";
            const description = document.createElement("span");
            description.textContent = quantity + " x " + String(item.name || "Item") +
                " · " + formatMoney(item.price) + " each";
            const amount = document.createElement("strong");
            amount.textContent = formatMoney(Number(item.price || 0) * quantity);
            line.append(description, amount);
            itemList.appendChild(line);
        });
        detailsContent.appendChild(itemList);

        const totals = order.totals || {};
        const summary = document.createElement("div");
        summary.className = "customer-detail-totals";
        [
            ["Subtotal", totals.subtotal],
            ["Delivery fee", totals.delivery],
            ["Tax", totals.tax],
            ["Total", totals.total === undefined ? orderTotal(order) : totals.total]
        ].forEach(([label, value]) => {
            const line = document.createElement("div");
            const title = document.createElement("span");
            title.textContent = label;
            const amount = document.createElement("strong");
            amount.textContent = formatMoney(value);
            line.append(title, amount);
            summary.appendChild(line);
        });
        detailsContent.appendChild(summary);

        const progressHeading = document.createElement("h3");
        progressHeading.textContent = "Order progress";
        const progress = document.createElement("div");
        renderTimeline(progress, order);
        detailsContent.append(progressHeading, progress);

        const historyHeading = document.createElement("h3");
        historyHeading.textContent = "Status history";
        const history = document.createElement("ol");
        history.className = "customer-history-list";
        order.statusHistory.slice().reverse().forEach(entry => {
            const line = document.createElement("li");
            line.appendChild(document.createTextNode(
                entry.previousStatus + " → " + entry.newStatus
            ));
            const metadata = document.createElement("span");
            metadata.textContent = formatDate(entry.changedAt) + " · " + entry.staffName;
            line.appendChild(metadata);
            history.appendChild(line);
        });
        detailsContent.append(historyHeading, history);
    }

    function renderOrders() {
        list.replaceChildren();
        empty.hidden = orders.length > 0;
        orders.slice().sort((left, right) =>
            new Date(right.date || right.createdAt || 0) -
            new Date(left.date || left.createdAt || 0)
        ).forEach(order => {
            const card = document.createElement("article");
            card.className = "customer-order-card";




            
            const heading = document.createElement("div");
            heading.className = "customer-card-heading";



            const orderHeading = document.createElement("div");
            const title = document.createElement("h2");
            title.textContent = order.orderId;


            const date = document.createElement("p");
            date.textContent = formatDate(order.date || order.createdAt);
            orderHeading.append(title, date);
            const badge = document.createElement("span");
            badge.className = "customer-order-status " + statusClass(order.status);
            badge.textContent = order.status;
            heading.append(orderHeading, badge);

            const summary = document.createElement("div");
            summary.className = "customer-card-summary";
            [
                ["Items", String(order.items.reduce((sum, item) =>
                    sum + Number(item.quantity || item.qty || 1), 0))],
                ["Total", formatMoney(orderTotal(order))],
                ["Order type", order.orderType === "Dine-In" ? "Dine-in" : "Delivery"],
                ["Payment", order.paymentStatus]
            ].forEach(([label, value]) => {
                const field = document.createElement("div");
                const caption = document.createElement("span");
                caption.textContent = label;
                const text = document.createElement("strong");
                text.textContent = value;
                field.append(caption, text);
                summary.appendChild(field);
            });

            const itemSummary = document.createElement("div");
            itemSummary.className = "customer-item-summary";
            itemSummary.textContent = order.items.map(item =>
                Number(item.quantity || item.qty || 1) + " x " + String(item.name || "Item")
            ).join(", ") || "No item details";
            const actions = document.createElement("div");
            actions.className = "customer-card-actions";
            const view = document.createElement("button");
            view.type = "button";
            view.className = "customer-action secondary";
            view.dataset.orderId = order.orderId;
            view.textContent = "View Details";
            const track = document.createElement("a");
            track.className = "customer-action";
            track.href = "track-order.html?orderId=" + encodeURIComponent(order.orderId);
            track.textContent = "Track Order";
            actions.append(view, track);
            card.append(heading, summary, itemSummary, actions);
            list.appendChild(card);
        });
    }

    function refreshOrders() {
        try {
            const previousStatuses = new Map(orders.map(order => [order.orderId, order.status]));
            let savedOrders = store.loadOrders();
            const lastOrderData = window.localStorage.getItem("bloomLastOrder");

            if (lastOrderData) {
                const lastOrder = JSON.parse(lastOrderData);
                const lastOrderId = lastOrder && typeof lastOrder === "object"
                    ? String(lastOrder.orderId || "")
                    : "";
                if (lastOrderId &&
                    !savedOrders.some(order => order.orderId === lastOrderId)) {
                    savedOrders = store.saveOrders(savedOrders.concat(lastOrder));
                }
            }

            orders = savedOrders.sort((left, right) =>
                new Date(right.date || right.createdAt || 0) -
                new Date(left.date || left.createdAt || 0)
            );
            message.hidden = true;
            renderOrders();
            const changes = orders.filter(order =>
                previousStatuses.has(order.orderId) &&
                previousStatuses.get(order.orderId) !== order.status
            );
            if (changes.length > 0) {
                statusUpdate.textContent = changes.map(order => {
                    const previousStatus = previousStatuses.get(order.orderId);
                    return order.orderId + " status changed from " +
                        previousStatus + " to " + order.status + ".";
                }).join(" ");
                statusUpdate.hidden = false;
            }  
        } catch (error) {
            orders = [];
            renderOrders();
            message.textContent = "Your saved orders could not be loaded. Please refresh the page or check your browser storage settings.";
            message.hidden = false;
            console.error("Could not read Bloom Café orders:", error);
        }
        if (openOrderId) {
            const openOrder = orders.find(order => order.orderId === openOrderId);
            if (openOrder) {
                renderDetails(openOrder);
            }
        }
    }

    list.addEventListener("click", function (event) {
        const button = event.target.closest("button[data-order-id]");
        if (!button) {
            return;
        }
        const order = orders.find(item => item.orderId === button.dataset.orderId);
        if (order) {
            openOrderId = order.orderId;
            renderDetails(order);
            dialog.showModal();
        }
    });
    document.getElementById("closeCustomerDetails").addEventListener("click", function () {
        dialog.close();
    });
    dialog.addEventListener("close", function () {
        openOrderId = null;
    });
    window.addEventListener("storage", function (event) {
        if (event.key === store.storageKey || event.key === null) {
            refreshOrders();
        }
    });
    window.addEventListener("focus", refreshOrders);
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            refreshOrders();
        }
    });

    refreshOrders();
});
