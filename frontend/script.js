// Backend URL (Python FastAPI)
// Backend URL (Python FastAPI)
// const API_BASE_URL = "http://127.0.0.1:8000"; // using python
const API_BASE_URL = "http://localhost:3000";   //using nodejs


const form = document.getElementById("employee-form");
const empIdInput = document.getElementById("emp-id");
const nameInput = document.getElementById("emp-name");
const emailInput = document.getElementById("emp-email");
const roleInput = document.getElementById("emp-role");
const salaryInput = document.getElementById("emp-salary");
const tbody = document.getElementById("employee-tbody");
const statusText = document.getElementById("status-text");
const formTitle = document.getElementById("form-title");
const cancelEditBtn = document.getElementById("cancel-edit");
const refreshBtn = document.getElementById("refresh-btn");

// This will hold the next ID to use (3, 4, 5, ...)
let nextId = 3;

// Load all employees
async function loadEmployees() {
  try {
    statusText.textContent = "Loading employees...";
    const response = await fetch(`${API_BASE_URL}/employees`);
    const employees = await response.json();

    // Keep IDs in order
    employees.sort((a, b) => a.id - b.id);

    // Update nextId based on current max id
    const maxId = employees.reduce((max, emp) => Math.max(max, emp.id), 0);
    nextId = maxId + 1;

    renderTable(employees);
    statusText.textContent = `Loaded ${employees.length} employees.`;
  } catch (error) {
    console.error(error);
    statusText.textContent = error.message || "Failed to load employees.";
  }
}

// Render rows in table
function renderTable(employees) {
  tbody.innerHTML = "";

  employees.forEach(emp => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${emp.id}</td>
      <td>${emp.name}</td>
      <td>${emp.email}</td>
      <td>${emp.role}</td>
      <td>₹${emp.salary}</td>
      <td>
        <button class="action-btn edit" data-id="${emp.id}">Edit</button>
        <button class="action-btn delete" data-id="${emp.id}">Delete</button>
      </td>
    `;

    tbody.appendChild(tr);
  });
}

// Start edit mode
function startEdit(emp) {
  empIdInput.value = emp.id;
  nameInput.value = emp.name;
  emailInput.value = emp.email;
  roleInput.value = emp.role;
  salaryInput.value = emp.salary;
  formTitle.textContent = "Edit Employee";
  cancelEditBtn.classList.remove("hidden");
}

// Reset form
function resetForm() {
  empIdInput.value = "";
  form.reset();
  formTitle.textContent = "Add Employee";
  cancelEditBtn.classList.add("hidden");
}

// Handle form submit (add or update)
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const isEdit = !!empIdInput.value;

  // For new employee, use auto-increment ID
  const id = isEdit ? Number(empIdInput.value) : nextId++;

  const payload = {
    id: id,
    name: nameInput.value,
    email: emailInput.value,
    role: roleInput.value,
    salary: Number(salaryInput.value)
  };

  try {
    let response;
    if (isEdit) {
      response = await fetch(`${API_BASE_URL}/employees/${payload.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      response = await fetch(`${API_BASE_URL}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || errorData.message || "Error saving employee");
    }

    resetForm();
    await loadEmployees();
    statusText.textContent = isEdit ? "Employee updated." : "Employee added.";
  } catch (error) {
    console.error(error);
    statusText.textContent = error.message || "Something went wrong.";
  }
});

// Cancel edit button
cancelEditBtn.addEventListener("click", resetForm);

// Refresh button
refreshBtn.addEventListener("click", loadEmployees);

// Handle click on Edit/Delete using event delegation
tbody.addEventListener("click", async function (event) {
  const target = event.target;

  // Edit
  if (target.classList.contains("edit")) {
    const id = Number(target.getAttribute("data-id"));
    try {
      const response = await fetch(`${API_BASE_URL}/employees/${id}`);
      if (!response.ok) {
        throw new Error("Employee not found");
      }
      const emp = await response.json();
      startEdit(emp);
    } catch (error) {
      console.error(error);
      statusText.textContent = error.message || "Failed to load employee.";
    }
  }

  // Delete
  if (target.classList.contains("delete")) {
    const id = Number(target.getAttribute("data-id"));
    const confirmDelete = window.confirm("Delete this employee?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_BASE_URL}/employees/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || errorData.message || "Delete failed");
      }
      await loadEmployees();
      statusText.textContent = "Employee deleted.";
    } catch (error) {
      console.error(error);
      statusText.textContent = error.message || "Failed to delete.";
    }
  }
});

// Load data on page load
loadEmployees();
