
import { apiRequest } from "./api.js";

// Get registration form
const registerForm = document.getElementById("registerForm");


// Check whether registration form exists
if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        // Prevent default form submission
        event.preventDefault();


        // Get input values
        const email = document.getElementById("email").value;
        const name = document.getElementById("name").value;
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;


        // Prepare registration data
        const userData = {
            email: email,
            name: name,
            username: username,
            enc_password: password
        };


        try {

            // Send registration request
            const response = await apiRequest("/user/register", {
                method: "POST",
                body: JSON.stringify(userData)
            });

            alert(response.status);

            // Redirect to login page
            window.location.href = "login.html";

        }

        catch (error) {

            alert(error.message);

        }

    });

}
// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        const loginData = {
            username: username,
            enc_password: password
        };

        try {
            const response = await apiRequest("/user/login", {
                method: "POST",
                body: JSON.stringify(loginData)
            });

            // Save authentication token
            localStorage.setItem("token", response.token);

            alert("Login successful!");
            window.location.href = "dashboard.html";

        } catch (error) {
            alert(error.message);
        }
    });
}