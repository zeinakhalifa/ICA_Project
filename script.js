const page = document.body.dataset.page;
const params = new URLSearchParams(window.location.search);

function get(id) {
    return document.getElementById(id);
}

function load(key, defaultValue) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? defaultValue;
    } catch {
        return defaultValue;
    }
}

function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function showStatus(message) {
    if (get("status")) {
        get("status").textContent = message;
    }
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


const defaultItems = [
    {
        id: 1,
        title: "Scientific Calculator",
        price: 250,
        category: "Electronics",
        condition: "Like new"
    },
    {
        id: 2,
        title: "Calculus Textbook",
        price: 200,
        category: "Textbooks",
        condition: "Like new"
    },
    {
        id: 3,
        title: "Laptop Charger",
        price: 300,
        category: "Electronics",
        condition: "Good"
    },
    {
        id: 4,
        title: "Calculator (Casio)",
        price: 200,
        category: "Electronics",
        condition: "Good"
    },
    {
        id: 5,
        title: "Graphing Calculator",
        price: 300,
        category: "Electronics",
        condition: "Like new"
    },
    {
        id: 6,
        title: "Desk Lamp",
        price: 150,
        category: "Dorm",
        condition: "Good"
    },
    {
        id: 7,
        title: "Sony Speaker",
        price: 450,
        category: "Electronics",
        condition: "Good"
    }
];

let items = load("items", defaultItems);
let savedItems = load("savedItems", [1, 2, 6]);


// DISPLAY LISTINGS

function itemCard(item, mode = "") {

    let image = '<div class="item-image"></div>';

    if (item.photo) {
        image = `<img class="item-image"
            src="${escapeHTML(item.photo)}" alt="Item photo">`;
    }

    let buttons = "";

    if (mode === "own") {
        buttons = `
            <button onclick="editItem(${item.id})">Edit</button>
            <button onclick="deleteItem(${item.id})">Delete</button>
        `;
    } else if (mode === "saved") {
        buttons = `
            <button onclick="assignFolder(${item.id})">Folder</button>
            <button onclick="toggleSaved(${item.id})">Remove</button>
        `;
    } else if (mode !== "deal") {
        buttons = `
            <button onclick="toggleSaved(${item.id})">
                ${savedItems.includes(item.id) ? "♥" : "♡"}
            </button>
        `;
    }

    return `
        <article class="item-card">

            ${image}

            <div class="details">

                <a href="chat.html?item=${item.id}">
                    <b>${escapeHTML(item.title)}</b>
                </a>

                <small>${escapeHTML(item.condition)}</small>

                <small>${escapeHTML(item.description)}</small>

                <span class="price">${Number(item.price)} EGP</span>

            </div>

            ${buttons}

        </article>
    `;
}


function showHome() {

    if (page !== "index") return;

    get("items").innerHTML = items
        .slice(0, 3)
        .map(item => itemCard(item))
        .join("");
}


// SEARCH AND FILTERS

function filterItems() {

    if (page !== "search") return;

    let query = get("query").value.toLowerCase();
    let category = get("category").value;
    let condition = get("condition").value;
    let maxPrice = get("maxPrice").value;
    let sort = get("sort").value;

    let results = items.filter(item => {

        return item.title.toLowerCase().includes(query)

            && (category === "" || item.category === category)

            && (condition === "" || item.condition === condition)

            && (maxPrice === "" || item.price <= Number(maxPrice));

    });

    if (sort === "low") {
        results.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        results.sort((a, b) => b.price - a.price);
    }

    get("items").innerHTML = results.length
        ? results.map(item => itemCard(item)).join("")
        : "<p>No items found.</p>";
}

if (page === "search") {

    get("query").value = params.get("q") || "";
    get("category").value = params.get("category") || "";

    ["query", "category", "condition", "maxPrice", "sort"]
        .forEach(id => {
            get(id).addEventListener("input", filterItems);
        });

    get("clear").addEventListener("click", function () {

        get("query").value = "";
        get("category").value = "";
        get("condition").value = "";
        get("maxPrice").value = "";
        get("sort").value = "new";

        filterItems();

    });

    filterItems();
}


function toggleSaved(id) {

    if (savedItems.includes(id)) {
        savedItems = savedItems.filter(itemId => itemId !== id);
    } else {
        savedItems.push(id);
    }

    save("savedItems", savedItems);

    showHome();
    filterItems();
    showSaved();
}

let folders = load("folders", ["Calculus"]);
let assignments = load("assignments", {});
let currentFolder = "All";

function showFolders() {

    if (page !== "saved") return;

    get("folders").innerHTML = "";

    ["All", ...folders].forEach(folder => {

        let button = document.createElement("button");

        button.textContent = folder;

        if (folder === currentFolder) {
            button.classList.add("selected");
        }

        button.onclick = function () {
            currentFolder = folder;
            showFolders();
            showSaved();
        };

        get("folders").appendChild(button);
    });
}

function showSaved() {

    if (page !== "saved") return;

    let query = get("savedQuery").value.toLowerCase();

    let results = items.filter(item => {

        return savedItems.includes(item.id)

            && item.title.toLowerCase().includes(query)

            && (currentFolder === "All"
                || assignments[item.id] === currentFolder);

    });

    get("items").innerHTML = results.length
        ? results.map(item => itemCard(item, "saved")).join("")
        : "<p>No saved items found.</p>";
}

function assignFolder(id) {

    let folder = prompt("Choose a folder: " + folders.join(", "));

    if (folders.includes(folder)) {

        assignments[id] = folder;

        save("assignments", assignments);

        showSaved();
    }
}

if (page === "saved") {

    get("savedQuery").addEventListener("input", showSaved);

    get("newFolder").addEventListener("click", function () {

        let name = prompt("Enter folder name:");

        if (name && name.trim() && name !== "All"
            && !folders.includes(name.trim())) {

            folders.push(name.trim());

            save("folders", folders);

            showFolders();
        }

    });

    showFolders();
    showSaved();
}


// CREATE, EDIT AND DELETE LISTINGS

let editingId = null;
let photos = [];
let readingPhotos = false;

function showOwnListings() {

    if (page !== "listing") return;

    let ownItems = items.filter(item => item.own === true);

    get("items").innerHTML = ownItems.length
        ? ownItems.map(item => itemCard(item, "own")).join("")
        : "<p>You have not created any listings yet.</p>";
}

function deleteItem(id) {

    if (confirm("Are you sure you want to delete this listing?")) {

        items = items.filter(item => item.id !== id);

        save("items", items);

        showOwnListings();
        showStatus("Listing deleted.");
    }
}

function editItem(id) {

    let item = items.find(item => item.id === id);

    let form = get("listingForm");

    editingId = id;

    form.elements.title.value = item.title;
    form.elements.price.value = item.price;
    form.elements.category.value = item.category;
    form.elements.condition.value = item.condition;
    form.elements.description.value = item.description || "";

    photos = item.photos || (item.photo ? [item.photo] : []);

    get("preview").innerHTML = photos.map(photo =>
        `<img src="${escapeHTML(photo)}" alt="Preview">`
    ).join("");

    form.querySelector("button").textContent = "Update Item";

    form.scrollIntoView({ behavior: "smooth" });
}

if (page === "listing") {

    let form = get("listingForm");

    form.elements.photos.addEventListener("change", async function () {

        let files = Array.from(this.files);

        if (files.length > 5) {
            showStatus("You can only upload up to 5 photos.");
            this.value = "";
            return;
        }

        if (files.some(file => !file.type.startsWith("image/"))) {
            showStatus("Only image files are allowed.");
            this.value = "";
            return;
        }

        if (files.some(file => file.size > 300000)) {
            showStatus("Please use images smaller than 300 KB.");
            this.value = "";
            return;
        }

        readingPhotos = true;

        try {

            photos = await Promise.all(files.map(file => {

                return new Promise((resolve, reject) => {

                    let reader = new FileReader();

                    reader.onload = () => resolve(reader.result);
                    reader.onerror = reject;

                    reader.readAsDataURL(file);

                });

            }));

            get("preview").innerHTML = photos.map(photo =>
                `<img src="${escapeHTML(photo)}" alt="Preview">`
            ).join("");

            showStatus("");

        } catch {

            showStatus("Unable to read the selected photos.");

        } finally {

            readingPhotos = false;

        }

    });

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        if (readingPhotos) {
            showStatus("Please wait for the photos to finish loading.");
            return;
        }

        let newItem = {
            id: editingId || Date.now(),
            title: form.elements.title.value,
            price: Number(form.elements.price.value),
            category: form.elements.category.value,
            condition: form.elements.condition.value,
            description: form.elements.description.value,
            photo: photos[0] || "",
            photos: photos,
            own: true
        };

        let updatedItems = [
            newItem,
            ...items.filter(item => item.id !== newItem.id)
        ];

        try {

            save("items", updatedItems);
            items = updatedItems;

        } catch {

            showStatus("Storage is full. Try smaller photos.");
            return;

        }

        editingId = null;
        photos = [];

        form.reset();

        get("preview").innerHTML = "";

        form.querySelector("button").textContent = "List Item";

        showOwnListings();

        showStatus("Listing saved successfully!");

    });

    showOwnListings();
}


// SIGN UP AND LOGIN

function validUniversityEmail(email) {
    return /\.(edu|edu\.eg|ac\.uk)$/i.test(email.split("@")[1] || "");
}

let profile = load("profile", {});

if (page === "signup") {

    get("signupForm").addEventListener("submit", function (event) {

        event.preventDefault();

        let form = this;

        let email = form.elements.email.value;
        let password = form.elements.password.value;
        let confirmPassword = form.elements.confirm.value;

        if (!validUniversityEmail(email)) {
            showStatus("Please use a valid university email.");
            return;
        }

        if (password.length < 8) {
            showStatus("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showStatus("Passwords do not match.");
            return;
        }

        save("profile", {
            name: form.elements.name.value,
            email: email
        });

        window.location.href = "login.html";

    });
}

if (page === "login") {

    get("loginForm").addEventListener("submit", function (event) {

        event.preventDefault();

        let email = this.elements.email.value;
        let password = this.elements.password.value;

        if (!validUniversityEmail(email)) {
            showStatus("Please use a valid university email.");
            return;
        }

        if (password.length < 8) {
            showStatus("Password must contain at least 8 characters.");
            return;
        }

        if (profile.email && profile.email !== email) {
            showStatus("Email does not match the demo account.");
            return;
        }

        save("profile", {
            ...profile,
            email: email
        });

        window.location.href = "index.html";

    });

    get("forgot").addEventListener("click", function (event) {

        event.preventDefault();

        showStatus("Password recovery is unavailable in this demo.");

    });
}


if (page === "profile") {

    let form = get("profileForm");

    function displayProfile() {

        get("profileName").textContent =
            profile.name || "Full Name";

        get("profileEmail").textContent =
            profile.email || "name@university.edu";

        form.elements.name.value = profile.name || "";
        form.elements.faculty.value = profile.faculty || "";
        form.elements.year.value = profile.year || "";
        form.elements.bio.value = profile.bio || "";
    }

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        profile = {
            ...profile,
            name: form.elements.name.value,
            faculty: form.elements.faculty.value,
            year: form.elements.year.value,
            bio: form.elements.bio.value
        };

        save("profile", profile);

        displayProfile();

        showStatus("Profile updated successfully!");

    });

    displayProfile();
}


let dealId = Number(params.get("item") || load("dealId", 7));

let deal = items.find(item => item.id === dealId)
    || defaultItems[6];

if (page === "chat" || page === "rating") {

    get("deal").innerHTML = itemCard(deal, "deal");

}

if (page === "chat") {

    save("dealId", deal.id);

    let defaultMessages = deal.id === 7 ? [

        {
            text: "Hi there! Yes, the speaker is still available.",
            mine: false
        },
        {
            text: "Great! Does it come with the original power cable?",
            mine: true
        },
        {
            text: "Yes, with the box. Sound is crisp.",
            mine: false
        },
        {
            text: "Okay, sending my offer now!",
            mine: true
        }

    ] : [];

    let messages = load("messages-" + deal.id, defaultMessages);

    function showMessages() {

        get("messages").innerHTML = messages.map(message => `

            <div class="bubble ${message.mine ? "mine" : ""}">

                ${escapeHTML(message.text)}

            </div>

        `).join("");

    }

    get("messageForm").addEventListener("submit", function (event) {

        event.preventDefault();

        let message = this.elements.message.value.trim();

        if (message !== "") {

            messages.push({
                text: message,
                mine: true
            });

            save("messages-" + deal.id, messages);

            showMessages();

            this.reset();
        }

    });

    get("makeSwap").addEventListener("click", function () {

        window.location.href =
            "swap.html?target=" + encodeURIComponent(deal.title);

    });

    showMessages();
}


// RATINGS

if (page === "rating") {

    let rating = 0;

    let stars = document.querySelectorAll("[data-star]");

    stars.forEach(star => {

        star.addEventListener("click", function () {

            rating = Number(this.dataset.star);

            stars.forEach(item => {

                item.classList.toggle(
                    "on",
                    Number(item.dataset.star) <= rating
                );

            });

        });

    });

    document.querySelectorAll(".toggle button").forEach(button => {

        button.addEventListener("click", function () {

            document.querySelectorAll(".toggle button")
                .forEach(item => item.classList.remove("selected"));

            this.classList.add("selected");

        });

    });

    document.querySelectorAll(".badges button").forEach(button => {

        button.addEventListener("click", function () {

            this.classList.toggle("selected");

        });

    });

    get("ratingForm").addEventListener("submit", function (event) {

        event.preventDefault();

        if (rating === 0) {
            showStatus("Please select a star rating.");
            return;
        }

        let ratings = load("ratings", []);

        let badges = Array.from(
            document.querySelectorAll(".badges .selected")
        ).map(button => button.textContent);

        ratings.push({
            item: deal.id,
            rating: rating,
            role: document.querySelector(".toggle .selected").textContent,
            badges: badges,
            feedback: this.elements.feedback.value
        });

        save("ratings", ratings);

        showStatus("Rating submitted successfully!");

        this.reset();

    });
}


// PRICE ALERTS

let alerts = load("alerts", [

    {
        title: "Calculus Textbook",
        price: 150
    },
    {
        title: "Laptop Charger",
        price: 300
    }

]);

function showAlerts() {

    if (page !== "alerts") return;

    get("myAlerts").textContent = "My Alerts (" + alerts.length + ")";

    get("alertList").innerHTML = alerts.map((alert, index) => {

        let match = items.some(item =>

            item.title.toLowerCase().includes(alert.title.toLowerCase())

            && item.price <= alert.price

        );

        return `

            <div class="panel">

                <b>${escapeHTML(alert.title)}</b>

                <p class="price">${Number(alert.price)} EGP</p>

                <p>${match ? "Matching item available!"
                    : "Waiting for a matching price"}</p>

                <button class="outline"
                    onclick="removeAlert(${index})">Remove</button>

            </div>

        `;

    }).join("") || "<p>No alerts yet.</p>";
}

function removeAlert(index) {

    alerts.splice(index, 1);

    save("alerts", alerts);

    showAlerts();
}

if (page === "alerts") {

    get("createAlert").addEventListener("click", function () {

        get("alertForm").hidden = false;
        get("alertList").hidden = true;

        get("createAlert").classList.add("selected");
        get("myAlerts").classList.remove("selected");

    });

    get("myAlerts").addEventListener("click", function () {

        get("alertForm").hidden = true;
        get("alertList").hidden = false;

        get("myAlerts").classList.add("selected");
        get("createAlert").classList.remove("selected");

    });

    get("alertForm").addEventListener("submit", function (event) {

        event.preventDefault();

        alerts.push({
            title: this.elements.title.value,
            price: Number(this.elements.price.value)
        });

        save("alerts", alerts);

        this.reset();

        showAlerts();

        get("myAlerts").click();

        showStatus("Price alert created successfully!");

    });

    showAlerts();
}

let offers = load("offers", [

    {
        target: "Desk Lamp",
        offered: "Study Chair",
        topup: 20,
        type: "received",
        status: "Pending"
    },
    {
        target: "Textbook",
        offered: "Scientific Calculator",
        topup: 0,
        type: "received",
        status: "Pending"
    },
    {
        target: "Sony Speaker",
        offered: "Laptop Charger",
        topup: 0,
        type: "sent",
        status: "Pending"
    }

]);

let offerTab = "received";

function showOffers() {

    if (page !== "swap") return;

    get("received").textContent = "Received (" +
        offers.filter(offer => offer.type === "received").length + ")";

    get("sent").textContent = "Sent (" +
        offers.filter(offer => offer.type === "sent").length + ")";

    get("received").classList.toggle(
        "selected", offerTab === "received"
    );

    get("sent").classList.toggle(
        "selected", offerTab === "sent"
    );

    let content = "";

    offers.forEach((offer, index) => {

        if (offer.type !== offerTab) return;

        let actions = `<p>${escapeHTML(offer.status)}</p>`;

        if (offer.type === "received" && offer.status === "Pending") {

            actions = `

                <div class="chips">

                    <button onclick="updateOffer(${index}, 'Accepted')">
                        Accept
                    </button>

                    <button onclick="updateOffer(${index}, 'Declined')">
                        Decline
                    </button>

                </div>

            `;

        }

        content += `

            <article class="offer">

                <b>Swap for your ${escapeHTML(offer.target)}</b>

                <p>Offered item: ${escapeHTML(offer.offered)}

                ${offer.topup > 0
                    ? "+ " + Number(offer.topup) + " EGP top-up"
                    : ""}</p>

                ${actions}

            </article>

        `;

    });

    get("offers").innerHTML = content || "<p>No offers found.</p>";
}

function updateOffer(index, status) {

    offers[index].status = status;

    save("offers", offers);

    showOffers();

    showStatus("Offer " + status.toLowerCase() + ".");
}

if (page === "swap") {

    get("received").addEventListener("click", function () {

        offerTab = "received";
        showOffers();

    });

    get("sent").addEventListener("click", function () {

        offerTab = "sent";
        showOffers();

    });

    get("swapForm").elements.target.value =
        params.get("target") || "";

    get("swapForm").addEventListener("submit", function (event) {

        event.preventDefault();

        offers.push({
            target: this.elements.target.value,
            offered: this.elements.offered.value,
            topup: Number(this.elements.topup.value),
            type: "sent",
            status: "Pending"
        });

        save("offers", offers);

        this.reset();

        offerTab = "sent";

        showOffers();

        showStatus("Swap offer saved successfully!");

    });

    showOffers();
}

if (page === "index") {

    get("convert").addEventListener("click", async function () {

        let amount = Number(get("amount").value);

        if (get("amount").value === "" || amount < 0
            || !Number.isFinite(amount)) {

            get("rate").textContent = "Enter a valid amount.";
            return;
        }

        get("rate").textContent = "Loading live exchange rate...";

        try {

            let response = await fetch(
                "https://open.er-api.com/v6/latest/EGP"
            );

            if (!response.ok) {
                throw new Error("API error");
            }

            let data = await response.json();

            if (!data.rates || !data.rates.USD) {
                throw new Error("Rate unavailable");
            }

            let converted = amount * data.rates.USD;

            get("rate").textContent =
                amount.toFixed(2) + " EGP = "
                + converted.toFixed(2) + " USD";

        } catch (error) {

            get("rate").textContent =
                "Unable to load live rates. Please try again.";

        }

    });

    get("convert").click();

}


document.querySelectorAll("nav a").forEach(link => {

    if (link.getAttribute("href") === page + ".html") {

        link.classList.add("active");

    }

});

showHome();
