 
// ===================================
// BOOKSHELF - JAVASCRIPT
// ===================================


// 1. SAMPLE BOOKS

const books = [
    {
        id: 1,
        title: "The Alchemist",
        author: "Paulo Coelho",
        category: "Fiction",
        price: 250,
        type: "Physical Books",
        image: "https://covers.openlibrary.org/b/id/8228691-L.jpg"
    },
    {
        id: 2,
        title: "Atomic Habits",
        author: "James Clear",
        category: "Inspirational",
        price: 399,
        type: "Physical Books",
        image: "https://covers.openlibrary.org/b/id/12547191-L.jpg"
    },
    {
        id: 3,
        title: "Rich Dad Poor Dad",
        author: "Robert Kiyosaki",
        category: "Business & Finance",
        price: 299,
        type: "Physical Books",
        image: "https://covers.openlibrary.org/b/id/11153282-L.jpg"
    },
    {
        id: 4,
        title: "Harry Potter",
        author: "J.K. Rowling",
        category: "Science Fiction & Fantasy",
        price: 450,
        type: "Physical Books",
        image: "https://covers.openlibrary.org/b/id/7984916-L.jpg"
    },
    {
        id: 5,
        title: "Think Like a Monk",
        author: "Jay Shetty",
        category: "Inspirational",
        price: 199,
        type: "E-Books",
        image: "https://covers.openlibrary.org/b/id/10521270-L.jpg"
    },
    {
        id: 6,
        title: "The Jungle Book",
        author: "Rudyard Kipling",
        category: "Kids",
        price: 150,
        type: "Physical Books",
        image: "https://covers.openlibrary.org/b/id/8231856-L.jpg"
    }
];


// 2. GET HTML ELEMENTS

const filterBtn = document.getElementById("filterBtn");
const closeFilter = document.getElementById("closeFilter");
const filterDashboard = document.getElementById("filterDashboard");
const overlay = document.getElementById("overlay");

const bookContainer = document.getElementById("bookContainer");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const sortBooks = document.getElementById("sortBooks");

const applyFilters = document.getElementById("applyFilters");
const clearFilters = document.getElementById("clearFilters");

const cartCount = document.getElementById("cartCount");
const activeFilters = document.getElementById("activeFilters");


// 3. SIDEBAR OPEN AND CLOSE

function openSidebar() {
    filterDashboard.classList.add("active");
    overlay.classList.add("active");
}

function closeSidebar() {
    filterDashboard.classList.remove("active");
    overlay.classList.remove("active");
}

filterBtn.addEventListener("click", openSidebar);
closeFilter.addEventListener("click", closeSidebar);
overlay.addEventListener("click", closeSidebar);


// 4. DISPLAY BOOKS

function displayBooks(bookList) {

    bookContainer.innerHTML = "";

    if (bookList.length === 0) {
        bookContainer.innerHTML =
            '<p class="empty-message">No books found. Try another search!</p>';
        return;
    }

    bookList.forEach(function(book) {

        const bookCard = document.createElement("div");
        bookCard.className = "book-card";

        bookCard.innerHTML = `
            <img src="${book.image}" alt="${book.title}"
                 onerror="this.src='https://placehold.co/300x400/F4EBDD/762D3E?text=BOOKSHELF'">

            <div class="book-info">
                <h3>${book.title}</h3>

                <p>By ${book.author}</p>

                <p>${book.category}</p>

                <p>${book.type}</p>

                <p class="book-price">₹${book.price}</p>

                <button class="add-cart-btn" data-id="${book.id}">
                    Add to Cart
                </button>
            </div>
        `;

        bookContainer.appendChild(bookCard);
    });
}


// 5. SEARCH BOOKS

function searchBooks() {

    const searchValue = searchInput.value.toLowerCase().trim();

    const filteredBooks = books.filter(function(book) {

        return (
            book.title.toLowerCase().includes(searchValue) ||
            book.author.toLowerCase().includes(searchValue) ||
            book.category.toLowerCase().includes(searchValue)
        );

    });

    displayBooks(filteredBooks);
}

searchBtn.addEventListener("click", searchBooks);

searchInput.addEventListener("input", searchBooks);

searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchBooks();
    }
});


// 6. FILTER BOOKS

function filterBooks() {

    const selectedCategories = Array.from(
        document.querySelectorAll("#categoryFilters input:checked")
    ).map(function(input) {
        return input.value;
    });

    const selectedFormats = Array.from(
        document.querySelectorAll(".format-filter:checked")
    ).map(function(input) {
        return input.value;
    });

    const selectedPrice = document.querySelector(
        'input[name="price"]:checked'
    );

    let filteredBooks = books.filter(function(book) {

        const categoryMatch =
            selectedCategories.length === 0 ||
            selectedCategories.includes(book.category);

        const formatMatch =
            selectedFormats.length === 0 ||
            selectedFormats.includes(book.type);

        let priceMatch = true;

        if (selectedPrice) {
            const range = selectedPrice.value.split("-");
            const minPrice = Number(range[0]);
            const maxPrice = Number(range[1]);

            priceMatch =
                book.price >= minPrice &&
                book.price <= maxPrice;
        }

        return categoryMatch && formatMatch && priceMatch;
    });

    // Apply search along with filters
    const searchValue = searchInput.value.toLowerCase().trim();

    if (searchValue) {
        filteredBooks = filteredBooks.filter(function(book) {
            return (
                book.title.toLowerCase().includes(searchValue) ||
                book.author.toLowerCase().includes(searchValue) ||
                book.category.toLowerCase().includes(searchValue)
            );
        });
    }

    displayBooks(filteredBooks);
}

applyFilters.addEventListener("click", function() {
    filterBooks();
    closeSidebar();
});


// 7. CLEAR FILTERS

clearFilters.addEventListener("click", function() {

    document.querySelectorAll(
        "#categoryFilters input, .format-filter, input[name='price']"
    ).forEach(function(input) {
        input.checked = false;
    });

    searchInput.value = "";
    sortBooks.value = "default";

    activeFilters.innerHTML = "";

    displayBooks(books);
});


// 8. SORT BOOKS

sortBooks.addEventListener("change", function() {

    let sortedBooks = [...books];

    if (sortBooks.value === "low") {
        sortedBooks.sort(function(a, b) {
            return a.price - b.price;
        });
    }

    else if (sortBooks.value === "high") {
        sortedBooks.sort(function(a, b) {
            return b.price - a.price;
        });
    }

    displayBooks(sortedBooks);
});
// 9. ADD TO CART

let cart = JSON.parse(localStorage.getItem("cart")) || [];

cartCount.textContent = cart.length;

bookContainer.addEventListener("click", function(event) {

    if (event.target.classList.contains("add-cart-btn")) {

        const bookId = Number(event.target.dataset.id);

        const selectedBook = books.find(function(book) {
            return book.id === bookId;
        });

        if (selectedBook) {
            cart.push(selectedBook);

            localStorage.setItem("cart", JSON.stringify(cart));

            cartCount.textContent = cart.length;

            alert(selectedBook.title + " added to your cart!");
        }
    }
});


// 10. LOGIN AND SIGN UP BUTTONS

document.getElementById("loginBtn").addEventListener("click", function() {
    alert("Login feature will be added soon!");
});

document.getElementById("signupBtn").addEventListener("click", function() {
    alert("Sign Up feature will be added soon!");
});

document.getElementById("cartBtn").addEventListener("click", function() {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const cartItems = cart.map(function(book) {
        return book.title + " - ₹" + book.price;
    });

    alert("Your Cart:\n\n" + cartItems.join("\n"));
});


// 11. SHOW BOOKS WHEN WEBSITE OPENS

displayBooks(books);
// BOOKSHELF SIGNUP

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("signupEmail").value;
        const phone = document.getElementById("phone").value;
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match!");
            return;
        }

        try {

            const response = await fetch("http://127.0.0.1:5000/api/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: fullName,
                    email: email,
                    phone: phone,
                    password: password
                })
            });

            const result = await response.json();

            alert(result.message);

            if (response.ok) {
                signupForm.reset();
            }

        } catch (error) {
            alert("Backend connection failed. Please try again.");
        }

    });

}
// CHECK LOGGED-IN USER
const welcomeUser = document.getElementById("welcomeUser");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");

const savedUser = localStorage.getItem("loggedInUser");

if (savedUser) {
    const user = JSON.parse(savedUser);

    welcomeUser.textContent = "Welcome, " + user.name;

    loginBtn.style.display = "none";
    signupBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
}

// LOGOUT FUNCTION
logoutBtn.addEventListener("click", function() {
    localStorage.removeItem("loggedInUser");
    window.location.reload();
});
