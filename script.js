// INITIALIZE CART

// Retrieve previously saved cart data from browser storage.
const savedCart = localStorage.getItem("cart");

// Restore the array or create an empty cart for a new visitor.
const cart = savedCart ? JSON.parse(savedCart) : [];


// DOM REFERENCES

// Select the HTML elements that JavaScript needs to control.
const menuButton = document.querySelector("#menu-button");
const navigation = document.querySelector("#navigation");

const cartButton = document.querySelector("#cart-button");
const cartSection = document.querySelector("#cart-section");
const closeCart = document.querySelector("#close-cart");

const productContainer = document.querySelector("#products");
const productCount = document.querySelector("#product-count");

const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");


// NAVIGATION

menuButton.addEventListener("click", () => {

    // Toggle returns true when the class is present.
    const isOpen = navigation.classList.toggle("show");

    // Change the icon to reflect the current menu state.
    menuButton.textContent = isOpen ? "✕" : "☰";
});


// CART PANEL

// Open the shopping cart.
cartButton.addEventListener("click", () => {
    cartSection.classList.add("show");
});

// Close the shopping cart.
closeCart.addEventListener("click", () => {
    cartSection.classList.remove("show");
});


// FETCH PRODUCTS

async function getProducts() {

    try {

        // Wait for the external API to return a response.
        const response = await fetch(
            "https://dummyjson.com/products?limit=9"
        );

        // Stop if the server returns an unsuccessful HTTP status.
        if (!response.ok) {
            throw new Error("Unable to fetch products");
        }

        // Convert the response body into JavaScript data.
        const data = await response.json();

        // Pass the products array to the rendering function.
        displayProducts(data.products);

    } catch (error) {

        // Inform the customer if the request fails.
        productCount.textContent = "Unable to load products";

        console.log(error);
    }
}


// DISPLAY PRODUCTS

function displayProducts(products) {

    // Clear existing cards to prevent duplicate rendering.
    productContainer.innerHTML = "";

    // Display the number of products received from the API.
    productCount.textContent = products.length + " products";

    // Create a separate card for every product in the array.
    products.forEach((product) => {

        const card = document.createElement("article");

        // Apply the product card CSS styles.
        card.classList.add("product-card");

        // Create the HTML structure before selecting its children.
        card.innerHTML = `
            <img>
            <p class="category"></p>
            <h3></h3>
            <p class="price"></p>
            <p class="rating"></p>
            <button class="add-button">
                ADD TO CART
            </button>
        `;

        // Search inside this card rather than the entire document.
        const image = card.querySelector("img");

        image.src = product.thumbnail;
        image.alt = product.title;

        // Populate the card using the current product object.
        card.querySelector("h3").textContent = product.title;

        card.querySelector(".category").textContent =
            product.category;

        card.querySelector(".price").textContent =
            "$" + product.price;

        card.querySelector(".rating").textContent =
            "★ " + product.rating;


        // ADD TO CART

        // Select the button belonging to the current product.
        const addButton = card.querySelector(".add-button");

        addButton.addEventListener("click", () => {

            // Add the selected product to the shared cart array.
            cart.push(product);

            // Persist the updated array in browser storage.
            saveCart();

            // Update the cart items, counter and total on screen.
            displayCart();

            // Give the customer visual confirmation.
            addButton.textContent = "✓ ADDED";
            addButton.classList.add("added");

            // Prevent accidental repeated clicks during feedback.
            addButton.disabled = true;

            // Restore the button after one second.
            setTimeout(() => {

                addButton.textContent = "ADD TO CART";

                addButton.classList.remove("added");

                addButton.disabled = false;

            }, 1000);
        });

        // Insert the completed product card into the document.
        productContainer.appendChild(card);
    });
}


// SAVE CART

function saveCart() {

    // Convert the array to JSON because localStorage stores strings.
    const convertedCart = JSON.stringify(cart);

    // Save the latest cart using the same storage key.
    localStorage.setItem("cart", convertedCart);

    // Verify the saved data in the browser console.
    console.log("Saved cart:", localStorage.getItem("cart"));
}


// DISPLAY CART

function displayCart() {

    // Remove old elements before rendering the updated array.
    cartItems.innerHTML = "";

    // Reset the total before calculating the current prices.
    let total = 0;

    // Display a message when the cart contains no products.
    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">Your cart is empty</p>
        `;
    }

    // Receive each product and its position in the cart array.
    cart.forEach((product, index) => {

        const item = document.createElement("div");

        item.classList.add("cart-item");

        // Create the structure of an individual cart item.
        item.innerHTML = `
            <img>

            <div class="cart-item-info">
                <h4></h4>
                <p></p>
            </div>

            <button class="remove-button">
                Remove
            </button>
        `;

        // Populate the cart item with the saved product information.
        const image = item.querySelector("img");

        image.src = product.thumbnail;
        image.alt = product.title;

        item.querySelector("h4").textContent = product.title;

        item.querySelector("p").textContent =
            "$" + product.price;


        // REMOVE PRODUCT

        const removeButton =
            item.querySelector(".remove-button");

        removeButton.addEventListener("click", () => {

            // Remove one product at the selected array position.
            cart.splice(index, 1);

            // Save the modified array before updating the interface.
            saveCart();

            // Render the remaining products and recalculate the total.
            displayCart();
        });

        // Insert the completed item into the shopping cart.
        cartItems.appendChild(item);

        // Add the current product price to the running total.
        total += product.price;
    });

    // Use the actual array length instead of a separate counter.
    cartCount.textContent = cart.length;

    // Display the final total with two decimal places.
    cartTotal.textContent = "Total: $" + total.toFixed(2);
}


// START APPLICATION

// Retrieve and display products from the external API.
getProducts();

// Render any previously saved cart items immediately.
displayCart();