"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const store = window.BloomOrderStore;
    const ordersTableBody = document.getElementById("ordersTableBody");
    const emptyOrders = document.getElementById("emptyOrders");
    const dashboardMessage = document.getElementById("dashboardMessage");
    const searchInput = document.getElementById("orderSearch");
    const statusFilter = document.getElementById("statusFilter");
    const typeFilter = document.getElementById("typeFilter");
    const visibleOrderCount = document.getElementById("visibleOrderCount");
    const detailsDialog = document.getElementById("orderDetailsDialog");
    const detailsContent = document.getElementById("orderDetailsContent");
    let orders = [];
    let openOrderId = null;

    document.getElementById("dashboardDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

    function notify(message, isError) {
        dashboardMessage.textContent = message;
        dashboardMessage.hidden = !message;
        dashboardMessage.classList.toggle("is-error", Boolean(isError));
        dashboardMessage.classList.toggle("is-success", Boolean(message) && !isError);
    }

    function formatMoney(amount) {
        const value = Number(amount);
        return Number.isFinite(value)
            ? value.toLocaleString("en-ET", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }) + " ETB"
            : "—";
    }

    function orderTotal(order) {
        const total = order.totals && order.totals.total !== undefined
            ? Number(order.totals.total)
            : NaN;
        if (Number.isFinite(total)) {
            return total;
        }
        return order.items.reduce((sum, item) => {
            const price = Number(item.price);
            const quantity = Number(item.quantity || item.qty || 1);
            return Number.isFinite(price) && Number.isFinite(quantity)
                ? sum + price * quantity
                : sum;
        }, 0);
    }

    function orderDate(order) {
        const value = order.date || order.createdAt || order.timestamp;
        const date = value ? new Date(value) : null;
        return date && !Number.isNaN(date.getTime()) ? date : null;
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
            : "—";
    }

    function customerName(order) {
        const customer = order.customer || {};
        return [
            customer.firstName,
            customer.lastName
        ].filter(Boolean).join(" ") || customer.name || order.customerName || "Guest";
    }

    function statusClass(status) {
        return "status-" + status.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function addCell(row, className, text) {
        const cell = document.createElement("td");
        if (className) {
            cell.className = className;
        }
        cell.textContent = text;
        row.appendChild(cell);
        return cell;
    }

    function addCustomerCell(row, order) {
        const cell = document.createElement("td");
        cell.className = "customer-cell";
        const name = document.createElement("strong");
        name.textContent = customerName(order);
        const phone = document.createElement("span");
        phone.textContent = String((order.customer && order.customer.phone) || order.phone || "No phone");
        cell.append(name, phone);
        row.appendChild(cell);
    }

    function addItemsCell(row, order) {
        const cell = document.createElement("td");
        cell.className = "items-cell";
        const totalQuantity = order.items.reduce((sum, item) => {
            const quantity = Number(item.quantity || item.qty || 1);
            return sum + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
        }, 0);
        const quantity = document.createElement("strong");
        quantity.textContent = totalQuantity + (totalQuantity === 1 ? " item" : " items");
        const names = document.createElement("span");
        names.textContent = order.items.map(item =>
            (Number(item.quantity || item.qty || 1)) + " x " + String(item.name || "Item")
        ).join(", ") || "No items";
        cell.append(quantity, names);
        row.appendChild(cell);
    }

    function addStatusCell(row, order) {
        const cell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status-badge " + statusClass(order.status);
        badge.textContent = order.status;

        const select = document.createElement("select");
        select.className = "status-select";
        select.dataset.orderId = order.orderId;
        select.setAttribute("aria-label", "Change status for " + order.orderId);
        store.getStatuses(order.orderType).forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            option.selected = status === order.status;
            select.appendChild(option);
        });
        cell.append(badge, select);
        row.appendChild(cell);
    }

    function renderOrders() {
        const query = searchInput.value.trim().toLowerCase();
        const status = statusFilter.value.toLowerCase();
        const type = typeFilter.value.toLowerCase();
        const filtered = orders
            .filter(order => {
                const matchesStatus = status === "all" || order.status.toLowerCase() === status;
                const orderType = order.orderType.toLowerCase();
                const matchesType = type === "all" || orderType === type;
                const matchesSearch = !query ||
                    String(order.orderId).toLowerCase().includes(query) ||
                    customerName(order).toLowerCase().includes(query);
                return matchesStatus && matchesType && matchesSearch;
            })
            .sort((left, right) => {
                const leftDate = orderDate(left);
                const rightDate = orderDate(right);
                return (rightDate ? rightDate.getTime() : 0) -
                    (leftDate ? leftDate.getTime() : 0);
            });

        ordersTableBody.replaceChildren();
        visibleOrderCount.textContent =
            filtered.length + (filtered.length === 1 ? " order" : " orders");
        emptyOrders.hidden = filtered.length > 0;
        emptyOrders.textContent = orders.length === 0
            ? "No orders have been saved in this browser yet."
            : "No orders match your filters.";

        filtered.forEach(order => {
            const row = document.createElement("tr");
            addCell(row, "order-number", order.orderId);
            addCustomerCell(row, order);
            addItemsCell(row, order);
            addCell(row, "", order.orderType === "Dine-In" ? "Dine-in" : "Delivery");
            addCell(row, "", order.paymentStatus);
            addCell(row, "order-total", formatMoney(orderTotal(order)));
            addStatusCell(row, order);
            addCell(row, "", formatDate(orderDate(order)));

            const actionCell = document.createElement("td");
            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "details-button";
            viewButton.dataset.orderId = order.orderId;
            viewButton.textContent = "View Details";
            actionCell.appendChild(viewButton);
            row.appendChild(actionCell);
            ordersTableBody.appendChild(row);
        });
    }

    function renderProgress(container, order) {
        const steps = store.getProgressSteps(order.orderType);
        const previousStatus = order.status === "Cancelled" && order.statusHistory.length > 1
            ? order.statusHistory[order.statusHistory.length - 2].newStatus
            : "";
        const progressStatus = order.status === "Cancelled" ? previousStatus : order.status;
        const activeIndex = steps.findIndex(step => step.status === progressStatus);
        const timeline = document.createElement("ol");
        timeline.className = "order-timeline";

        steps.forEach((step, index) => {
            const item = document.createElement("li");
            const isComplete = index < activeIndex ||
                (order.status === "Cancelled" && index === activeIndex);
            item.className = isComplete
                ? "is-complete"
                : index === activeIndex && order.status !== "Cancelled"
                    ? "is-current"
                    : "is-upcoming";
            const marker = document.createElement("span");
            marker.className = "timeline-marker";
            marker.setAttribute("aria-hidden", "true");
            const content = document.createElement("div");
            const label = document.createElement("strong");
            label.textContent = step.label;
            const historyEntry = order.statusHistory.slice().reverse()
                .find(entry => entry.newStatus === step.status);
            const time = document.createElement("span");
            time.textContent = historyEntry ? formatDate(historyEntry.changedAt) :
                (index === activeIndex && order.status !== "Cancelled" ? "Current stage" : "Upcoming");
            content.append(label, time);
            item.append(marker, content);
            timeline.appendChild(item);
        });

        container.replaceChildren(timeline);
        if (order.status === "Cancelled") {
            const cancelled = document.createElement("p");
            cancelled.className = "cancelled-note";
            cancelled.textContent = store.getStatusMessage("Cancelled", order.orderType);
            container.appendChild(cancelled);
        }
    }

    function renderDetails(order) {
        document.getElementById("detailsTitle").textContent = order.orderId;
        detailsContent.replaceChildren();
        const customer = order.customer || {};
        const overview = document.createElement("dl");
        overview.className = "details-grid";
        [
            ["Customer", customerName(order)],
            ["Phone", customer.phone || order.phone || "—"],
            ["Email", customer.email || "—"],
            ["Order type", order.orderType === "Dine-In" ? "Dine-in" : "Delivery"],
            ["Payment status", order.paymentStatus],
            ["Current status", order.status],
            ["Order date", formatDate(orderDate(order))]
        ].forEach(([label, value]) => {
            const item = document.createElement("div");
            const term = document.createElement("dt");
            term.textContent = label;
            const description = document.createElement("dd");
            description.textContent = String(value);
            item.append(term, description);
            overview.appendChild(item);
        });
        detailsContent.appendChild(overview);

        const deliveryAddress = order.deliveryAddress || order.address;
        if (order.orderType === "Delivery" && deliveryAddress) {
            const address = deliveryAddress;
            const addressHeading = document.createElement("h3");
            addressHeading.textContent = "Delivery address";
            const addressText = document.createElement("p");
            addressText.textContent = typeof address === "string"
                ? address
                : [address.street, address.area, address.city, address.landmark]
                    .filter(Boolean).join(", ");
            detailsContent.append(addressHeading, addressText);
        } else if (order.tableNumber) {
            const tableText = document.createElement("p");
            tableText.textContent = "Table: " + order.tableNumber;
            detailsContent.appendChild(tableText);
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
        itemList.className = "details-items";
        order.items.forEach(item => {
            const line = document.createElement("div");
            line.className = "details-item";
            const name = document.createElement("span");
            const quantity = Number(item.quantity || item.qty || 1);
            name.textContent = quantity + " x " + String(item.name || "Item") +
                " · " + formatMoney(item.price) + " each";
            const amount = document.createElement("strong");
            amount.textContent = formatMoney(Number(item.price || 0) * quantity);
            line.append(name, amount);
            itemList.appendChild(line);
        });
        detailsContent.appendChild(itemList);

        const totals = order.totals || {};
        const totalsList = document.createElement("dl");
        totalsList.className = "details-totals";
        [
            ["Subtotal", totals.subtotal],
            ["Delivery fee", totals.delivery],
            ["Tax", totals.tax],
            ["Total", totals.total === undefined ? orderTotal(order) : totals.total]
        ].forEach(([label, value], index) => {
            const line = document.createElement("div");
            if (index === 3) {
                line.className = "details-grand-total";
            }
            const term = document.createElement("dt");
            term.textContent = label;
            const description = document.createElement("dd");
            description.textContent = formatMoney(value);
            line.append(term, description);
            totalsList.appendChild(line);
        });
        detailsContent.appendChild(totalsList);

        const progressHeading = document.createElement("h3");
        progressHeading.textContent = "Order progress";
        detailsContent.appendChild(progressHeading);
        const progress = document.createElement("div");
        renderProgress(progress, order);
        detailsContent.appendChild(progress);

        const historyHeading = document.createElement("h3");
        historyHeading.textContent = "Status history";
        detailsContent.appendChild(historyHeading);
        const history = document.createElement("ol");
        history.className = "status-history";
        order.statusHistory.slice().reverse().forEach(entry => {
            const line = document.createElement("li");
            const change = document.createElement("strong");
            change.textContent = entry.previousStatus + " → " + entry.newStatus;
            const metadata = document.createElement("span");
            metadata.textContent = formatDate(entry.changedAt) + " · " + entry.staffName;
            line.append(change, metadata);
            history.appendChild(line);
        });
        detailsContent.appendChild(history);
    }

    function refreshOrders() {
        try {
            orders = store.loadOrders();
            notify("", false);
            const pendingCount = orders.filter(order => order.status === "Pending").length;
            const activeCount = orders.filter(order =>
                ["Confirmed", "Preparing", "Ready", "Out for Delivery"].includes(order.status)
            ).length;
            document.getElementById("totalOrders").textContent = String(orders.length);
            document.getElementById("pendingOrders").textContent = String(pendingCount);
            document.getElementById("activeOrders").textContent = String(activeCount);
            document.getElementById("orderValue").textContent = formatMoney(
                orders.reduce((sum, order) => sum + orderTotal(order), 0)
            );
            renderOrders();
            if (openOrderId) {
                const openOrder = orders.find(order => order.orderId === openOrderId);
                if (openOrder) {
                    renderDetails(openOrder);
                }
            }
        } catch (error) {
            orders = [];
            renderOrders();
            notify("Orders could not be loaded from this browser. Check the saved order data or browser storage settings.", true);
            console.error("Could not read Bloom Café orders:", error);
        }
    }

    ordersTableBody.addEventListener("change", function (event) {
        const select = event.target.closest(".status-select");
        if (!select) {
            return;
        }
        try {
            const updated = store.updateStatus(select.dataset.orderId, select.value, "Café Staff");
            refreshOrders();
            notify(updated.orderId + " status changed to " + updated.status + ".", false);
        } catch (error) {
            notify("The order status could not be saved. " + error.message, true);
            console.error("Could not save Bloom Café order status:", error);
            refreshOrders();
        }
    });

    ordersTableBody.addEventListener("click", function (event) {
        const button = event.target.closest(".details-button");
        if (!button) {
            return;
        }
        const order = orders.find(item => item.orderId === button.dataset.orderId);
        if (order) {
            openOrderId = order.orderId;
            renderDetails(order);
            detailsDialog.showModal();
        }
    });

    document.getElementById("closeOrderDetails").addEventListener("click", function () {
        detailsDialog.close();
    });
    detailsDialog.addEventListener("close", function () {
        openOrderId = null;
    });
    searchInput.addEventListener("input", renderOrders);
    statusFilter.addEventListener("change", renderOrders);
    typeFilter.addEventListener("change", renderOrders);
    document.getElementById("refreshOrders").addEventListener("click", refreshOrders);
    window.addEventListener("storage", function (event) {
        if (event.key === store.storageKey || event.key === null) {
            refreshOrders();
        }
    });

    refreshOrders();
});
