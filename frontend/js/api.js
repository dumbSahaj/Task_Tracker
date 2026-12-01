
const API_BASE_URL = "https://task-tracker-qwx9.onrender.com";


export async function apiRequest(endpoint, options = {}) {

    // Get JWT token from browser storage
    const token = localStorage.getItem("token");


    // Prepare request headers
    const headers = {
        ...options.headers
    };


    // Set JSON content type if request has a body
    if (options.body) {
        headers["Content-Type"] = "application/json";
    }


    // Attach JWT token if available
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }


    // Send request to FastAPI
    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers
        }
    );


    // Convert response into JavaScript object
    const data = await response.json();


    // Handle errors
    if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
    }


    return data;
}
