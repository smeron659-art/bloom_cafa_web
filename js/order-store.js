"use strict";

(function () {
    const STORAGE_KEY = "bloomOrders";
    const STATUSES = [
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ];
    const DINE_IN_STATUSES = [
        "Pending",
        "Confirmed",
        "Preparing",
        "Ready",
        "Delivered",
        "Cancelled"
    ];
    const DELIVERY_STATUSES = STATUSES.slice();

    function normalizeStatus(status) {
        const value = String(status || "Pending").trim().toLowerCase();
        if (value === "completed") {
            return "Delivered";
        }

        const match = STATUSES.find(item => item.toLowerCase() === value);
        if (!match) {
            throw new TypeError("Saved order has an unsupported status.");
        }
        return match;
    }

    function normalizeOrder(order, index) {
        if (!order || typeof order !== "object" || Array.isArray(order)) {
            throw new TypeError("Saved order data is not a valid order.");
        }

        const customer = order.customer && typeof order.customer === "object"
            ? order.customer
            : {};
        const rawType = String(order.orderType || order.fulfillment || "").toLowerCase();
        const orderType = rawType.indexOf("deliver") !== -1 ||
            order.deliveryAddress || order.address
            ? "Delivery"
            : "Dine-In";
        const status = normalizeStatus(order.status);
        const orderId = String(order.orderId || order.id || "Order " + (index + 1));
        const statusHistory = Array.isArray(order.statusHistory)
            ? order.statusHistory.map(entry => {
                if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
                    throw new TypeError("Saved order status history is invalid.");
                }
                return {
                    previousStatus: String(entry.previousStatus || "Order placed"),
                    newStatus: normalizeStatus(entry.newStatus || status),
                    changedAt: String(entry.changedAt || order.date || new Date().toISOString()),
                    staffName: String(entry.staffName || entry.staff || "System")
                };
            })
            : [];

        if (statusHistory.length === 0) {
            statusHistory.push({
                previousStatus: "Order placed",
                newStatus: status,
                changedAt: String(order.date || order.createdAt || new Date().toISOString()),
                staffName: "System"
            });
        }

        return Object.assign({}, order, {
            orderId: orderId,
            orderType: orderType,
            customer: customer,
            items: Array.isArray(order.items) ? order.items : [],
            status: status,
            paymentStatus: String(order.paymentStatus || "Not recorded"),
            statusHistory: statusHistory
        });
    }

    function loadOrders() {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === null) {
            return [];
        }

        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
            throw new TypeError("Saved order data is not a valid order list.");
        }
        return parsed.map(normalizeOrder);
    }

    function saveOrders(orders) {
        if (!Array.isArray(orders)) {
            throw new TypeError("Orders must be provided as a list.");
        }
        const normalized = orders.map(normalizeOrder);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        return normalized;
    }

    function saveOrder(order) {
        const orders = loadOrders();
        const normalized = normalizeOrder(order, orders.length);
        orders.push(normalized);
        saveOrders(orders);
        window.localStorage.setItem("bloomLastOrder", JSON.stringify(normalized));
        return normalized;
    }

    function getStatuses(orderType) {
        return String(orderType).toLowerCase().indexOf("deliver") !== -1
            ? DELIVERY_STATUSES.slice()
            : DINE_IN_STATUSES.slice();
    }

    function getProgressSteps(orderType) {
        const delivery = String(orderType).toLowerCase().indexOf("deliver") !== -1;
        const steps = [
            { status: "Pending", label: "Order Received" },
            { status: "Confirmed", label: "Confirmed" },
            { status: "Preparing", label: "Preparing" },
            { status: "Ready", label: "Ready" }
        ];
        if (delivery) {
            steps.push({ status: "Out for Delivery", label: "Out for Delivery" });
        }
        steps.push({ status: "Delivered", label: "Delivered" });
        return steps;
    }

    function getStatusMessage(status, orderType) {
        const dineIn = String(orderType).toLowerCase().indexOf("deliver") === -1;
        const messages = {
            "Pending": "Your order has been received.",
            "Confirmed": "Your order has been confirmed.",
            "Preparing": "Our kitchen is preparing your food.",
            "Ready": dineIn
                ? "Your food is ready for collection or is being brought to your table."
                : "Your food is ready and will be handed to the delivery team.",
            "Out for Delivery": "Your order is on its way.",
            "Delivered": dineIn
                ? "Your order has been brought to your table or collected."
                : "Your order has been delivered.",
            "Cancelled": "This order has been cancelled."
        };
        return messages[normalizeStatus(status)];
    }

    function updateStatus(orderId, newStatus, staffName) {
        const orders = loadOrders();
        const order = orders.find(item => item.orderId === String(orderId));
        if (!order) {
            throw new Error("The selected order could not be found.");
        }

        const normalizedStatus = normalizeStatus(newStatus);
        if (!getStatuses(order.orderType).includes(normalizedStatus)) {
            throw new TypeError("That status is not available for this order type.");
        }
        if (order.status === normalizedStatus) {
            return order;
        }

        const lastOrder = window.localStorage.getItem("bloomLastOrder");
        const recent = lastOrder ? JSON.parse(lastOrder) : null;
        order.statusHistory.push({
            previousStatus: order.status,
            newStatus: normalizedStatus,
            changedAt: new Date().toISOString(),
            staffName: String(staffName || "Café Staff")
        });
        order.status = normalizedStatus;
        const savedOrders = saveOrders(orders);
        const updated = savedOrders.find(item => item.orderId === String(orderId));
        if (recent && recent.orderId === updated.orderId) {
            window.localStorage.setItem("bloomLastOrder", JSON.stringify(updated));
        }
        return updated;
    }

    window.BloomOrderStore = {
        storageKey: STORAGE_KEY,
        loadOrders: loadOrders,
        saveOrders: saveOrders,
        saveOrder: saveOrder,
        getStatuses: getStatuses,
        getProgressSteps: getProgressSteps,
        getStatusMessage: getStatusMessage,
        updateStatus: updateStatus
    };
})();
