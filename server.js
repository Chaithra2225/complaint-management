const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const VALID_STATUSES = ["Pending", "In Progress", "Resolved"];

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const DATA_FILE = path.join(__dirname, "complaints.json");

function getComplaints() {
	if (!fs.existsSync(DATA_FILE)) {
		fs.writeFileSync(DATA_FILE, "[]");
	}
	return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveComplaints(complaints) {
	fs.writeFileSync(DATA_FILE, JSON.stringify(complaints, null, 2));
}

// Get all complaints
app.get("/api/complaints", (req, res) => {
	res.json(getComplaints());
});

// Submit a complaint
app.post("/api/complaints", (req, res) => {
	const { title, name, description, category, priority } = req.body;

	if (!title || !name || !description) {
		return res.status(400).json({
			message: "Please fill all complaint details"
		});
	}

	const complaints = getComplaints();

	const complaint = {
		id: "CMP-" + Date.now(),
		title: String(title).trim(),
		name: String(name).trim(),
		description: String(description).trim(),
		category: category ? String(category).trim() : "General",
		priority: priority ? String(priority).trim() : "Medium",
		status: "Pending",
		createdAt: new Date().toISOString()
	};

	complaints.push(complaint);
	saveComplaints(complaints);

	res.status(201).json({
		message: "Complaint submitted successfully",
		complaint
	});
});

// Update complaint status and assigned handler
app.put("/api/complaints/:id", (req, res) => {
	const complaints = getComplaints();
	const complaint = complaints.find(c => c.id === req.params.id);

	if (!complaint) {
		return res.status(404).json({
			message: "Complaint not found"
		});
	}

	const { status, handlerName, handlerEmail } = req.body;

	if (status !== undefined) {
		if (!VALID_STATUSES.includes(status)) {
			return res.status(400).json({
				message: "Invalid status value"
			});
		}
		complaint.status = status;
	}

	if (handlerName !== undefined) {
		complaint.handlerName = String(handlerName).trim();
	}

	if (handlerEmail !== undefined) {
		complaint.handlerEmail = String(handlerEmail).trim();
	}

	if (status === undefined && handlerName === undefined && handlerEmail === undefined) {
		return res.status(400).json({
			message: "No valid fields provided for update"
		});
	}

	complaint.updatedAt = new Date().toISOString();
	saveComplaints(complaints);

	res.json({
		message: "Complaint updated successfully",
		complaint
	});
});

// Delete a complaint
app.delete("/api/complaints/:id", (req, res) => {
	const complaints = getComplaints();
	const index = complaints.findIndex(c => c.id === req.params.id);

	if (index === -1) {
		return res.status(404).json({
			message: "Complaint not found"
		});
	}

	const [removed] = complaints.splice(index, 1);
	saveComplaints(complaints);

	res.json({
		message: "Complaint deleted successfully",
		complaint: removed
	});
});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`);
});
