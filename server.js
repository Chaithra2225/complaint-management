const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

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
	const { title, name, description } = req.body;

	if (!title || !name || !description) {
		return res.status(400).json({
			message: "Please fill all complaint details"
		});
	}

	const complaints = getComplaints();

	const complaint = {
		id: "CMP-" + Date.now(),
		title,
		name,
		description,
		status: "Pending"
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

	if (req.body.status !== undefined) {
		complaint.status = req.body.status;
	}

	if (req.body.handlerName !== undefined) {
		complaint.handlerName = req.body.handlerName;
	}

	if (req.body.handlerEmail !== undefined) {
		complaint.handlerEmail = req.body.handlerEmail;
	}

	saveComplaints(complaints);

	res.json({
		message: "Complaint updated successfully",
		complaint
	});
});

app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}`);
});
