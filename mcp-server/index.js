#!/usr/bin/env node

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
    CallToolRequestSchema,
    ListToolsRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { ReadResourceRequestSchema, ListResourcesRequestSchema } = require("@modelcontextprotocol/sdk/types.js");

// Configuration
const BACKEND_URL = "http://localhost:3000";

// Define Tools
const TOOLS = [
    {
        name: "list_employees",
        description: "Get a list of all employees in the system.",
        inputSchema: {
            type: "object",
            properties: {},
        },
        _meta: {
            ui: {
                resourceUri: "ui://employees/dashboard",
            },
        },
    },
    {
        name: "add_employee",
        description: "Add a new employee to the system.",
        inputSchema: {
            type: "object",
            properties: {
                name: { type: "string", description: "Full name of the employee" },
                email: { type: "string", description: "Email address of the employee" },
                role: { type: "string", description: "Job role of the employee" },
                salary: { type: "number", description: "Salary of the employee" },
            },
            required: ["name", "email", "role", "salary"],
        },
    },
    {
        name: "delete_employee",
        description: "Delete an employee from the system by ID.",
        inputSchema: {
            type: "object",
            properties: {
                id: { type: "number", description: "The ID of the employee to delete" },
            },
            required: ["id"],
        },
    },
    {
        name: "get_employee",
        description: "Get details of a specific employee by ID.",
        inputSchema: {
            type: "object",
            properties: {
                id: { type: "number", description: "The ID of the employee" },
            },
            required: ["id"],
        },
    },
    {
        name: "update_employee",
        description: "Update an existing employee's details.",
        inputSchema: {
            type: "object",
            properties: {
                id: { type: "number", description: "The ID of the employee to update" },
                name: { type: "string", description: "Updated name" },
                email: { type: "string", description: "Updated email" },
                role: { type: "string", description: "Updated role" },
                salary: { type: "number", description: "Updated salary" },
            },
            required: ["id"],
        },
    },
];

// Initialize Server
const server = new Server(
    {
        name: "employee-crud-mcp",
        version: "1.0.0",
    },
    {
        capabilities: {
            tools: {},
            resources: {},
            experimental: {},
        },
    }
);

// List Tools Handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: TOOLS,
    };
});

// Call Tool Handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
        if (name === "list_employees") {
            const response = await axios.get(`${BACKEND_URL}/employees`);
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(response.data, null, 2),
                    },
                ],
            };
        }

        if (name === "add_employee") {
            const response = await axios.post(`${BACKEND_URL}/employees`, args);
            return {
                content: [
                    {
                        type: "text",
                        text: `Employee added successfully: ${JSON.stringify(response.data, null, 2)}`,
                    },
                ],
            };
        }

        if (name === "delete_employee") {
            const { id } = args;
            await axios.delete(`${BACKEND_URL}/employees/${id}`);
            return {
                content: [
                    {
                        type: "text",
                        text: `Employee with ID ${id} deleted successfully.`,
                    },
                ],
            };
        }

        if (name === "get_employee") {
            const { id } = args;
            const response = await axios.get(`${BACKEND_URL}/employees/${id}`);
            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(response.data, null, 2),
                    },
                ],
            };
        }

        if (name === "update_employee") {
            const { id, ...updates } = args;
            // Filter out undefined/null updates
            // Note: The backend PUT usually expects a full object or handles partial. 
            // The current backend PUT implementation replaces the object, so we might need to fetch first if it doesn't handle partials well, 
            // BUT existing backend code: `employees[index] = updated;` implies it replaces. 
            // However, usually PUT requires full object. Let's see... 
            // Backend code: `const updated = req.body; employees[index] = updated;` 
            // This implementation in backend REPLACES the object with `req.body`. 
            // If we send partial data, the rest will be lost. 
            // WE MUST FETCH FIRST, MERGE, THEN PUT.

            const currentEmpResponse = await axios.get(`${BACKEND_URL}/employees/${id}`);
            const currentEmp = currentEmpResponse.data;

            const mergedEmp = { ...currentEmp, ...updates };

            const response = await axios.put(`${BACKEND_URL}/employees/${id}`, mergedEmp);
            return {
                content: [
                    {
                        type: "text",
                        text: `Employee updated successfully: ${JSON.stringify(response.data, null, 2)}`,
                    },
                ],
            };
        }

        throw new Error(`Unknown tool: ${name}`);
    } catch (error) {
        const errorMessage = error.response
            ? `Backend Error: ${error.response.status} - ${JSON.stringify(error.response.data)}`
            : error.message;

        return {
            content: [
                {
                    type: "text",
                    text: `Error executing tool ${name}: ${errorMessage}`,
                },
            ],
            isError: true,
        };
    }
});

// Start Server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("MCP Server running on stdio");
}

// List Resources Handler
server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
        resources: [
            {
                uri: "ui://employees/dashboard",
                name: "Employee Dashboard",
                mimeType: "text/html; profile=mcp-app",
                description: "Interactive employee management dashboard",
            },
        ],
    };
});

// Read Resource Handler (for serving UI)
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;

    if (uri === "ui://employees/dashboard") {
        console.error(`Local MCP Server: Reading resource ${uri}`);
        const filePath = path.join(__dirname, "ui", "dashboard.html");
        try {
            const content = fs.readFileSync(filePath);
            const base64Content = content.toString("base64");
            return {
                contents: [
                    {
                        uri: uri,
                        mimeType: "text/html; profile=mcp-app",
                        blob: base64Content,
                    },
                ],
            };
        } catch (error) {
            console.error("Error reading dashboard file:", error);
            throw new Error("Failed to load dashboard UI");
        }
    }

    throw new Error(`Resource not found: ${uri}`);
});

main().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
