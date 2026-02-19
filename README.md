# Employee CRUD Application

This project is a simple Employee Management System with a frontend and two backend options:
1.  **Python (FastAPI)** - Recommended (Frontend is currently configured for this)
2.  **Node.js (Express)**

## Prerequisites

-   **Python Backend**: Python 3.7+
-   **Node.js Backend**: Node.js and npm
-   **Frontend**: A modern web browser

## 1. Run Python Backend (FastAPI)

This is the default backend the frontend is configured to use.

1.  Navigate to the `python-backend` directory:
    ```bash
    cd python-backend
    ```

2.  Install dependencies:
    ```bash
    pip install fastapi uvicorn
    ```

3.  Start the server:
    ```bash
    uvicorn main:app --reload
    ```
    The server will start at `http://127.0.0.1:8000`.

## 2. Run Node.js Backend (Express)

If you prefer to use the Node.js backend:

1.  Navigate to the `node-backend` directory:
    ```bash
    cd node-backend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the server:
    ```bash
    node server.js
    ```
    The server will start at `http://localhost:3000`.

    **Important:** You must update `frontend/script.js` to point to this backend.
    Change line 2-3 in `frontend/script.js`:
    ```javascript
    // const API_BASE_URL = "http://127.0.0.1:8000"; // using python
    const API_BASE_URL = "http://localhost:3000";   // using nodejs
    ```

## Quick Start - Separate Terminals

To run the components in separate terminals:

**Terminal 1: Python Backend**
```bash
cd python-backend
pip3 install fastapi uvicorn
uvicorn main:app --reload
```
(Running on http://127.0.0.1:8000)

**Terminal 2: Frontend**
Simply open `frontend/index.html` in your browser.
OR serve it:
```bash
# Optional: Serve frontend
python3 -m http.server -d frontend 8080
```
(Open http://localhost:8080)

**Terminal 3: MCP Server (for Claude Desktop)**
```bash
cd mcp-server
npm install
node index.js
```

## 3. Run Frontend

1.  Navigate to the `frontend` directory.
2.  Open `index.html` in your browser.
    -   You can simply double-click the file.
    -   OR use a live server (e.g., via VS Code Live Server extension or `python3 -m http.server`).

The frontend should now load and display the employee list from the running backend.
