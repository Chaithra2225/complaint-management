
const API_URL = "http://localhost:3000/api/complaints";

let complaints = [];

// Create the submitted complaints section
function createComplaintSection() {
    let section = document.getElementById("submittedComplaints");

    if (!section) {
        section = document.createElement("section");
        section.id = "submittedComplaints";
        section.innerHTML = `
            <h2>Submitted Complaints</h2>
            <div id="complaintList"></div>
        `;

        document.getElementById("contact")
            .insertAdjacentElement("afterend", section);
    }
}

// Display all complaints
function displayComplaints() {
    const list = document.getElementById("complaintList");
    if (!list) return;

    list.replaceChildren();

    if (complaints.length === 0) {
        list.textContent = "No complaints submitted yet.";
        return;
    }

    complaints.forEach(complaint => {
        const card = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = complaint.title;

        const id = document.createElement("p");
        id.textContent = "Complaint ID: " + complaint.id;

        const name = document.createElement("p");
        name.textContent = "Name: " + complaint.name;

        const description = document.createElement("p");
        description.textContent = "Description: " + complaint.description;

        const status = document.createElement("p");
        status.textContent = "Status: " + complaint.status;

        card.append(id, heading, name, description, status);
        list.appendChild(card);
    });
}

// Load complaints from backend
async function loadComplaints() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load complaints.");
        }

        complaints = await response.json();

        displayComplaints();
        async function displayAdminComplaints() {
    const adminList = document.getElementById("adminList");

    if (!adminList) return;

    adminList.innerHTML = "";

    complaints.forEach(complaint => {
        const card = document.createElement("div");

        card.innerHTML = `
            <h3>${complaint.title}</h3>
            <p>Name: ${complaint.name}</p>
            <p>ID: ${complaint.id}</p>
            <p>Description: ${complaint.description}</p>
            <p>Current Status: ${complaint.status}</p>

            <select id="status-${complaint.id}">
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
            </select>

            <button class="update-status">Update Status</button>
        `;

        const select = card.querySelector("select");
        select.value = complaint.status;

        card.querySelector("button").addEventListener("click", async () => {
            const newStatus = select.value;

            try {
                const response = await fetch(
                    `${API_URL}/${complaint.id}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({ status: newStatus })
                    }
                );

                if (!response.ok) throw new Error("Update failed");

                await loadComplaints();
                alert("Complaint status updated!");
            } catch (error) {
                alert("Unable to update status.");
                console.error(error);
            }
        });

        adminList.appendChild(card);
    });
}

    } catch (error) {
        console.error(error);
        alert("Cannot connect to backend. Check whether your server is running.");
    }
}

// Submit a new complaint
function setupComplaintForm() {
    const form = document.querySelector("#contact form");

    if (!form) {
        console.error("Complaint form not found.");
        return;
    }

    form.addEventListener("submit", async function(event) {
        event.preventDefault();

        const fields = form.querySelectorAll(
            "input:not([type='hidden']), textarea"
        );

        const values = Array.from(fields).map(field => field.value.trim());

        if (values.length < 3 || values.some(value => !value)) {
            alert("Please fill in all complaint details.");
            return;
        }

        const complaintData = {
            title: values[0],
            name: values[1],
            description: values[2]
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(complaintData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Submission failed.");
            }

            await loadComplaints();

            alert(
                "Complaint submitted successfully!\nYour Complaint ID: " +
                result.complaint.id
            );

            form.reset();

        } catch (error) {
            alert("Error: " + error.message);
        }
    });
}

// Track complaint using Complaint ID
window.trackComplaint = function() {
    const searchBox = document.getElementById("searchComplaint");
    const result = document.getElementById("trackResult");

    const enteredID = searchBox.value.trim().toUpperCase();

    result.replaceChildren();

    if (!enteredID) {
        result.textContent = "Please enter a Complaint ID.";
        return;
    }

    const complaint = complaints.find(
        item => item.id.toUpperCase() === enteredID
    );

    if (!complaint) {
        result.textContent = "Complaint not found!";
        return;
    }

    const details = [
        "Complaint ID: " + complaint.id,
        "Title: " + complaint.title,
        "Name: " + complaint.name,
        "Description: " + complaint.description,
        "Status: " + complaint.status
    ];

    details.forEach(detail => {
        const p = document.createElement("p");
        p.textContent = detail;
        result.appendChild(p);
    });
};

// Admin dashboard
function displayAdminComplaints() {
    const admin = document.getElementById("adminComplaints");

    if (!admin) return;

    admin.replaceChildren();

    if (complaints.length === 0) {
        admin.textContent = "No complaints available.";
        return;
    }

    complaints.forEach(complaint => {
        const card = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = complaint.title;

        const name = document.createElement("p");
        name.textContent = "Name: " + complaint.name;

        const id = document.createElement("p");
        id.textContent = "ID: " + complaint.id;

        const desc = document.createElement("p");
        desc.textContent = "Description: " + complaint.description;

        const status = document.createElement("p");
        status.textContent = "Current Status: " + complaint.status;

        // Handler info display
        const handlerInfo = document.createElement("p");
        handlerInfo.textContent = complaint.handlerName
            ? "Handled By: " + complaint.handlerName + " (" + complaint.handlerEmail + ")"
            : "Handled By: Not assigned";

        // Status selector
        const select = document.createElement("select");
        ["Pending", "In Progress", "Resolved"].forEach(value => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = value;
            option.selected = value === complaint.status;
            select.appendChild(option);
        });

        // Handler name input
        const handlerNameInput = document.createElement("input");
        handlerNameInput.type = "text";
        handlerNameInput.placeholder = "Handler Name";
        handlerNameInput.value = complaint.handlerName || "";

        // Handler email input
        const handlerEmailInput = document.createElement("input");
        handlerEmailInput.type = "email";
        handlerEmailInput.placeholder = "Handler Email";
        handlerEmailInput.value = complaint.handlerEmail || "";

        const button = document.createElement("button");
        button.textContent = "Update";

        button.addEventListener("click", async function() {
            const handlerName = handlerNameInput.value.trim();
            const handlerEmail = handlerEmailInput.value.trim();

            if ((handlerName || handlerEmail) && (!handlerName || !handlerEmail)) {
                alert("Please enter both handler name and email, or leave both empty.");
                return;
            }

            try {
                const response = await fetch(
                    API_URL + "/" + encodeURIComponent(complaint.id),
                    {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            status: select.value,
                            handlerName,
                            handlerEmail
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Update failed.");
                }

                await loadComplaints();
                alert("Complaint updated successfully!");

            } catch (error) {
                alert("Error: " + error.message);
            }
        });

        card.append(heading, name, id, desc, status, handlerInfo, select, handlerNameInput, handlerEmailInput, button);
        admin.appendChild(card);
    });
}

// Start the website
document.addEventListener("DOMContentLoaded", async function() {
    createComplaintSection();
    setupComplaintForm();
    await loadComplaints();
});
function displayAdminComplaints() {
    const adminList = document.getElementById("adminComplaints");

    if (!adminList) return;

    adminList.innerHTML = "";

    if (complaints.length === 0) {
        adminList.textContent = "No complaints available.";
        return;
    }

    complaints.forEach(complaint => {
        const card = document.createElement("div");

        card.innerHTML = `
            <h3>${complaint.title}</h3>
            <p>Name: ${complaint.name}</p>
            <p>ID: ${complaint.id}</p>
            <p>Description: ${complaint.description}</p>
            <p>Status: ${complaint.status}</p>
        `;

        adminList.appendChild(card);
    });
}