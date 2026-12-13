 
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
import time

app = Flask(__name__)
CORS(app)

# DATABASE LOCATION
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "database", "bookshelf.db")


# DATABASE CONNECTION
def get_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# CREATE DATABASE AND TABLES
def create_database():

    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)

    connection = get_connection()

    # USERS TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            password TEXT NOT NULL
        )
    """)

    # ORDERS TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            order_id TEXT UNIQUE NOT NULL,
            customer_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            address TEXT NOT NULL,
            payment_method TEXT NOT NULL,
            total_amount REAL NOT NULL,
            order_status TEXT DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)

    # ORDER ITEMS TABLE
    connection.execute("""
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT NOT NULL,
            book_id TEXT,
            book_title TEXT NOT NULL,
            price REAL NOT NULL,
            quantity INTEGER NOT NULL,
            FOREIGN KEY (order_id) REFERENCES orders(order_id)
        )
    """)

    connection.commit()
    connection.close()


# SIGNUP API
@app.route("/api/signup", methods=["POST"])
def signup():

    data = request.get_json(silent=True) or {}

    name = data.get("fullName", "").strip()
    email = data.get("email", "").strip().lower()
    phone = data.get("phone", "").strip()
    password = data.get("password", "")

    if not name or not email or not phone or not password:
        return jsonify({
            "message": "Please fill all fields"
        }), 400

    if len(phone) != 10 or not phone.isdigit():
        return jsonify({
            "message": "Enter a valid 10-digit phone number"
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters"
        }), 400

    hashed_password = generate_password_hash(password)

    connection = get_connection()

    try:

        connection.execute("""
            INSERT INTO users
            (full_name, email, phone, password)
            VALUES (?, ?, ?, ?)
        """, (name, email, phone, hashed_password))

        connection.commit()

        return jsonify({
            "message": "Account created successfully!"
        }), 201

    except sqlite3.IntegrityError:

        return jsonify({
            "message": "This email is already registered"
        }), 409

    except sqlite3.Error as error:

        print("DATABASE ERROR:", error)

        return jsonify({
            "message": "Database error. Please try again."
        }), 500

    finally:
        connection.close()


# LOGIN API
@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Enter email and password"
        }), 400

    connection = get_connection()

    user = connection.execute("""
        SELECT * FROM users WHERE email = ?
    """, (email,)).fetchone()

    connection.close()

    if user is None or not check_password_hash(
        user["password"], password
    ):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    return jsonify({
        "message": "Login successful!",
        "user": {
            "id": user["id"],
            "name": user["full_name"],
            "email": user["email"]
        }
    }), 200


# PLACE ORDER API
@app.route("/api/orders", methods=["POST"])
def place_order():

    data = request.get_json(silent=True) or {}

    user_id = data.get("user_id")
    customer_name = data.get("customerName", "").strip()
    phone = data.get("phone", "").strip()
    address = data.get("address", "").strip()
    payment_method = data.get("paymentMethod")
    books = data.get("books", [])

    if not all([
        user_id,
        customer_name,
        phone,
        address,
        payment_method
    ]):
        return jsonify({
            "message": "Please provide all order details"
        }), 400

    if not phone.isdigit() or len(phone) != 10:
        return jsonify({
            "message": "Enter a valid phone number"
        }), 400

    if payment_method not in ["COD", "ONLINE"]:
        return jsonify({
            "message": "Invalid payment method"
        }), 400

    if not isinstance(books, list) or len(books) == 0:
        return jsonify({
            "message": "Your cart is empty"
        }), 400

    # VALIDATE BOOKS AND CALCULATE TOTAL
    total = 0
    validated_books = []

    for book in books:

        try:
            price = float(book["price"])
            quantity = int(book["quantity"])

            if price < 0 or quantity <= 0:
                raise ValueError()

            title = (
                book.get("title")
                or book.get("name")
                or "Book"
            )

            book_id = str(book.get("id", ""))

            total += price * quantity

            validated_books.append({
                "id": book_id,
                "title": title,
                "price": price,
                "quantity": quantity
            })

        except (KeyError, TypeError, ValueError):

            return jsonify({
                "message": "Invalid book details"
            }), 400

    connection = get_connection()

    try:

        # CHECK USER
        user = connection.execute("""
            SELECT id FROM users WHERE id = ?
        """, (user_id,)).fetchone()

        if user is None:
            return jsonify({
                "message": "User not found"
            }), 404

        # CREATE ORDER ID
        order_id = "BN" + str(time.time_ns())

        # SAVE ORDER
        connection.execute("""
            INSERT INTO orders (
                user_id,
                order_id,
                customer_name,
                phone,
                address,
                payment_method,
                total_amount
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            order_id,
            customer_name,
            phone,
            address,
            payment_method,
            total
        ))

        # SAVE BOOK DETAILS
        for book in validated_books:

            connection.execute("""
                INSERT INTO order_items (
                    order_id,
                    book_id,
                    book_title,
                    price,
                    quantity
                )
                VALUES (?, ?, ?, ?, ?)
            """, (
                order_id,
                book["id"],
                book["title"],
                book["price"],
                book["quantity"]
            ))

        connection.commit()

        return jsonify({
            "message": "Order placed successfully!",
            "orderId": order_id,
            "totalAmount": total
        }), 201

    except sqlite3.Error as error:

        connection.rollback()
        print("ORDER DATABASE ERROR:", error)

        return jsonify({
            "message": "Could not save order"
        }), 500

    finally:
        connection.close()


# GET USER ORDER HISTORY API
@app.route("/api/orders/<int:user_id>", methods=["GET"])
def get_orders(user_id):

    connection = get_connection()

    try:

        orders = connection.execute("""
            SELECT * FROM orders
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (user_id,)).fetchall()

        result = []

        for order in orders:

            items = connection.execute("""
                SELECT book_id, book_title, price, quantity
                FROM order_items
                WHERE order_id = ?
            """, (order["order_id"],)).fetchall()

            result.append({
                "orderId": order["order_id"],
                "customerName": order["customer_name"],
                "phone": order["phone"],
                "address": order["address"],
                "paymentMethod": order["payment_method"],
                "totalAmount": order["total_amount"],
                "status": order["order_status"],
                "createdAt": order["created_at"],
                "books": [dict(item) for item in items]
            })

        return jsonify({
            "orders": result
        }), 200

    except sqlite3.Error as error:

        print("ORDER HISTORY ERROR:", error)

        return jsonify({
            "message": "Could not fetch orders"
        }), 500

    finally:
        connection.close()


# HOME API
@app.route("/")
def home():
    return "Welcome to BOOKSHELF Backend!"


# START SERVER
if __name__ == "__main__":
    create_database()
    app.run(debug=True)
