const API = "/api";

function getToken() {
    return localStorage.getItem("campusToken");
}

function headers() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
    };
}

function message(id, text, success = false) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = text;
        element.style.color = success ? "green" : "red";
    }
}

// REGISTER

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const form = Object.fromEntries(
            new FormData(this).entries()
        );

        try {

            const response = await fetch(
                API + "/students/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) throw new Error(data.message);

            localStorage.setItem("campusToken", data.token);

            window.location.href = "dashboard.html";

        } catch (error) {
            message("formMessage", error.message);
        }

    });
}

// LOGIN

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(e) {

        e.preventDefault();

        const form = Object.fromEntries(
            new FormData(this).entries()
        );

        try {

            const response = await fetch(
                API + "/students/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) throw new Error(data.message);

            localStorage.setItem("campusToken", data.token);

            window.location.href = "dashboard.html";

        } catch (error) {
            message("formMessage", error.message);
        }

    });
}

// DASHBOARD

const assignmentList = document.getElementById("assignmentList");

if (assignmentList) {

    if (!getToken()) {
        window.location.href = "login.html";
    }

    // LOAD PROFILE

    async function loadProfile() {

        const response = await fetch(
            API + "/students/me",
            { headers: headers() }
        );

        const data = await response.json();

        if (!response.ok) {
            localStorage.clear();
            window.location.href = "login.html";
            return;
        }

        document.getElementById("welcomeTitle").textContent =
            "Welcome, " + data.student.name;

        document.getElementById("profileName").value =
            data.student.name;

        document.getElementById("profileCourse").value =
            data.student.course;

        document.getElementById("profileAge").value =
            data.student.age || "";

        document.getElementById("profileEmail").textContent =
            data.student.email;

    }

    // UPDATE PROFILE

    document.getElementById("profileForm")
        .addEventListener("submit", async function(e) {

            e.preventDefault();

            const form = Object.fromEntries(
                new FormData(this).entries()
            );

            if (form.age === "") delete form.age;
            else form.age = Number(form.age);

            const response = await fetch(
                API + "/students/me",
                {
                    method: "PUT",
                    headers: headers(),
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message("profileMessage", data.message);
                return;
            }

            message(
                "profileMessage",
                "Profile Updated Successfully!",
                true
            );

            loadProfile();

        });

    // ADD ASSIGNMENT

    document.getElementById("assignmentForm")
        .addEventListener("submit", async function(e) {

            e.preventDefault();

            const form = Object.fromEntries(
                new FormData(this).entries()
            );

            const response = await fetch(
                API + "/assignments",
                {
                    method: "POST",
                    headers: headers(),
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message("assignmentMessage", data.message);
                return;
            }

            this.reset();

            message(
                "assignmentMessage",
                "Assignment Added Successfully!",
                true
            );

            loadAssignments();

        });

    // DISPLAY ASSIGNMENTS

    async function loadAssignments() {

        const response = await fetch(
            API + "/assignments",
            { headers: headers() }
        );

        const data = await response.json();

        if (!response.ok) {
            assignmentList.textContent = data.message;
            return;
        }

        document.getElementById("assignmentCount").textContent =
            data.length;

        assignmentList.innerHTML = "";

        if (data.length === 0) {
            assignmentList.textContent = "No assignments found.";
            return;
        }

        data.forEach(item => {

            const div = document.createElement("div");
            div.className = "assignment-item";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = item.title;

            const subject = document.createElement("p");
            subject.textContent =
                item.subject + " | Due: " +
                new Date(item.dueDate).toLocaleDateString();

            details.append(title, subject);

            const btn = document.createElement("button");
            btn.textContent = "Delete";

            btn.onclick = async () => {

                if (!confirm("Delete assignment?")) return;

                const result = await fetch(
                    API + "/assignments/" + item._id,
                    {
                        method: "DELETE",
                        headers: headers()
                    }
                );

                if (result.ok) loadAssignments();

            };

            div.append(details, btn);
            assignmentList.appendChild(div);

        });

    }

    // REFRESH

    document.getElementById("refreshAssignments")
        .addEventListener("click", loadAssignments);

    // LOGOUT

    document.getElementById("logoutButton")
        .addEventListener("click", () => {

            localStorage.removeItem("campusToken");

            window.location.href = "login.html";

        });

    loadProfile();
    loadAssignments();

}