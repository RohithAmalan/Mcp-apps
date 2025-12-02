from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List
import os
import json

app = FastAPI(title="Employee CRUD API - Python")

# Allow frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = "employees.json"


class Employee(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    salary: float


def load_employees() -> List[Employee]:
    """Load employees from JSON file (or create default if file not found)."""
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
        except json.JSONDecodeError:
            data = []
    else:
        # Default seed data for first run
        data = [
            {
                "id": 1,
                "name": "Ravi Kumar",
                "email": "ravi@example.com",
                "role": "Developer",
                "salary": 45000,
            },
            {
                "id": 2,
                "name": "Priya Sharma",
                "email": "priya@example.com",
                "role": "Tester",
                "salary": 40000,
            },
        ]
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

    return [Employee(**item) for item in data]


def save_employees(items: List[Employee]) -> None:
    """Save employees list to JSON file."""
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(
            [emp.model_dump() for emp in items],
            f,
            indent=2,
            ensure_ascii=False,
        )


# Load from JSON on startup
employees: List[Employee] = load_employees()


@app.get("/employees", response_model=List[Employee])
def get_employees():
    return employees


@app.get("/employees/{employee_id}", response_model=Employee)
def get_employee(employee_id: int):
    for emp in employees:
        if emp.id == employee_id:
            return emp
    raise HTTPException(status_code=404, detail="Employee not found")


@app.post("/employees", response_model=Employee)
def create_employee(employee: Employee):
    # avoid duplicate ID
    if any(emp.id == employee.id for emp in employees):
        raise HTTPException(status_code=400, detail="Employee ID already exists")

    employees.append(employee)
    save_employees(employees)
    return employee


@app.put("/employees/{employee_id}", response_model=Employee)
def update_employee(employee_id: int, updated: Employee):
    for index, emp in enumerate(employees):
        if emp.id == employee_id:
            employees[index] = updated
            save_employees(employees)
            return updated
    raise HTTPException(status_code=404, detail="Employee not found")


@app.delete("/employees/{employee_id}")
def delete_employee(employee_id: int):
    for index, emp in enumerate(employees):
        if emp.id == employee_id:
            employees.pop(index)
            save_employees(employees)
            return {"message": "Employee deleted"}
    raise HTTPException(status_code=404, detail="Employee not found")
