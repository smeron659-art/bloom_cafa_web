"use strict";

document.addEventListener("DOMContentLoaded", function () {
    const page = document.querySelector(".manage-staff-page");
    const csrfToken = page.dataset.csrfToken;
    const currentAdminId = Number(page.dataset.adminId);
    const tableBody = document.getElementById("staffTableBody");
    const message = document.getElementById("staffMessage");
    const staffDialog = document.getElementById("staffDialog");
    const detailDialog = document.getElementById("detailDialog");
    const passwordDialog = document.getElementById("passwordDialog");
    const staffForm = document.getElementById("staffForm");
    const passwordForm = document.getElementById("passwordForm");
    const roleField = document.getElementById("staffRole");
    let searchTimer;

    function showMessage(text, isError) {
        message.textContent = text;
        message.hidden = !text;
        message.classList.toggle("is-error", Boolean(isError));
        if (text && !isError) {
            window.setTimeout(function () {
                if (message.textContent === text) {
                    message.hidden = true;
                }
            }, 5000);
        }
    }

    function showDialogMessage(text, dialogMessageId) {
        const dialogMessage = document.getElementById(dialogMessageId);
        dialogMessage.textContent = text;
        dialogMessage.hidden = !text;
    }

    async function readResponse(response) {
        let data;
        try {
            data = await response.json();
        } catch {
            throw new Error("The staff service returned an invalid response.");
        }

        if (!response.ok || !data.success) {
            throw new Error(data.message || "The staff request could not be completed.");
        }
        return data;
    }

    async function sendAction(payload) {
        const response = await fetch("manage-staff-api.php", {
            method: "POST",
            cache: "no-store",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "X-CSRF-Token": csrfToken
            },
            body: JSON.stringify(payload)
        });
        return readResponse(response);
    }

    function addCell(row, text, className) {
        const cell = document.createElement("td");
        cell.textContent = text;
        if (className) {
            cell.className = className;
        }
        row.appendChild(cell);
        return cell;
    }

    function addAction(actions, label, handler, className, disabled, title) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "staff-action-button" + (className ? " " + className : "");
        button.textContent = label;
        button.disabled = Boolean(disabled);
        if (title) {
            button.title = title;
        }
        button.addEventListener("click", handler);
        actions.appendChild(button);
    }

    function roleLabel(role) {
        return role.charAt(0).toUpperCase() + role.slice(1);
    }

    function showDetails(member) {
        const details = document.getElementById("staffDetails");
        details.replaceChildren();
        const fields = [
            ["Staff ID", String(member.staff_id)],
            ["Staff Name", member.staff_name],
            ["Username", member.username],
            ["Email", member.email],
            ["Role", roleLabel(member.role)],
            ["Account Status", Number(member.is_active) === 1 ? "Active" : "Inactive"],
            ["Created Date", member.created_at || "—"]
        ];

        fields.forEach(function (field) {
            const term = document.createElement("dt");
            const value = document.createElement("dd");
            term.textContent = field[0];
            value.textContent = field[1];
            details.append(term, value);
        });
        detailDialog.showModal();
    }

    function openEdit(member) {
        showDialogMessage("", "staffFormMessage");
        document.getElementById("staffDialogTitle").textContent = "Edit Staff";
        document.getElementById("saveStaffButton").textContent = "Save Changes";
        document.getElementById("staffId").value = member.staff_id;
        document.getElementById("staffName").value = member.staff_name;
        document.getElementById("staffUsername").value = member.username;
        document.getElementById("staffEmail").value = member.email;
        roleField.value = member.role;
        roleField.disabled = Number(member.is_main_admin) === 1;
        document.getElementById("newStaffPasswords").hidden = true;
        document.getElementById("staffPassword").required = false;
        document.getElementById("staffConfirmPassword").required = false;
        staffDialog.showModal();
    }

    function openCreate() {
        staffForm.reset();
        showDialogMessage("", "staffFormMessage");
        document.getElementById("staffDialogTitle").textContent = "Add Staff";
        document.getElementById("saveStaffButton").textContent = "Add Staff";
        document.getElementById("staffId").value = "";
        roleField.disabled = false;
        document.getElementById("newStaffPasswords").hidden = false;
        document.getElementById("staffPassword").required = true;
        document.getElementById("staffConfirmPassword").required = true;
        roleField.value = "cashier";
        staffDialog.showModal();
    }

    function openPasswordReset(member) {
        passwordForm.reset();
        showDialogMessage("", "passwordFormMessage");
        document.getElementById("passwordStaffId").value = member.staff_id;
        document.getElementById("passwordDialogTitle").textContent =
            "Reset password · " + member.staff_name;
        passwordDialog.showModal();
    }

    function renderStaff(staff) {
        tableBody.replaceChildren();
        if (staff.length === 0) {
            const row = document.createElement("tr");
            const empty = document.createElement("td");
            empty.colSpan = 8;
            empty.className = "staff-empty";
            empty.textContent = "No staff accounts match these filters.";
            row.appendChild(empty);
            tableBody.appendChild(row);
            return;
        }

        staff.forEach(function (member) {
            const row = document.createElement("tr");
            const isMainAdmin = Number(member.is_main_admin) === 1;
            const isCurrentUser = Number(member.staff_id) === currentAdminId;

            addCell(row, String(member.staff_id));
            addCell(row, member.staff_name + (isMainAdmin ? " · Main admin" : ""), "staff-name-cell");
            addCell(row, member.username);
            addCell(row, member.email);

            const roleCell = addCell(row, "");
            const roleBadge = document.createElement("span");
            roleBadge.className = "staff-badge";
            roleBadge.textContent = roleLabel(member.role);
            roleCell.appendChild(roleBadge);

            const statusCell = addCell(row, "");
            const statusBadge = document.createElement("span");
            const active = Number(member.is_active) === 1;
            statusBadge.className = "staff-badge " + (active ? "is-active" : "is-inactive");
            statusBadge.textContent = active ? "Active" : "Inactive";
            statusCell.appendChild(statusBadge);

            addCell(row, member.created_at || "—");
            const actionCell = addCell(row, "");
            actionCell.className = "staff-actions";

            addAction(actionCell, "View", function () {
                showDetails(member);
            });
            addAction(actionCell, "Edit", function () {
                openEdit(member);
            });
            addAction(actionCell, "Reset password", function () {
                openPasswordReset(member);
            });
            addAction(
                actionCell,
                active ? "Deactivate" : "Activate",
                async function () {
                    if (
                        active &&
                        !window.confirm("Deactivate " + member.staff_name + "? They will no longer be able to sign in.")
                    ) {
                        return;
                    }
                    try {
                        const result = await sendAction({
                            action: "status",
                            staff_id: member.staff_id,
                            is_active: active ? 0 : 1
                        });
                        showMessage(result.message, false);
                        await loadStaff();
                    } catch (error) {
                        showMessage(error.message, true);
                    }
                },
                "",
                isCurrentUser || isMainAdmin,
                isCurrentUser
                    ? "You cannot change your own account status."
                    : isMainAdmin
                        ? "The main administrator account is protected."
                        : ""
            );
            addAction(
                actionCell,
                "Delete",
                async function () {
                    if (!window.confirm("Permanently delete " + member.staff_name + "? This cannot be undone.")) {
                        return;
                    }
                    try {
                        const result = await sendAction({
                            action: "delete",
                            staff_id: member.staff_id
                        });
                        showMessage(result.message, false);
                        await loadStaff();
                    } catch (error) {
                        showMessage(error.message, true);
                    }
                },
                "is-danger",
                isCurrentUser || isMainAdmin || active,
                isCurrentUser
                    ? "You cannot delete your own account."
                    : isMainAdmin
                        ? "The main administrator account is protected."
                        : active
                            ? "Deactivate this account before permanent deletion."
                        : ""
            );

            tableBody.appendChild(row);
        });
    }

    async function loadStaff() {
        const parameters = new URLSearchParams();
        const search = document.getElementById("staffSearch").value.trim();
        const role = document.getElementById("roleFilter").value;
        const status = document.getElementById("statusFilter").value;
        if (search) {
            parameters.set("search", search);
        }
        if (role) {
            parameters.set("role", role);
        }
        if (status) {
            parameters.set("status", status);
        }

        try {
            const response = await fetch("manage-staff-api.php?" + parameters.toString(), {
                cache: "no-store",
                headers: { "Accept": "application/json" }
            });
            const data = await readResponse(response);
            document.getElementById("totalStaff").textContent = String(data.stats.total);
            document.getElementById("activeStaff").textContent = String(data.stats.active);
            document.getElementById("inactiveStaff").textContent = String(data.stats.inactive);
            document.getElementById("adminStaff").textContent = String(data.stats.admins);
            document.getElementById("staffCount").textContent =
                data.staff.length + (data.staff.length === 1 ? " account" : " accounts");
            renderStaff(data.staff);
        } catch (error) {
            tableBody.replaceChildren();
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 8;
            cell.className = "staff-empty";
            cell.textContent = error.message;
            row.appendChild(cell);
            tableBody.appendChild(row);
            document.getElementById("staffCount").textContent = "Staff list unavailable";
            showMessage(error.message, true);
        }
    }

    document.getElementById("addStaffButton").addEventListener("click", openCreate);

    staffForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const staffId = document.getElementById("staffId").value;
        const payload = {
            action: staffId ? "update" : "create",
            staff_id: staffId ? Number(staffId) : undefined,
            staff_name: document.getElementById("staffName").value.trim(),
            username: document.getElementById("staffUsername").value.trim(),
            email: document.getElementById("staffEmail").value.trim(),
            role: roleField.value
        };

        if (!staffId) {
            payload.password = document.getElementById("staffPassword").value;
            payload.confirm_password = document.getElementById("staffConfirmPassword").value;
        }

        try {
            const result = await sendAction(payload);
            staffDialog.close();
            showMessage(result.message, false);
            await loadStaff();
        } catch (error) {
            showDialogMessage(error.message, "staffFormMessage");
        }
    });

    passwordForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        try {
            const result = await sendAction({
                action: "reset_password",
                staff_id: Number(document.getElementById("passwordStaffId").value),
                password: document.getElementById("resetPassword").value,
                confirm_password: document.getElementById("confirmResetPassword").value
            });
            passwordDialog.close();
            showMessage(result.message, false);
        } catch (error) {
            showDialogMessage(error.message, "passwordFormMessage");
        }
    });

    document.querySelectorAll("[data-close-dialog]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.getElementById(button.dataset.closeDialog).close();
        });
    });

    document.getElementById("staffSearch").addEventListener("input", function () {
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(loadStaff, 250);
    });
    document.getElementById("roleFilter").addEventListener("change", loadStaff);
    document.getElementById("statusFilter").addEventListener("change", loadStaff);

    loadStaff();
});
