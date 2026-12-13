 
// BOOKSHELF LOGIN

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // GET LOGIN DETAILS
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // CHECK EMPTY FIELDS
    if (!email || !password) {
        alert("Please enter email and password!");
        return;
    }

    try {

        // CONNECT TO FLASK BACKEND
        const response = await fetch(
            "http://127.0.0.1:5000/api/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const result = await response.json();

        // LOGIN SUCCESS
        if (response.ok) {

            // SHOW SUCCESS MESSAGE
            alert("Welcome " + result.user.name + "! Login successful.");

            // SAVE USER DETAILS
            localStorage.setItem(
                "loggedInUser",
                JSON.stringify(result.user)
            );

            // CLEAR LOGIN FORM
            loginForm.reset();

            // REDIRECT TO HOME PAGE
            window.location.href = "index.html";
            console.log("Redirecting to Home Page...");

        } else {

            // LOGIN FAILED
            alert(result.message);

        }

    } catch (error) {

        alert("Backend connection failed. Please try again.");

        console.error("Login Error:", error);

    }

});
