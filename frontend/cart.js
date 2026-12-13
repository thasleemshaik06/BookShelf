 
// GET CART DATA
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

// CONVERT OLD CART DATA INTO QUANTITY FORMAT
let updatedCart = [];

cart.forEach(function(book) {
    let existingBook = updatedCart.find(function(item) {
        return item.id === book.id;
    });

    if (existingBook) {
        existingBook.quantity += book.quantity || 1;
    } else {
        updatedCart.push({
            ...book,
            quantity: book.quantity || 1
        });
    }
});

cart = updatedCart;
localStorage.setItem("cart", JSON.stringify(cart));


// DISPLAY CART BOOKS
function displayCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty.</p>";
        cartTotal.textContent = "0";
        return;
    }

    let total = 0;

    cart.forEach(function(book, index) {
        let quantity = book.quantity;
        total += book.price * quantity;

        const item = document.createElement("div");
        item.className = "cart-item";

        item.innerHTML = `
            <img src="${book.image}" alt="${book.title}"
                 onerror="this.src='https://placehold.co/150x200/F4EBDD/762D3E?text=BOOKSHELF'">

            <div class="cart-book-details">
                <h3>${book.title}</h3>
                <p>Author: ${book.author}</p>
                <p>Price: ₹${book.price}</p>

                <div class="quantity-controls">
                    <button onclick="decreaseQuantity(${index})">−</button>

                    <span>${quantity}</span>

                    <button onclick="increaseQuantity(${index})">+</button>
                </div>

                <p>Subtotal: ₹${book.price * quantity}</p>

                <button onclick="removeBook(${index})">
                    Remove
                </button>
            </div>
        `;

        cartItems.appendChild(item);
    });

    cartTotal.textContent = total;
}


// SAVE CART DATA
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
}


// INCREASE QUANTITY
function increaseQuantity(index) {
    cart[index].quantity++;

    saveCart();
}


// DECREASE QUANTITY
function decreaseQuantity(index) {
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }

    saveCart();
}


// REMOVE BOOK
function removeBook(index) {
    cart.splice(index, 1);

    saveCart();
}

// CHECKOUT
checkoutBtn.addEventListener("click", function() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
    } else {
        window.location.href = "checkout.html";
    }

});

// LOAD CART
displayCart();
