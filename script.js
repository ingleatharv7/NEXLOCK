/* =========================================================
   NEXLOCK
   Smart Campus Locker System
   Dashboard JavaScript
========================================================= */


/* =========================================================
   DATA
========================================================= */

let lockers = [

    {
        id: "A-01",
        location: "Library Block",
        status: "available",
        device: "None detected",
        user: "",
        charging: false
    },

    {
        id: "A-02",
        location: "Library Block",
        status: "occupied",
        device: "Laptop",
        user: "Rahul Patil",
        charging: false
    },

    {
        id: "A-03",
        location: "Main Building",
        status: "charging",
        device: "Smartphone",
        user: "Priya Shah",
        charging: true
    },

    {
        id: "A-04",
        location: "Main Building",
        status: "alert",
        device: "Tablet",
        user: "Aarav Joshi",
        charging: false
    },

    {
        id: "A-05",
        location: "Computer Department",
        status: "available",
        device: "None detected",
        user: "",
        charging: false
    },

    {
        id: "A-06",
        location: "Computer Department",
        status: "available",
        device: "None detected",
        user: "",
        charging: false
    }

];


let notifications = [

    {
        id: 1,
        type: "danger",
        title: "Forgotten device detected",
        text: "Locker A-04 still contains a device after the configured retrieval period.",
        time: "2 min ago",
        read: false
    },

    {
        id: 2,
        type: "warning",
        title: "Charging session active",
        text: "Locker A-03 is currently charging a smartphone.",
        time: "8 min ago",
        read: false
    },

    {
        id: 3,
        type: "info",
        title: "Authentication successful",
        text: "RFID authentication completed successfully.",
        time: "14 min ago",
        read: true
    }

];


let historyData = [

    {
        time: "19:26",
        user: "Aarav Joshi",
        locker: "A-04",
        event: "Storage",
        method: "RFID",
        status: "Active"
    },

    {
        time: "19:18",
        user: "Priya Shah",
        locker: "A-03",
        event: "Charging",
        method: "RFID",
        status: "Active"
    },

    {
        time: "19:03",
        user: "Rahul Patil",
        locker: "A-02",
        event: "Storage",
        method: "RFID",
        status: "Active"
    },

    {
        time: "18:54",
        user: "Neha Kulkarni",
        locker: "A-01",
        event: "Retrieval",
        method: "OTP",
        status: "Completed"
    },

    {
        time: "18:41",
        user: "Vivek More",
        locker: "A-05",
        event: "Authentication",
        method: "RFID",
        status: "Success"
    },

    {
        time: "18:27",
        user: "Sneha Patil",
        locker: "A-06",
        event: "Retrieval",
        method: "RFID",
        status: "Completed"
    }

];


let currentLocker = null;
let telemetryEnabled = true;
let alertEnabled = true;


/* =========================================================
   PAGE CONFIGURATION
========================================================= */

const pageConfig = {

    dashboard: {
        title: "Dashboard",
        subtitle: "Monitor and manage the NEXLOCK campus system."
    },

    lockers: {
        title: "Locker Management",
        subtitle: "Monitor and control campus locker compartments."
    },

    authentication: {
        title: "Authentication",
        subtitle: "Manage RFID and OTP authentication."
    },

    devices: {
        title: "Connected Devices",
        subtitle: "Monitor devices detected by NEXLOCK."
    },

    sessions: {
        title: "Current Sessions",
        subtitle: "View active storage and charging sessions."
    },

    notifications: {
        title: "Notifications",
        subtitle: "Review system alerts and events."
    },

    history: {
        title: "Usage History",
        subtitle: "Review recorded NEXLOCK activity."
    },

    system: {
        title: "System Status",
        subtitle: "Monitor NEXLOCK controller services."
    },

    settings: {
        title: "Settings",
        subtitle: "Configure the NEXLOCK prototype."
    },

    help: {
        title: "Help & Support",
        subtitle: "NEXLOCK documentation and support."
    }

};


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    loadTheme();

    setupNavigation();

    setupTopbar();

    setupLockerFilters();

    setupAuthentication();

    setupSettings();

    setupModal();

    setupHistory();

    renderEverything();

    updateDate();

    startTelemetry();

});


/* =========================================================
   NAVIGATION
========================================================= */

function setupNavigation() {

    document.querySelectorAll(".nav-item").forEach(button => {

        button.addEventListener("click", () => {

            const view = button.dataset.view;

            showView(view);

        });

    });


    document.querySelectorAll("[data-view-target]").forEach(button => {

        button.addEventListener("click", () => {

            showView(button.dataset.viewTarget);

        });

    });

}


function showView(viewName) {

    document.querySelectorAll(".view").forEach(view => {

        view.classList.remove("active-view");

    });


    const target = document.getElementById(`view-${viewName}`);

    if (target) {
        target.classList.add("active-view");
    }


    document.querySelectorAll(".nav-item").forEach(item => {

        item.classList.toggle(
            "active",
            item.dataset.view === viewName
        );

    });


    if (pageConfig[viewName]) {

        document.getElementById("pageTitle").textContent =
            pageConfig[viewName].title;

        document.getElementById("pageSubtitle").textContent =
            pageConfig[viewName].subtitle;

    }


    closeMobileMenu();

}


/* =========================================================
   TOPBAR
========================================================= */

function setupTopbar() {

    document
        .getElementById("themeToggle")
        .addEventListener("click", toggleTheme);


    document
        .getElementById("refreshButton")
        .addEventListener("click", () => {

            refreshDashboard();

            showToast(
                "Dashboard refreshed",
                "NEXLOCK data has been updated."
            );

        });


    document
        .getElementById("notificationButton")
        .addEventListener("click", () => {

            showView("notifications");

        });


    document
        .getElementById("profileTopButton")
        .addEventListener("click", () => {

            showToast(
                "Administrator",
                "Signed in as Campus Administrator."
            );

        });


    document
        .getElementById("profileButton")
        .addEventListener("click", () => {

            showToast(
                "Administrator",
                "Profile controls are available in prototype mode."
            );

        });


    document
        .getElementById("mobileMenu")
        .addEventListener("click", () => {

            document
                .getElementById("sidebar")
                .classList.toggle("mobile-open");

        });


    document
        .getElementById("globalSearch")
        .addEventListener("input", handleGlobalSearch);

}


/* =========================================================
   GLOBAL SEARCH
========================================================= */

function handleGlobalSearch(event) {

    const query =
        event.target.value.trim().toLowerCase();


    if (!query) {
        return;
    }


    const lockerMatch = lockers.find(locker =>

        locker.id.toLowerCase().includes(query) ||

        locker.location.toLowerCase().includes(query) ||

        locker.device.toLowerCase().includes(query) ||

        locker.user.toLowerCase().includes(query)

    );


    if (lockerMatch) {

        showView("lockers");

        renderFullLockers(query);

    }

}


/* =========================================================
   MOBILE
========================================================= */

function closeMobileMenu() {

    document
        .getElementById("sidebar")
        .classList.remove("mobile-open");

}


/* =========================================================
   DASHBOARD
========================================================= */

function renderEverything() {

    updateStatistics();

    renderDashboardLockers();

    renderFullLockers();

    renderAlerts();

    renderDevices();

    renderSessions();

    renderNotifications();

    renderHistory();

}


function updateStatistics() {

    const total = lockers.length;

    const available =
        lockers.filter(x => x.status === "available").length;

    const occupied =
        lockers.filter(x => x.status === "occupied").length;

    const charging =
        lockers.filter(x => x.status === "charging").length;


    document.getElementById("totalLockers").textContent =
        String(total).padStart(2, "0");

    document.getElementById("availableLockers").textContent =
        String(available).padStart(2, "0");

    document.getElementById("occupiedLockers").textContent =
        String(occupied).padStart(2, "0");

    document.getElementById("chargingLockers").textContent =
        String(charging).padStart(2, "0");

}


/* =========================================================
   LOCKER RENDERING
========================================================= */

function getStatusLabel(status) {

    const labels = {

        available: "Available",
        occupied: "Occupied",
        charging: "Charging",
        alert: "Alert"

    };

    return labels[status] || status;

}


function getStatusClass(status) {

    return `status-${status}`;

}


function renderDashboardLockers() {

    const container =
        document.getElementById("dashboardLockerGrid");


    container.innerHTML = lockers.map(locker => `

        <div
            class="locker-card ${locker.status}"
            data-locker-id="${locker.id}"
        >

            <div class="locker-top">

                <div>

                    <div class="locker-id">
                        ${locker.id}
                    </div>

                    <div class="locker-location">
                        ${locker.location}
                    </div>

                </div>

                <span class="locker-status ${getStatusClass(locker.status)}">
                    ${getStatusLabel(locker.status)}
                </span>

            </div>

            <div class="locker-device">
                ${locker.device}
            </div>

        </div>

    `).join("");


    container
        .querySelectorAll(".locker-card")
        .forEach(card => {

            card.addEventListener("click", () => {

                openLockerModal(card.dataset.lockerId);

            });

        });

}


function renderFullLockers(filter = "all") {

    const container =
        document.getElementById("fullLockerGrid");


    let data = lockers;


    if (
        filter &&
        filter !== "all" &&
        !filter.includes(" ")
    ) {

        data = lockers.filter(
            locker => locker.status === filter
        );

    }


    const search =
        document.getElementById("globalSearch")?.value
            ?.trim()
            .toLowerCase();


    if (search) {

        data = data.filter(locker =>

            locker.id.toLowerCase().includes(search) ||
            locker.location.toLowerCase().includes(search) ||
            locker.device.toLowerCase().includes(search) ||
            locker.user.toLowerCase().includes(search)

        );

    }


    if (data.length === 0) {

        container.innerHTML = `
            <div class="panel" style="grid-column:1/-1;padding:30px;text-align:center;">
                <strong>No lockers found</strong>
            </div>
        `;

        return;

    }


    container.innerHTML = data.map(locker => `

        <div
            class="locker-card ${locker.status}"
            data-locker-id="${locker.id}"
        >

            <div class="locker-top">

                <div>

                    <div class="locker-id">
                        Locker ${locker.id}
                    </div>

                    <div class="locker-location">
                        ${locker.location}
                    </div>

                </div>

                <span class="locker-status ${getStatusClass(locker.status)}">
                    ${getStatusLabel(locker.status)}
                </span>

            </div>

            <div class="locker-device">
                Device: ${locker.device}
            </div>

            <div class="locker-device">
                User: ${locker.user || "None"}
            </div>

            <div class="locker-device">
                Charging:
                ${locker.charging ? "Enabled" : "Disabled"}
            </div>

        </div>

    `).join("");


    container
        .querySelectorAll(".locker-card")
        .forEach(card => {

            card.addEventListener("click", () => {

                openLockerModal(card.dataset.lockerId);

            });

        });

}


/* =========================================================
   LOCKER FILTER
========================================================= */

function setupLockerFilters() {

    document.querySelectorAll(".filter-button")
        .forEach(button => {

            button.addEventListener("click", () => {

                document
                    .querySelectorAll(".filter-button")
                    .forEach(btn =>
                        btn.classList.remove("active")
                    );

                button.classList.add("active");

                renderFullLockers(button.dataset.filter);

            });

        });


    document
        .getElementById("refreshLockers")
        .addEventListener("click", () => {

            renderFullLockers();

            showToast(
                "Lockers refreshed",
                "Locker states have been updated."
            );

        });

}


/* =========================================================
   LOCKER MODAL
========================================================= */

function setupModal() {

    document
        .querySelectorAll("[data-close-modal]")
        .forEach(button => {

            button.addEventListener("click", closeLockerModal);

        });


    document
        .getElementById("lockerModal")
        .addEventListener("click", event => {

            if (
                event.target.id === "lockerModal"
            ) {
                closeLockerModal();
            }

        });


    document
        .getElementById("modalOpenLocker")
        .addEventListener("click", unlockLocker);


    document
        .getElementById("modalChargeLocker")
        .addEventListener("click", toggleLockerCharging);


    document
        .getElementById("modalReleaseLocker")
        .addEventListener("click", releaseLocker);

}


function openLockerModal(lockerId) {

    const locker =
        lockers.find(x => x.id === lockerId);


    if (!locker) return;


    currentLocker = locker;


    document.getElementById("modalLockerTitle").textContent =
        `Locker ${locker.id}`;

    document.getElementById("modalLockerId").textContent =
        locker.id;

    document.getElementById("modalLockerLocation").textContent =
        locker.location;

    document.getElementById("modalLockerDevice").textContent =
        locker.device;

    document.getElementById("modalLockerCharging").textContent =
        locker.charging ? "Enabled" : "Disabled";


    const status =
        document.getElementById("modalLockerStatus");

    status.textContent =
        getStatusLabel(locker.status);

    status.className =
        `status-pill ${locker.status === "available" ? "success" : ""}`;


    document.getElementById("lockerModal")
        .classList.add("active");

}


function closeLockerModal() {

    document
        .getElementById("lockerModal")
        .classList.remove("active");

    currentLocker = null;

}


function unlockLocker() {

    if (!currentLocker) return;


    if (currentLocker.status === "available") {

        showToast(
            `Locker ${currentLocker.id}`,
            "Locker is already available."
        );

        return;

    }


    showToast(
        `Locker ${currentLocker.id}`,
        "Electronic lock release simulated."
    );

}


function toggleLockerCharging() {

    if (!currentLocker) return;


    currentLocker.charging =
        !currentLocker.charging;


    if (currentLocker.charging) {

        currentLocker.status = "charging";

    } else if (
        currentLocker.device !== "None detected"
    ) {

        currentLocker.status = "occupied";

    } else {

        currentLocker.status = "available";

    }


    addHistory(
        currentLocker.user || "Administrator",
        currentLocker.id,
        "Charging",
        "Admin",
        "Updated"
    );


    renderEverything();

    openLockerModal(currentLocker.id);


    showToast(
        `Locker ${currentLocker.id}`,
        currentLocker.charging
            ? "Charging enabled."
            : "Charging disabled."
    );

}


function releaseLocker() {

    if (!currentLocker) return;


    const id = currentLocker.id;


    currentLocker.status = "available";

    currentLocker.device = "None detected";

    currentLocker.user = "";

    currentLocker.charging = false;


    addHistory(
        "Administrator",
        id,
        "Retrieval",
        "Admin",
        "Completed"
    );


    closeLockerModal();

    renderEverything();


    showToast(
        `Locker ${id} released`,
        "Locker is now available."
    );

}


/* =========================================================
   ALERTS
========================================================= */

function renderAlerts() {

    const container =
        document.getElementById("dashboardAlerts");


    const active =
        notifications
            .filter(x => !x.read)
            .slice(0, 3);


    if (active.length === 0) {

        container.innerHTML = `
            <div class="alert-item">
                <div class="alert-icon">
                    ✓
                </div>
                <div class="alert-content">
                    <div class="alert-title">
                        No pending alerts
                    </div>
                    <div class="alert-text">
                        All monitored events are normal.
                    </div>
                </div>
            </div>
        `;

        return;

    }


    container.innerHTML =
        active.map(notification => `

            <div class="alert-item">

                <div class="alert-icon ${
                    notification.type === "danger"
                        ? "danger"
                        : ""
                }">
                    ${
                        notification.type === "danger"
                            ? "!"
                            : "!"
                    }
                </div>

                <div class="alert-content">

                    <div class="alert-title">
                        ${notification.title}
                    </div>

                    <div class="alert-text">
                        ${notification.text}
                    </div>

                    <div class="alert-time">
                        ${notification.time}
                    </div>

                </div>

            </div>

        `).join("");

}


/* =========================================================
   NOTIFICATIONS
========================================================= */

function renderNotifications() {

    const container =
        document.getElementById("notificationList");


    if (notifications.length === 0) {

        container.innerHTML = `
            <div style="padding:30px;text-align:center;">
                <strong>No notifications</strong>
            </div>
        `;

        updateNotificationCount();

        return;

    }


    container.innerHTML = notifications.map(item => `

        <div
            class="alert-item"
            style="${item.read ? "opacity:.6" : ""}"
        >

            <div class="alert-icon ${
                item.type === "danger"
                    ? "danger"
                    : ""
            }">
                ${item.type === "danger" ? "!" : "i"}
            </div>

            <div class="alert-content">

                <div class="alert-title">
                    ${item.title}
                </div>

                <div class="alert-text">
                    ${item.text}
                </div>

                <div class="alert-time">
                    ${item.time}
                </div>

                ${
                    !item.read
                        ? `
                            <button
                                class="text-button"
                                style="margin-top:5px"
                                onclick="markNotificationRead(${item.id})"
                            >
                                Mark as read
                            </button>
                        `
                        : `
                            <span
                                class="status-pill success"
                                style="margin-top:5px"
                            >
                                Read
                            </span>
                        `
                }

            </div>

        </div>

    `).join("");


    updateNotificationCount();

}


function markNotificationRead(id) {

    const notification =
        notifications.find(x => x.id === id);


    if (notification) {

        notification.read = true;

        renderNotifications();

        renderAlerts();

    }

}


function updateNotificationCount() {

    const unread =
        notifications.filter(x => !x.read).length;


    document.getElementById("sidebarAlertCount")
        .textContent = unread;


    document.querySelector(".notification-dot")
        .style.display = unread > 0
            ? "block"
            : "none";

}


document
    .getElementById("clearNotifications")
    .addEventListener("click", () => {

        notifications =
            notifications.filter(x => !x.read);

        renderNotifications();

        renderAlerts();

        showToast(
            "Notifications cleared",
            "Read notifications have been removed."
        );

    });


/* =========================================================
   DEVICES
========================================================= */

function renderDevices() {

    const container =
        document.getElementById("deviceGrid");


    const activeLockers =
        lockers.filter(
            locker =>
                locker.device !== "None detected"
        );


    const devices = activeLockers.map(locker => ({

        locker: locker.id,

        device: locker.device,

        user: locker.user,

        charging: locker.charging,

        status: locker.status

    }));


    if (devices.length === 0) {

        container.innerHTML = `
            <div class="panel"
                 style="grid-column:1/-1;padding:30px;text-align:center;">
                No devices detected.
            </div>
        `;

        return;

    }


    container.innerHTML = devices.map(device => `

        <div class="device-card">

            <div class="device-top">

                <div class="device-icon">
                    ▤
                </div>

                <span class="status-pill success">
                    DETECTED
                </span>

            </div>

            <div class="device-name">
                ${device.device}
            </div>

            <div class="device-id">
                Locker ${device.locker}
            </div>

            <div class="device-details">

                <div class="device-detail">
                    <span>User</span>
                    <strong>${device.user}</strong>
                </div>

                <div class="device-detail">
                    <span>Charging</span>
                    <strong>
                        ${device.charging ? "Active" : "Off"}
                    </strong>
                </div>

            </div>

        </div>

    `).join("");

}


/* =========================================================
   SESSIONS
========================================================= */

function renderSessions() {

    const table =
        document.getElementById("sessionTable");


    const sessions =
        lockers.filter(
            locker =>
                locker.status !== "available"
        );


    table.innerHTML = sessions.map(locker => `

        <tr>

            <td>
                ${locker.user || "Unknown"}
            </td>

            <td>
                ${locker.id}
            </td>

            <td>
                ${locker.device}
            </td>

            <td>
                Today
            </td>

            <td>
                ${
                    locker.charging
                        ? `<span class="status-pill success">ON</span>`
                        : `<span class="status-pill">OFF</span>`
                }
            </td>

            <td>

                <span class="status-pill ${
                    locker.status === "alert"
                        ? ""
                        : "success"
                }">

                    ${getStatusLabel(locker.status)}

                </span>

            </td>

            <td>

                <button
                    class="secondary-button"
                    onclick="openLockerModal('${locker.id}')"
                >
                    View
                </button>

            </td>

        </tr>

    `).join("");

}


/* =========================================================
   HISTORY
========================================================= */

function renderHistory() {

    const table =
        document.getElementById("historyTable");


    const search =
        document
            .getElementById("historySearch")
            ?.value
            .trim()
            .toLowerCase() || "";


    const filter =
        document
            .getElementById("historyFilter")
            ?.value || "all";


    let data = [...historyData];


    if (filter !== "all") {

        data =
            data.filter(
                item =>
                    item.event.toLowerCase() === filter
            );

    }


    if (search) {

        data =
            data.filter(item =>
                Object.values(item)
                    .join(" ")
                    .toLowerCase()
                    .includes(search)
            );

    }


    table.innerHTML = data.map(item => `

        <tr>

            <td>${item.time}</td>

            <td>${item.user}</td>

            <td>${item.locker}</td>

            <td>${item.event}</td>

            <td>${item.method}</td>

            <td>

                <span class="status-pill success">
                    ${item.status}
                </span>

            </td>

        </tr>

    `).join("");

}


function setupHistory() {

    document
        .getElementById("historySearch")
        .addEventListener(
            "input",
            renderHistory
        );


    document
        .getElementById("historyFilter")
        .addEventListener(
            "change",
            renderHistory
        );


    document
        .getElementById("exportHistory")
        .addEventListener(
            "click",
            exportHistory
        );

}


function addHistory(
    user,
    locker,
    event,
    method,
    status
) {

    const now =
        new Date();


    const time =
        now.toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    historyData.unshift({

        time,

        user,

        locker,

        event,

        method,

        status

    });


    renderHistory();

}


function exportHistory() {

    const headers = [
        "Time",
        "User",
        "Locker",
        "Event",
        "Method",
        "Status"
    ];


    const rows =
        historyData.map(item => [

            item.time,
            item.user,
            item.locker,
            item.event,
            item.method,
            item.status

        ]);


    const csv = [

        headers,

        ...rows

    ].map(row =>

        row
            .map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            )
            .join(",")

    ).join("\n");


    const blob =
        new Blob(
            [csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download =
        "NEXLOCK_Usage_History.csv";


    link.click();


    URL.revokeObjectURL(url);


    showToast(
        "Export complete",
        "Usage history CSV downloaded."
    );

}


/* =========================================================
   AUTHENTICATION
========================================================= */

function setupAuthentication() {

    document
        .querySelectorAll(".auth-tab")
        .forEach(tab => {

            tab.addEventListener("click", () => {

                const method =
                    tab.dataset.auth;


                document
                    .querySelectorAll(".auth-tab")
                    .forEach(item =>
                        item.classList.remove("active")
                    );


                tab.classList.add("active");


                document
                    .querySelectorAll(".auth-content")
                    .forEach(content =>
                        content.classList.remove(
                            "active-auth"
                        )
                    );


                document
                    .getElementById(
                        method === "rfid"
                            ? "rfidAuth"
                            : "otpAuth"
                    )
                    .classList.add(
                        "active-auth"
                    );

            });

        });


    document
        .getElementById("rfidScan")
        .addEventListener("click", authenticateRFID);


    document
        .getElementById("verifyOtp")
        .addEventListener("click", authenticateOTP);

}


function authenticateRFID() {

    const value =
        document
            .getElementById("rfidInput")
            .value
            .trim();


    const result =
        document.getElementById("authResult");


    if (!value) {

        result.textContent =
            "Please enter an RFID card ID.";

        return;

    }


    const success =
        value.toUpperCase() === "RFID-2048-A7";


    if (success) {

        result.textContent =
            "✓ Authentication successful. RFID card authorized.";

        result.style.color =
            "var(--green)";


        addHistory(
            "RFID User",
            "A-01",
            "Authentication",
            "RFID",
            "Success"
        );


        showToast(
            "Authentication successful",
            "RFID card accepted."
        );

    } else {

        result.textContent =
            "✕ Authentication failed. RFID card not recognized.";

        result.style.color =
            "var(--red)";

    }

}


function authenticateOTP() {

    const value =
        document
            .getElementById("otpInput")
            .value
            .trim();


    const result =
        document.getElementById("authResult");


    if (value === "123456") {

        result.textContent =
            "✓ OTP verified successfully.";

        result.style.color =
            "var(--green)";


        addHistory(
            "OTP User",
            "A-01",
            "Authentication",
            "OTP",
            "Success"
        );


        showToast(
            "OTP verified",
            "Backup authentication successful."
        );

    } else {

        result.textContent =
            "✕ Invalid OTP. Use 123456 for this prototype.";

        result.style.color =
            "var(--red)";

    }

}


/* =========================================================
   TELEMETRY
========================================================= */

function startTelemetry() {

    setInterval(() => {

        if (!telemetryEnabled) {
            return;
        }


        const temperature =
            (27.5 + Math.random() * 2.5)
                .toFixed(1);


        const power =
            (29 + Math.random() * 5)
                .toFixed(1);


        const current =
            (1.8 + Math.random() * .6)
                .toFixed(1);


        const network =
            (97.5 + Math.random() * 1.9)
                .toFixed(1);


        document.getElementById("temperature")
            .textContent =
            `${temperature}°C`;


        document.getElementById("power")
            .textContent =
            `${power} W`;


        document.getElementById("current")
            .textContent =
            `${current} A`;


        document.getElementById("network")
            .textContent =
            `${network}%`;


    }, 3500);

}


/* =========================================================
   REFRESH
========================================================= */

function refreshDashboard() {

    updateStatistics();

    renderDashboardLockers();

    renderFullLockers();

    renderAlerts();

    renderDevices();

    renderSessions();

    renderNotifications();

    renderHistory();

    updateDate();

}


/* =========================================================
   DATE
========================================================= */

function updateDate() {

    const now =
        new Date();


    const formatted =
        now.toLocaleDateString(
            "en-IN",
            {
                weekday: "short",
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );


    document.getElementById("currentDate")
        .textContent = formatted;

}


/* =========================================================
   DARK MODE
========================================================= */

function loadTheme() {

    const saved =
        localStorage.getItem(
            "nexlock-theme"
        );


    if (saved === "dark") {

        document.body
            .classList.add("dark-mode");

    }


    updateThemeButton();

}


function toggleTheme() {

    document.body
        .classList.toggle("dark-mode");


    const dark =
        document.body
            .classList
            .contains("dark-mode");


    localStorage.setItem(
        "nexlock-theme",
        dark ? "dark" : "light"
    );


    updateThemeButton();


    const setting =
        document.getElementById(
            "darkModeSetting"
        );


    if (setting) {
        setting.checked = dark;
    }

}


function updateThemeButton() {

    const button =
        document.getElementById(
            "themeToggle"
        );


    if (!button) return;


    const dark =
        document.body
            .classList
            .contains("dark-mode");


    button.textContent =
        dark ? "☀" : "☾";


    button.title =
        dark
            ? "Switch to light mode"
            : "Switch to dark mode";

}


/* =========================================================
   SETTINGS
========================================================= */

function setupSettings() {

    const darkSetting =
        document.getElementById(
            "darkModeSetting"
        );


    darkSetting.checked =
        document.body
            .classList
            .contains("dark-mode");


    darkSetting.addEventListener(
        "change",
        () => {

            if (
                darkSetting.checked !==
                document.body
                    .classList
                    .contains("dark-mode")
            ) {

                toggleTheme();

            }

        }
    );


    document
        .getElementById("telemetrySetting")
        .addEventListener(
            "change",
            event => {

                telemetryEnabled =
                    event.target.checked;

            }
        );


    document
        .getElementById("alertSetting")
        .addEventListener(
            "change",
            event => {

                alertEnabled =
                    event.target.checked;


                showToast(
                    "Alert setting updated",
                    alertEnabled
                        ? "Forgotten-device alerts enabled."
                        : "Forgotten-device alerts disabled."
                );

            }
        );

}


/* =========================================================
   TOAST
========================================================= */

function showToast(title, message) {

    const container =
        document.getElementById(
            "toastContainer"
        );


    const toast =
        document.createElement("div");


    toast.className =
        "toast";


    toast.innerHTML = `

        <strong>${title}</strong>

        <span>${message}</span>

    `;


    container.appendChild(toast);


    setTimeout(() => {

        toast.remove();

    }, 3000);

}