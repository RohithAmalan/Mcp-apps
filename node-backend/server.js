const express = require("express");
const fs = require("fs");
const cors = require("cors");

const app = express();
const PORT = 3000;
const DATA_FILE = "employees.json";

app.use(cors());
app.use(express.json());

// Load employees from JSON file or create default
function loadEmployees() {
  if (fs.existsSync(DATA_FILE)) {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } else {
    const initialData = [
      {
        id: 1,
        name: "Ravi Kumar",
        email: "ravi@example.com",
        role: "Developer",
        salary: 45000
      },
      {
        id: 2,
        name: "Priya Sharma",
        email: "priya@example.com",
        role: "Tester",
        salary: 40000
      }
    ];
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
}

let employees = loadEmployees();

function saveEmployees() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2));
}

// ---- Routes ----

app.get("/employees", (req, res) => {
  res.json(employees);
});

app.get("/employees/:id", (req, res) => {
  const id = Number(req.params.id);
  const emp = employees.find(e => e.id === id);
  if (!emp) return res.status(404).json({ detail: "Employee not found" });
  res.json(emp);
});

app.post("/employees", (req, res) => {
  const employee = req.body;

  if (employee.id) {
    if (employees.find(e => e.id === employee.id)) {
      return res.status(400).json({ detail: "Employee ID already exists" });
    }
  } else {
    // Auto-generate ID
    const maxId = employees.reduce((max, emp) => (emp.id > max ? emp.id : max), 0);
    employee.id = maxId + 1;
  }

  employees.push(employee);
  saveEmployees();
  res.json(employee);
});

app.put("/employees/:id", (req, res) => {
  const id = Number(req.params.id);
  const updated = req.body;

  const index = employees.findIndex(e => e.id === id);
  if (index === -1) {
    return res.status(404).json({ detail: "Employee not found" });
  }

  employees[index] = updated;
  saveEmployees();
  res.json(updated);
});

app.delete("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = employees.findIndex(e => e.id === id);
  if (index === -1) {
    return res.status(404).json({ detail: "Employee not found" });
  }

  employees.splice(index, 1);
  saveEmployees();
  res.json({ message: "Employee deleted" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Node.js Employee API running on http://localhost:${PORT}`);
});
