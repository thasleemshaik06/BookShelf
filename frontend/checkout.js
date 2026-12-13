 
// GET CART DATA
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// PLACE ORDER
const checkoutForm = document.getElementById("checkoutForm");

checkoutForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // GET LOGGED-IN USER
    const loggedInUser = JSON.parse(
        localStorage.getItem("loggedInUser")
    );

    if (!loggedInUser || !loggedInUser.id) {
        alert("Please login before placing your order!");
        window.location.href = "login.html";
        return;
    }

    // GET CUSTOMER DETAILS
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();

    // GET PAYMENT METHOD
    const payment = document.querySelector(
        'input[name="payment"]:checked'
    );

    // CHECK EMPTY CART
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    // CHECK CUSTOMER DETAILS
    if (!name || !phone || !address) {
        alert("Please fill all delivery details!");
        return;
    }

    // CHECK PHONE NUMBER
    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number!");
        return;
    }

    // CHECK PAYMENT METHOD
    if (!payment) {
        alert("Please select a payment method!");
        return;
    }

    // ONLINE PAYMENT
    if (payment.value === "ONLINE") {
        alert("Online payment integration coming next!");
        return;
    }

    // CALCULATE TOTAL
    let total = 0;

    cart.forEach(function(book) {
        total += Number(book.price) * Number(book.quantity);
    });

    // CREATE ORDER DATA
    const order = {
        user_id: loggedInUser.id,
        customerName: name,
        phone: phone,
        address: address,
        paymentMethod: payment.value,
        books: cart,
        totalAmount: total
    };

    try {

        // SEND ORDER TO FLASK BACKEND
        const response = await fetch(
            "http://127.0.0.1:5000/api/orders",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Order placement failed!");
            return;
        }

        // SAVE BACKEND ORDER DETAILS
        order.orderId = result.orderId;
        order.totalAmount = result.totalAmount;

        localStorage.setItem(
            "lastOrder",
            JSON.stringify(order)
        );

        // CLEAR CART ONLY AFTER SUCCESS
        localStorage.removeItem("cart");

        // REDIRECT TO SUCCESS PAGE
        window.location.href = "order-success.html";

    } catch (error) {

        console.error("ORDER ERROR:", error);

        alert("Backend connection failed. Please try again.");

    }

});
