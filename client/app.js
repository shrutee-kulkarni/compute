const loginForm =
    document.getElementById("loginForm");

const loginMessage =
    document.getElementById("loginMessage");


loginForm.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        const email =
            document.getElementById(
                "email"
            ).value;

        const password =
            document.getElementById(
                "password"
            ).value;


        loginMessage.textContent =
            "Signing you in...";


        try {

            const response =
                await fetch(
                    "/api/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                email,
                                password
                            })
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.error ||
                    "Login failed"
                );

            }


            // Save login information
            localStorage.setItem(
                "token",
                data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(
                    data.user
                )
            );


            loginMessage.style.color = "#d9ff3f";

            loginMessage.textContent =
                `Welcome, ${data.user.name}!`;

            setTimeout(() => {
                showDashboard(data.user);
            }, 500);


        } catch (error) {

            loginMessage.style.color =
                "#ff6b6b";

            loginMessage.textContent =
                error.message;

        }

    }
);

function showDashboard(user) {

    document.body.innerHTML = `

        <div class="app">

            <aside class="sidebar">

                <div class="sidebar-logo">
                    <div class="logo-box">D</div>

                    <div>
                        <strong>DJS Compute</strong>
                        <small>Committee Hub</small>
                    </div>
                </div>


                <nav>

                    <button
                        class="nav-item active"
                        onclick="showSection('overview')"
                    >
                        ◉ Overview
                    </button>

                    <button
                        class="nav-item"
                        onclick="showSection('leaderboard')"
                    >
                        ↗ Leaderboard
                    </button>

                    <button
                        class="nav-item"
                        onclick="showSection('tasks')"
                    >
                        ✓ Tasks
                    </button>

                    <button
                        class="nav-item"
                        onclick="showSection('events')"
                    >
                        ◫ Events
                    </button>

                    <button
                        class="nav-item"
                        onclick="showSection('submissions')"
                    >
                        ↑ Submissions
                    </button>

                    ${user.role === "admin"
            ? `
                        <button
                            class="nav-item"
                            onclick="showSection('users')"
                        >
                            ◎ Users
                        </button>
                        `
            : ""
        }

                </nav>


                <div class="sidebar-bottom">

                    <div class="user-box">

                        <div class="avatar">
                            ${user.name.charAt(0)}
                        </div>

                        <div>
                            <strong>
                                ${user.name}
                            </strong>

                            <small>
                                ${user.role}
                                ${user.domain
            ? " • " + user.domain
            : ""
        }
                            </small>
                        </div>

                    </div>


                    <button
                        class="logout"
                        onclick="logout()"
                    >
                        Logout
                    </button>

                </div>

            </aside>


            <main class="main-content">

                <header class="topbar">

                    <div>

                        <p class="top-label">
                            DJS COMPUTE / DASHBOARD
                        </p>

                        <h1 id="pageTitle">
                            Overview
                        </h1>

                    </div>

                    <div class="role-badge">
                        ${user.role.toUpperCase()}
                    </div>

                </header>


                <div
                    id="dashboardContent"
                    class="dashboard-content"
                >

                    ${getOverview(user)}

                </div>

            </main>

        </div>
    `;
}

function getOverview(user) {

    const roleName =
        user.role.charAt(0).toUpperCase() +
        user.role.slice(1);

    return `

        <section class="hero-card">

            <div>

                <p class="eyebrow">
                    ${roleName.toUpperCase()} PORTAL
                </p>

                <h2>
                    Welcome back,
                    <span>${user.name.split(" ")[0]}.</span>
                </h2>

                <p>
                    ${user.role === "admin"
            ? "Manage the entire DJS Compute ecosystem from one place."
            : user.role === "mentor"
                ? `Manage tasks, submissions and mentees in ${user.domain}.`
                : "Track your tasks, submissions and leaderboard performance."
        }
                </p>

            </div>

            <div class="hero-symbol">
                ${user.role === "admin" ? "⌘" : "✦"}
            </div>

        </section>


        <section class="stats-grid">

            <div class="stat-card">

                <span>LEADERBOARD</span>

                <strong id="myRank">
                    —
                </strong>

                <small>
                    Current rank
                </small>

            </div>


            <div class="stat-card">

                <span>SCORE</span>

                <strong id="myScore">
                    —
                </strong>

                <small>
                    Total points
                </small>

            </div>


            <div class="stat-card">

                <span>TASKS</span>

                <strong id="taskCount">
                    —
                </strong>

                <small>
                    Available tasks
                </small>

            </div>


            <div class="stat-card">

                <span>EVENTS</span>

                <strong>
                    01
                </strong>

                <small>
                    Upcoming
                </small>

            </div>

        </section>


        <section class="section-card">

            <div class="section-heading">

                <div>
                    <p class="eyebrow">
                        QUICK ACCESS
                    </p>

                    <h3>
                        Your workspace
                    </h3>
                </div>

            </div>


            <div class="quick-grid">

                <button
                    onclick="showSection('leaderboard')"
                >
                    <span>↗</span>
                    <strong>Leaderboard</strong>
                    <small>
                        Rankings & history
                    </small>
                </button>


                <button
                    onclick="showSection('tasks')"
                >
                    <span>✓</span>
                    <strong>Tasks</strong>
                    <small>
                        Track your work
                    </small>
                </button>


                <button
                    onclick="showSection('events')"
                >
                    <span>◫</span>
                    <strong>Events</strong>
                    <small>
                        Progress & resources
                    </small>
                </button>


                <button
                    onclick="showSection('submissions')"
                >
                    <span>↑</span>
                    <strong>Submissions</strong>
                    <small>
                        Upload your work
                    </small>
                </button>

            </div>

        </section>

    `;
}

function showSection(section) {

    const content =
        document.getElementById(
            "dashboardContent"
        );

    const title =
        document.getElementById(
            "pageTitle"
        );

    if (section === "overview") {

        title.textContent =
            "Overview";

        const user =
            JSON.parse(
                localStorage.getItem("user")
            );

        content.innerHTML =
            getOverview(user);

    }


    if (section === "leaderboard") {

        title.textContent =
            "Leaderboard";

        content.innerHTML = `

            <section class="section-card">

                <p class="eyebrow">
                    PERFORMANCE
                </p>

                <h2>
                    Leaderboard
                </h2>

                <p class="muted">
                    Rankings update automatically
                    based on reviewed task scores.
                </p>

                <div
                    id="leaderboardTable"
                    class="leaderboard-table"
                >
                    Loading...
                </div>

            </section>

        `;

        loadLeaderboard();

    }


    if (section === "tasks") {

        title.textContent =
            "Tasks";

        content.innerHTML = `

            <section class="section-card">

                <p class="eyebrow">
                    WORKSPACE
                </p>

                <h2>
                    Tasks
                </h2>

                <div
                    id="tasksList"
                    class="tasks-list"
                >
                    Loading...
                </div>

            </section>

        `;

        loadTasks();

    }


    if (section === "events") {

        title.textContent =
            "Events";

        content.innerHTML = `

            <section class="section-card">

                <p class="eyebrow">
                    OPERATIONS
                </p>

                <h2>
                    Upcoming Events
                </h2>

                <div
                    id="eventsList"
                    class="events-list"
                >
                    Loading...
                </div>

            </section>

        `;

        loadEvents();

    }


    if (section === "submissions") {

        title.textContent =
            "Submissions";

        content.innerHTML = `

            <section class="section-card">

                <p class="eyebrow">
                    YOUR WORK
                </p>

                <h2>
                    Submissions
                </h2>

                <div
                    id="submissionsList"
                >
                    Loading...
                </div>

            </section>

        `;

        loadSubmissions();

    }


    if (section === "users") {

        title.textContent =
            "Users";

        content.innerHTML = `

            <section class="section-card">

                <p class="eyebrow">
                    ADMINISTRATION
                </p>

                <h2>
                    Committee Members
                </h2>

                <div
                    id="usersList"
                >
                    Loading...
                </div>

            </section>

        `;

        loadUsers();

    }

}

function logout() {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    window.location.reload();

}

async function loadLeaderboard() {

    const container =
        document.getElementById("leaderboardTable");

    const token =
        localStorage.getItem("token");

    try {

        const response =
            await fetch(
                "/api/leaderboard",
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            );

        const data =
            await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Failed to load leaderboard"
            );
        }


        if (data.leaderboard.length === 0) {

            container.innerHTML = `
                <p class="muted">
                    No leaderboard data yet.
                </p>
            `;

            return;
        }


        container.innerHTML = `

            <div class="leaderboard-header">
                <span>RANK</span>
                <span>MENTEE</span>
                <span>DOMAIN</span>
                <span>SCORE</span>
            </div>

            ${data.leaderboard.map(user => `

                <div class="leaderboard-row">

                    <strong class="rank">
                        ${user.rank}
                    </strong>

                    <strong>
                        ${user.name}
                    </strong>

                    <span class="domain">
                        ${user.domain}
                    </span>

                    <strong class="score">
                        ${user.score}
                    </strong>

                </div>

            `).join("")}

        `;

    } catch (error) {

        container.innerHTML = `
            <p class="error-text">
                ${error.message}
            </p>
        `;

        console.error(error);
    }
}

async function loadTasks() {

    const container =
        document.getElementById("tasksList");

    const token =
        localStorage.getItem("token");

    try {

        const response =
            await fetch("/api/tasks", {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            });

        const data =
            await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        if (!data.tasks.length) {
            container.innerHTML =
                `<p class="muted">No tasks available.</p>`;
            return;
        }

        container.innerHTML =
            data.tasks.map(task => `

                <div class="task-card">

                    <div class="task-top">

                        <div>
                            <span class="task-domain">
                                ${task.domain}
                            </span>

                            <h3>
                                ${task.title}
                            </h3>
                        </div>

                        <strong class="task-points">
                            +${task.points}
                        </strong>

                    </div>

                    <p>
                        ${task.description}
                    </p>

                    <div class="task-bottom">

                        <span>
                            Deadline:
                            ${task.deadline}
                        </span>

                        <span class="task-status">
                            ${task.status}
                        </span>

                    </div>

                </div>

            `).join("");

    } catch (error) {

        container.innerHTML =
            `<p class="error-text">${error.message}</p>`;

    }
}

async function loadEvents() {

    const container =
        document.getElementById("eventsList");

    const token =
        localStorage.getItem("token");

    try {

        const response =
            await fetch("/api/events", {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            });

        const data =
            await response.json();

        container.innerHTML =
            data.events.map(event => `

                <div class="event-card">

                    <div class="event-heading">

                        <div>

                            <span class="task-domain">
                                UPCOMING EVENT
                            </span>

                            <h3>
                                ${event.name}
                            </h3>

                            <p>
                                ${event.date}
                                ·
                                ${event.location}
                            </p>

                        </div>

                        <strong>
                            ${event.progress || 0}%
                        </strong>

                    </div>


                    <div class="progress-bar">

                        <div
                            style="width:${event.progress || 0}%"
                        ></div>

                    </div>


                    <div class="event-grid">

                        <div>
                            <small>
                                PREVIOUS COST
                            </small>

                            <strong>
                                ₹${event.previousCost || 0}
                            </strong>
                        </div>


                        <div>
                            <small>
                                CURRENT BUDGET
                            </small>

                            <strong>
                                ₹${event.budget || 0}
                            </strong>
                        </div>


                        <div>
                            <small>
                                REMAINING WORK
                            </small>

                            <strong>
                                ${event.remainingWork
                    ? event.remainingWork.length
                    : 0
                }
                            </strong>
                        </div>

                    </div>


                    <div class="event-details">

                        <h4>Materials</h4>

                        <div class="chips">

                            ${(event.materials || [])
                    .map(material =>
                        `<span>${material}</span>`
                    )
                    .join("")
                }

                        </div>


                        <h4>Remaining Work</h4>

                        <ul>

                            ${(event.remainingWork || [])
                    .map(work =>
                        `<li>${work}</li>`
                    )
                    .join("")
                }

                        </ul>

                    </div>

                </div>

            `).join("");

    } catch (error) {

        container.innerHTML =
            `<p class="error-text">${error.message}</p>`;

    }
}

async function loadLeaderboardChart() {

    const token =
        localStorage.getItem("token");

    const response =
        await fetch(
            "/api/leaderboard/history",
            {
                headers: {
                    Authorization:
                        `Bearer ${token}`
                }
            }
        );

    const data =
        await response.json();

    const ctx =
        document
            .getElementById("leaderboardChart")
            .getContext("2d");

    new Chart(ctx, {

        type: "line",

        data: {

            labels: data.dates,

            datasets: data.users.map(user => ({

                label: user.name,

                data: user.scores,

                tension: 0.35,

                borderWidth: 2,

                pointRadius: 4

            }))

        },

        options: {

            responsive: true,

            plugins: {

                legend: {
                    labels: {
                        color: "#aaa"
                    }
                }

            },

            scales: {

                y: {
                    beginAtZero: true,

                    ticks: {
                        color: "#777"
                    },

                    grid: {
                        color: "#292925"
                    }
                },

                x: {

                    ticks: {
                        color: "#777"
                    },

                    grid: {
                        color: "#292925"
                    }

                }

            }

        }

    });
}