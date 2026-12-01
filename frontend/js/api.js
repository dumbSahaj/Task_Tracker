
const API_BASE_URL = "http://127.0.0.1:8000";

// Common function for communicating with FastAPI
async function apiRequest(endpoint, options = {}) {

    const token = localStorage.getItem("token");

    const headers = {
        ...options.headers
    };

    // Add JSON content type when sending a body
    if (options.body) {
        headers["Content-Type"] = "application/json";
    }

    // Attach JWT if available
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers
        }
    );

    // Handle unsuccessful responses
    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.detail || "Something went wrong"
        );
    }

    return data;
}
