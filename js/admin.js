"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const message = document.getElementById("dashboardMessage");
    const updated = document.getElementById("dashboardUpdated");
    const refreshButton = document.getElementById("refreshOrders");
    const liveDot = document.querySelector(".summary-live-dot");
    let isLoading = false;

    const pageLoadedAt = new Date();
    document.getElementById("dashboardDate").textContent =
        pageLoadedAt.toLocaleDateString("en-ET", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    document.getElementById("dashboardTitle").textContent =
        pageLoadedAt.getHours() < 12
            ? "Good morning"
            : pageLoadedAt.getHours() < 18
                ? "Good afternoon"
                : "Good evening";

    function showMessage(text, isError) {
        message.textContent = text;
        message.hidden = !text;
        message.classList.toggle("is-error", Boolean(isError));
        message.classList.toggle("is-success", Boolean(text) && !isError);
    }

    async function loadSummary() {
        if (isLoading) {
            return;
        }

        isLoading = true;
        refreshButton.disabled = true;
        refreshButton.classList.add("is-loading");
        try {
            const response = await fetch("../../Php/get_orders.php", {
                cache: "no-store",
                headers: { "Accept": "application/json" }
            });
            let data;
            try {
                data = await response.json();
            } catch {
                throw new Error("The dashboard did not receive valid data from PHP.");
            }

            if (!response.ok || !data.success || !data.stats) {
                throw new Error(data.message || "The database summary could not be loaded.");
            }

            document.getElementById("totalOrders").textContent =
                String(data.stats.totalOrders);
            document.getElementById("pendingOrders").textContent =
                String(data.stats.pendingOrders);
            document.getElementById("activeOrders").textContent =
                String(data.stats.activeOrders);
            document.getElementById("availableFoods").textContent =
                String(data.stats.availableFoods);

            const now = new Date();
            updated.textContent = "Updated " + now.toLocaleTimeString("en-ET", {
                hour: "2-digit",
                minute: "2-digit"
            });

            showMessage(
                data.stats.totalOrders === 0
                    ? "Connected to " + data.database + ". No customer orders have been saved yet."
                    : "",
                false
            );
            liveDot.classList.remove("is-error");
        } catch (error) {
            showMessage(
                error.message + " Check that Apache and MySQL are running in XAMPP.",
                true
            );
            updated.textContent = "Database summary unavailable";
            liveDot.classList.add("is-error");
            console.error("Could not load Bloom Café dashboard summary:", error);
        } finally {
            isLoading = false;
            refreshButton.disabled = false;
            refreshButton.classList.remove("is-loading");
        }
    }

    refreshButton.addEventListener("click", loadSummary);
    window.addEventListener("focus", loadSummary);
    window.setInterval(loadSummary, 30000);
    loadSummary();
});
