let order = JSON.parse(localStorage.getItem("lastOrder"));

const details = document.getElementById("orderDetails");

if (order) {

    details.innerHTML = `
        <h3>Order ID: ${order.orderId}</h3>
        <p>Name: ${order.customerName}</p>
        <p>Phone: ${order.phone}</p>
        <p>Payment: ${order.paymentMethod}</p>
        <p>Total Amount: ₹${order.totalAmount}</p>
    `;

} else {

    details.innerHTML = "<p>No order details found.</p>";

}