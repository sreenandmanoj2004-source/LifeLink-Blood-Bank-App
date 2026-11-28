const $ = (id) => document.getElementById(id);

let currentUser = null;
let selectedPhoto = null;
let sosCoordinates = null;

const users = new Map();

const sampleDonors = [
    { name: "Arun Kumar", blood: "O+", area: "Thrissur", phone: "9000000001" },
    { name: "Meera Nair", blood: "A+", area: "Kunnamkulam", phone: "9000000002" },
    { name: "Rahul Das", blood: "B+", area: "Guruvayur", phone: "9000000003" },
    { name: "Anjali P", blood: "AB+", area: "Thrissur", phone: "9000000004" },
    { name: "Vishnu Raj", blood: "O-", area: "Wadakkanchery", phone: "9000000005" },
    { name: "Diya Thomas", blood: "A-", area: "Kunnamkulam", phone: "9000000006" },
    { name: "Nikhil S", blood: "B-", area: "Guruvayur", phone: "9000000007" },
    { name: "Sneha M", blood: "AB-", area: "Thrissur", phone: "9000000008" }
];

let volunteers = [];

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    $("toastContainer").appendChild(toast);

    setTimeout(() => {
        toast.classList.add("removing");
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

function showPage(pageId) {
    if (pageId === "dashboard" && !currentUser) {
        showToast("Please log in to view your profile.", "info");
        pageId = "auth";
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    $(pageId).classList.remove("hidden");
    $("navMenu").classList.remove("open");
    $("menuToggle").setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageId === "dashboard" && currentUser) {
        renderProfile();
    }
}

$("menuToggle").addEventListener("click", () => {
    const isOpen = $("navMenu").classList.toggle("open");
    $("menuToggle").setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll("#navMenu a").forEach(link => {
    link.addEventListener("click", event => event.preventDefault());
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        $("navMenu").classList.remove("open");
        $("menuToggle").setAttribute("aria-expanded", "false");
    }
});

function switchAuth(mode) {
    const isLogin = mode === "login";

    $("loginForm").classList.toggle("hidden", !isLogin);
    $("registerForm").classList.toggle("hidden", isLogin);
    $("loginTab").classList.toggle("active", isLogin);
    $("registerTab").classList.toggle("active", !isLogin);
}

function togglePassword(inputId, button) {
    const input = $(inputId);
    const showing = input.type === "text";

    input.type = showing ? "password" : "text";
    button.textContent = showing ? "Show" : "Hide";
}

function passwordChecks(password) {
    return {
        ruleLength: password.length >= 8,
        ruleUpper: /[A-Z]/.test(password),
        ruleLower: /[a-z]/.test(password),
        ruleNumber: /[0-9]/.test(password),
        ruleSpecial: /[^A-Za-z0-9]/.test(password)
    };
}

function updatePasswordRules() {
    const checks = passwordChecks($("regPassword").value);

    Object.entries(checks).forEach(([id, valid]) => {
        $(id).classList.toggle("valid", valid);
        $(id).textContent = `${valid ? "✓" : "○"} ${
            id === "ruleLength" ? "At least 8 characters" :
            id === "ruleUpper" ? "One uppercase letter" :
            id === "ruleLower" ? "One lowercase letter" :
            id === "ruleNumber" ? "One number" :
            "One special character"
        }`;
    });

    return Object.values(checks).every(Boolean);
}

$("regPassword").addEventListener("input", updatePasswordRules);

$("registerForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = $("regName").value.trim();
    const email = $("regEmail").value.trim().toLowerCase();
    const phone = $("regPhone").value.trim();
    const password = $("regPassword").value;
    const blood = $("regBlood").value;

    if (!updatePasswordRules()) {
        showToast("Password does not meet all requirements.", "error");
        return;
    }

    if (users.has(email)) {
        showToast("An account with this email already exists.", "error");
        return;
    }

    const user = {
        name,
        email,
        phone,
        password,
        blood,
        donor: $("regDonor").checked,
        photo: null
    };

    users.set(email, user);
    currentUser = user;

    $("registerForm").reset();
    updatePasswordRules();
    updateNav();
    renderProfile();
    showPage("dashboard");
    showToast("Welcome to LifeLink! Account created.", "success");
});

$("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;
    const user = users.get(email);

    if (!user || user.password !== password) {
        showToast("Invalid email or password.", "error");
        return;
    }

    currentUser = user;
    $("loginForm").reset();
    updateNav();
    renderProfile();
    showPage("dashboard");
    showToast(`Welcome back, ${user.name}!`, "success");
});

function updateNav() {
    $("authNavButton").classList.toggle("hidden", !!currentUser);
    $("logoutButton").classList.toggle("hidden", !currentUser);
}

function renderProfile() {
    if (!currentUser) return;

    $("profileName").textContent = currentUser.name;
    $("profileEmail").textContent = currentUser.email;
    $("profileBlood").textContent = `Blood group: ${currentUser.blood}`;
    $("profileDonor").textContent = currentUser.donor
        ? "🩸 Willing to donate blood"
        : "Not currently registered as a donor";

    $("profileImage").src = currentUser.photo ||
        "https://placehold.co/120x120/e0e7ff/4338ca?text=Profile";

    $("editName").value = currentUser.name;
    $("editPhone").value = currentUser.phone;
    $("editBlood").value = currentUser.blood;
    $("editDonor").checked = currentUser.donor;
}

function editProfile() {
    if (!currentUser) return;

    renderProfile();
    selectedPhoto = null;
    $("editPhoto").value = "";
    $("photoPreview").classList.add("hidden");
    $("profileForm").classList.remove("hidden");
    $("editProfileButton").classList.add("hidden");
}

function cancelEdit() {
    $("profileForm").classList.add("hidden");
    $("editProfileButton").classList.remove("hidden");
    selectedPhoto = null;
    $("editPhoto").value = "";
    $("photoPreview").classList.add("hidden");
}

$("editPhoto").addEventListener("change", event => {
    const file = event.target.files[0];

    selectedPhoto = null;

    if (!file) {
        $("photoPreview").classList.add("hidden");
        return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
        showToast("Choose a PNG, JPG, or WebP image.", "error");
        event.target.value = "";
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        showToast("Profile image must be 2 MB or smaller.", "error");
        event.target.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {
        selectedPhoto = reader.result;
        $("photoPreview").src = selectedPhoto;
        $("photoPreview").classList.remove("hidden");
    };

    reader.onerror = () => {
        showToast("Could not read this image. Try another file.", "error");
    };

    reader.readAsDataURL(file);
});

$("profileForm").addEventListener("submit", event => {
    event.preventDefault();

    if (!currentUser) return;

    currentUser.name = $("editName").value.trim();
    currentUser.phone = $("editPhone").value.trim();
    currentUser.blood = $("editBlood").value;
    currentUser.donor = $("editDonor").checked;

    if (selectedPhoto) {
        currentUser.photo = selectedPhoto;
    }

    users.set(currentUser.email, currentUser);
    renderProfile();
    cancelEdit();
    showToast("Profile updated successfully.", "success");
});

function logout() {
    currentUser = null;
    selectedPhoto = null;
    updateNav();
    $("loginForm").reset();
    $("registerForm").reset();
    $("profileForm").reset();
    cancelEdit();
    showPage("home");
    showToast("You have been logged out.", "success");
}

function getLocation() {
    if (!navigator.geolocation) {
        showToast("Location is not supported by this browser.", "error");
        return;
    }

    $("locationStatus").textContent = "Requesting location permission...";

    navigator.geolocation.getCurrentPosition(
        position => {
            sosCoordinates = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            };

            $("locationStatus").textContent =
                `Location added: ${sosCoordinates.latitude.toFixed(5)}, ${sosCoordinates.longitude.toFixed(5)}`;

            showToast("Location added to the SOS draft.", "success");
        },
        () => {
            $("locationStatus").textContent = "Location unavailable. You can still prepare an SOS message.";
            showToast("Unable to access location. Check browser permissions.", "error");
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

$("sosForm").addEventListener("submit", event => {
    event.preventDefault();

    const type = $("sosType").value;
    const details = $("sosDetails").value.trim();
    const contact = $("sosContact").value.trim();

    let message =
        `LIFELINK EMERGENCY REQUEST\n` +
        `Type: ${type}\n` +
        `Details: ${details}\n` +
        `Contact: ${contact}\n`;

    if (sosCoordinates) {
        message += `Location: https://maps.google.com/?q=${sosCoordinates.latitude},${sosCoordinates.longitude}\n`;
    } else {
        message += "Location: Not provided\n";
    }

    $("sosMessage").textContent = message;
    $("sosResult").classList.remove("hidden");
    showToast("SOS message prepared. It has not been sent.", "success");
});

async function copySOS() {
    const message = $("sosMessage").textContent;

    try {
        await navigator.clipboard.writeText(message);
        showToast("SOS message copied.", "success");
    } catch {
        const temp = document.createElement("textarea");
        temp.value = message;
        document.body.appendChild(temp);
        temp.select();

        const copied = document.execCommand("copy");
        temp.remove();

        showToast(
            copied ? "SOS message copied." : "Please select and copy the message manually.",
            copied ? "success" : "error"
        );
    }
}

function renderDonors() {
    const bloodFilter = $("bloodFilter").value;
    const search = $("donorSearch").value.trim().toLowerCase();

    const filtered = sampleDonors.filter(donor => {
        const matchesBlood = !bloodFilter || donor.blood === bloodFilter;
        const matchesSearch =
            donor.name.toLowerCase().includes(search) ||
            donor.area.toLowerCase().includes(search);

        return matchesBlood && matchesSearch;
    });

    $("donorList").replaceChildren();

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No sample donors match your search.";
        $("donorList").appendChild(empty);
        return;
    }

    filtered.forEach(donor => {
        const card = document.createElement("article");
        card.className = "person-card";

        const name = document.createElement("h3");
        name.textContent = donor.name;

        const blood = document.createElement("p");
        blood.textContent = `🩸 Blood group: ${donor.blood}`;

        const area = document.createElement("p");
        area.textContent = `📍 ${donor.area}`;

        const phone = document.createElement("p");
        phone.textContent = `📞 ${donor.phone}`;

        card.append(name, blood, area, phone);
        $("donorList").appendChild(card);
    });
}

$("bloodFilter").addEventListener("change", renderDonors);
$("donorSearch").addEventListener("input", renderDonors);

$("volunteerForm").addEventListener("submit", event => {
    event.preventDefault();

    const volunteer = {
        name: $("volName").value.trim(),
        phone: $("volPhone").value.trim(),
        area: $("volArea").value.trim(),
        help: $("volHelp").value
    };

    volunteers.push(volunteer);
    renderVolunteers();
    $("volunteerForm").reset();
    showToast("Volunteer registration added for this session.", "success");
});

function renderVolunteers() {
    $("volunteerList").replaceChildren();

    if (volunteers.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "No volunteers registered in this session yet.";
        $("volunteerList").appendChild(empty);
        return;
    }

    volunteers.forEach(volunteer => {
        const card = document.createElement("article");
        card.className = "person-card";

        const name = document.createElement("h3");
        name.textContent = volunteer.name;

        const area = document.createElement("p");
        area.textContent = `📍 ${volunteer.area}`;

        const help = document.createElement("p");
        help.textContent = `Support: ${volunteer.help}`;

        const phone = document.createElement("p");
        phone.textContent = `Contact: ${volunteer.phone}`;

        card.append(name, area, help, phone);
        $("volunteerList").appendChild(card);
    });
}

updateNav();
renderDonors();
renderVolunteers();
switchAuth("login");
updatePasswordRules();
showPage("home");