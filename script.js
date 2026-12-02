
let cart = [];

function addToCart(name, price) {

    cart.push({
        name: name,
        price: price
    });

    displayCart();
}

function displayCart() {

    let cartItems = document.getElementById("cart-items");
    let total = 0;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = "Your cart is empty.";
    }

    cart.forEach(function(item, index) {

        total += item.price;

        cartItems.innerHTML += `
            <p>
                ${item.name} - ₹${item.price}
                <button onclick="removeItem(${index})">Remove</button>
            </p>
        `;
    });

    document.getElementById("total").innerText =
        "Total: ₹" + total;
}

function removeItem(index) {

    cart.splice(index, 1);

    displayCart();
}

function placeOrder() {

    if (cart.length === 0) {
        alert("Please add food to your cart!");
        return;
    }

    let payment = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!payment) {
        alert("Please select a payment method!");
        return;
    }

    let token = "CAN" + Math.floor(1000 + Math.random() * 9000);

    let total = cart.reduce(function(sum, item) {
        return sum + item.price;
    }, 0);

    let paymentStatus;
    let orderItems = cart.map(function(item) {
    return {
        name: item.name,
        price: item.price
    };
});

    if (payment.value === "Online Payment") {

        let paid = confirm(
            "Demo Payment\nAmount: ₹" + total +
            "\nClick OK to simulate successful payment."
        );

        if (!paid) {
            alert("Payment cancelled. Order not placed.");
            return;
        }

        paymentStatus = "Paid (Demo Payment)";

    } else {

        paymentStatus = "Pending - Pay at Counter";

    }

    document.getElementById("token-number").innerText = token;

    document.getElementById("payment-status").innerText =
        "Payment Status: " + paymentStatus;

    document.getElementById("order-confirmation").style.display =
        "block";
        let newOrder = {
    token: token,
    items: orderItems,
    total: total,
    payment: payment.value,
    paymentStatus: paymentStatus,
    status: "Placed"
};

let orders = JSON.parse(localStorage.getItem("orders")) || [];

orders.push(newOrder);

localStorage.setItem("orders", JSON.stringify(orders));

    cart = [];
    displayCart();

    document.querySelectorAll(
        'input[name="payment"]'
    ).forEach(function(input) {
        input.checked = false;
    });

    document.getElementById("order-confirmation")
        .scrollIntoView({ behavior: "smooth" });

}



function studentLogin(event) {

    if (event) {
        event.preventDefault();
    }

    let name = document.getElementById("studentName").value.trim();
    let usn = document.getElementById("studentUSN").value.trim();
    let dept = document.getElementById("studentDept").value.trim();

    if (name === "" || usn === "" || dept === "") {
        alert("Please fill all the details!");
        return;
    }

    sessionStorage.setItem("studentName", name);
    sessionStorage.setItem("studentUSN", usn);
    sessionStorage.setItem("studentDept", dept);
    sessionStorage.setItem("studentLoggedIn", "true");

    window.location.href = "index.html";
}


function displayOrders() {

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    let container = document.getElementById("orders-container");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerHTML = "No orders available.";
        return;
    }

    orders.forEach(function(order, index) {

        let orderCard = document.createElement("div");

        orderCard.className = "food-card";

        let items = order.items.map(function(item) {
            return item.name + " - ₹" + item.price;
        }).join(", ");

        orderCard.innerHTML = `
            <h3>Token: ${order.token}</h3>
            <p>Items: ${items}</p>
            <p>Total: ₹${order.total}</p>
            <p>Payment: ${order.payment}</p>
            <p>Payment Status: ${order.paymentStatus}</p>
            <p>Order Status: ${order.status}</p>

            <button onclick="updateOrderStatus(${index})">
                Update Status
            </button>
        `;

        container.appendChild(orderCard);

    });
}



function updateOrderStatus(index) {

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    let statuses = ["Placed", "Preparing", "Ready", "Collected"];

    let currentIndex = statuses.indexOf(orders[index].status);

    if (currentIndex < statuses.length - 1) {

        orders[index].status = statuses[currentIndex + 1];

        // Delete order after it is collected
        if (orders[index].status === "Collected") {

            let collectedToken = orders[index].token;

            orders.splice(index, 1);

            // Remove its notification record too
            let notified = JSON.parse(
                localStorage.getItem("notifiedOrders")
            ) || [];

            notified = notified.filter(function(token) {
                return token !== collectedToken;
            });

            localStorage.setItem(
                "notifiedOrders",
                JSON.stringify(notified)
            );

            alert("Order collected successfully! Order details deleted.");

        }

        localStorage.setItem("orders", JSON.stringify(orders));

        displayOrders();

    } else {

        alert("Order already collected!");

    }

}


displayOrders();

function trackOrder() {

    let token = document.getElementById("trackToken").value.trim();

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    let order = orders.find(function(item) {
        return item.token === token;
    });

    let result = document.getElementById("tracking-result");

    if (!order) {
        result.innerHTML = "<p>Order not found! Please check your token.</p>";
        return;
    }

    result.innerHTML = `
        <h3>Order Found!</h3>
        <p>Token: ${order.token}</p>
        <p>Order Status: <strong>${order.status}</strong></p>
        <p>Payment Status: ${order.paymentStatus}</p>
        ${order.status === "Ready"
            ? "<h3>Your food is ready! Please collect it.</h3>"
            : ""}
    `;

}

function checkReadyOrders() {

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    let notified = JSON.parse(
        localStorage.getItem("notifiedOrders")
    ) || [];

    orders.forEach(function(order) {

        if (
            order.status === "Ready" &&
            !notified.includes(order.token)
        ) {

            alert(
                "Good news! Your order " +
                order.token +
                " is ready for collection!"
            );

            notified.push(order.token);

        }

    });

    localStorage.setItem(
        "notifiedOrders",
        JSON.stringify(notified)
    );

}
if (document.getElementById("tracking-section")) {
    checkReadyOrders();
    setInterval(checkReadyOrders, 3000);
}

// ==================================
// STAFF AND ADMIN LOGIN
// ==================================

function staffLogin(event) {
    event.preventDefault();

    let email = document.getElementById("staffEmail").value.trim().toLowerCase();
    let password = document.getElementById("staffPassword").value;

    if (email === "staff@smartcanteen" && password === "456") {
        sessionStorage.setItem("staffLoggedIn", "true");
        window.location.href = "staff.html";
    } else {
        document.getElementById("staffLoginMessage").innerText =
            "Incorrect staff email or password!";
    }
}


function adminLogin(event) {
    event.preventDefault();

    let email = document.getElementById("adminEmail").value.trim().toLowerCase();
    let password = document.getElementById("adminPassword").value;

    if (email === "admin@smartcanteen.com" && password === "123") {
        sessionStorage.setItem("adminLoggedIn", "true");
        window.location.href = "admin.html";
    } else {
        document.getElementById("adminLoginMessage").innerText =
            "Incorrect admin email or password!";
    }
}


function adminLogout() {
    sessionStorage.removeItem("adminLoggedIn");
    window.location.href = "admin-login.html";
}


// ==================================
// FOOD AVAILABILITY MANAGEMENT
// ==================================

const canteenFoodItems = [
    { name: "Veg Sandwich", price: 40 },
    { name: "Masala Dosa", price: 50 },
    { name: "Veg Fried Rice", price: 70 },
    { name: "Tea", price: 15 }
];


function getFoodAvailability() {
    return JSON.parse(localStorage.getItem("foodAvailability")) || {};
}


function applyFoodAvailability() {
    let availability = getFoodAvailability();

    let cards = document.querySelectorAll(".food-container .food-card");

    cards.forEach(function(card) {
        let heading = card.querySelector("h3");

        if (!heading) return;

        let foodName = heading.innerText.trim();

        if (availability[foodName] === false) {
            card.style.display = "none";
        } else {
            card.style.display = "block";
        }
    });
}


function displayFoodManagement() {
    let container = document.getElementById("food-management-container");

    if (!container) return;

    let availability = getFoodAvailability();

    container.innerHTML = "";

    canteenFoodItems.forEach(function(food) {
        let isAvailable = availability[food.name] !== false;

        let card = document.createElement("div");
        card.className = "food-card";

        let heading = document.createElement("h3");
        heading.innerText = food.name;

        let price = document.createElement("p");
        price.innerText = "Price: ₹" + food.price;

        let status = document.createElement("p");
        status.innerText = isAvailable ? "Available" : "Unavailable";

        let button = document.createElement("button");
        button.innerText = isAvailable ? "Turn OFF" : "Turn ON";

        button.onclick = function() {
            toggleFoodAvailability(food.name);
        };

        card.appendChild(heading);
        card.appendChild(price);
        card.appendChild(status);
        card.appendChild(button);

        container.appendChild(card);
    });
}


function toggleFoodAvailability(foodName) {
    let availability = getFoodAvailability();

    availability[foodName] = availability[foodName] !== false ? false : true;

    localStorage.setItem("foodAvailability", JSON.stringify(availability));

    displayFoodManagement();

    alert(foodName + (availability[foodName] ? " is now available." : " is now unavailable."));
}


// ==================================
// ADMIN INCOMING ORDERS
// ==================================

function displayAdminOrders() {
    let container = document.getElementById("admin-orders-container");

    if (!container) return;

    let orders = JSON.parse(localStorage.getItem("orders")) || [];

    container.innerHTML = "";

    if (orders.length === 0) {
        container.innerText = "No incoming orders yet.";
        return;
    }

    orders.forEach(function(order) {
        let card = document.createElement("div");
        card.className = "food-card";

        let details = document.createElement("div");

        details.innerText =
            "Token: " + order.token +
            "\nItems: " + order.items.map(function(item) {
                return item.name + " - ₹" + item.price;
            }).join(", ") +
            "\nTotal: ₹" + order.total +
            "\nPayment: " + order.payment +
            "\nPayment Status: " + order.paymentStatus +
            "\nOrder Status: " + order.status;

        card.appendChild(details);
        container.appendChild(card);
    });
}


// ==================================
// PAGE ACCESS AND INITIAL DISPLAY
// ==================================

if (window.location.pathname.endsWith("staff.html")) {
    if (sessionStorage.getItem("staffLoggedIn") !== "true") {
        window.location.href = "staff-login.html";
    }
}

if (window.location.pathname.endsWith("admin.html")) {
    if (sessionStorage.getItem("adminLoggedIn") !== "true") {
        window.location.href = "admin-login.html";
    }
}

applyFoodAvailability();
displayFoodManagement();
displayAdminOrders();

// Refresh admin orders to show newly placed orders
if (document.getElementById("admin-orders-container")) {
    setInterval(displayAdminOrders, 3000);
}

// STUDENT DASHBOARD LOGIN CHECK

if (
    window.location.pathname.endsWith("index.html") ||
    window.location.pathname.endsWith("/")
) {
    if (sessionStorage.getItem("studentLoggedIn") !== "true") {
        window.location.href = "student-login.html";
    } else {
        let name = sessionStorage.getItem("studentName");

        let welcome = document.getElementById("studentWelcome");

        if (welcome) {
            welcome.innerText =
                "Welcome, " + name + "! Happy ordering.";
        }
    }
}
function studentLogout() {
    sessionStorage.removeItem("studentLoggedIn");
    sessionStorage.removeItem("studentName");
    sessionStorage.removeItem("studentUSN");
    sessionStorage.removeItem("studentDept");

    window.location.href = "student-login.html";
}