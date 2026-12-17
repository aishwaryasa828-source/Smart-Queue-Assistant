// =====================================
// SMART QUEUE ASSISTANT
// PATIENT LOGIN AND ACCOUNT CREATION
// =====================================

const ACCOUNTS_KEY = "smartQueuePatientAccounts";
const SESSION_KEY = "smartQueuePatientSession";

// Convert password into SHA-256 hash
async function hashPassword(password) {

    if (!window.crypto || !window.crypto.subtle) {
        throw new Error(
            "Secure browser context required. Use VS Code Live Server."
        );
    }

    const data = new TextEncoder().encode(password);

    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}


// Get saved accounts
function getAccounts() {
    return JSON.parse(
        localStorage.getItem(ACCOUNTS_KEY) || "[]"
    );
}


// =====================================
// CREATE PATIENT ACCOUNT
// =====================================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("signupName")
            .value.trim();

        const email = document.getElementById("signupEmail")
            .value.trim().toLowerCase();

        const mobile = document.getElementById("signupMobile")
            .value.trim();

        const password = document.getElementById("signupPassword")
            .value;

        const confirmPassword = document.getElementById("confirmPassword")
            .value;

        const message = document.getElementById("message");

        if (password.length < 8) {
            message.style.color = "red";
            message.innerText =
                "Password must contain at least 8 characters.";
            return;
        }

        if (password !== confirmPassword) {
            message.style.color = "red";
            message.innerText = "Passwords do not match!";
            return;
        }

        const accounts = getAccounts();

        const existingAccount = accounts.find(
            account => account.email === email
        );

        if (existingAccount) {
            message.style.color = "red";
            message.innerText =
                "This email already has an account. Please login.";
            return;
        }

        try {

            const passwordHash = await hashPassword(password);

            const newAccount = {
                name: name,
                email: email,
                mobile: mobile,
                passwordHash: passwordHash
            };

            accounts.push(newAccount);

            localStorage.setItem(
                ACCOUNTS_KEY,
                JSON.stringify(accounts)
            );

            message.style.color = "green";
            message.innerText =
                "Account created successfully! Please login.";

            signupForm.reset();

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1500);

        } catch (error) {

            message.style.color = "red";
            message.innerText = error.message;

            console.error(error);
        }

    });

}


// =====================================
// PATIENT LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword")
            .value;

        const message = document.getElementById("loginMessage");

        try {

            const accounts = getAccounts();

            const patient = accounts.find(
                account => account.email === email
            );

            if (!patient) {
                message.style.color = "red";
                message.innerText =
                    "Account not found. Please create an account.";
                return;
            }

            const passwordHash = await hashPassword(password);

            if (passwordHash !== patient.passwordHash) {
                message.style.color = "red";
                message.innerText = "Incorrect password!";
                return;
            }

            // Save patient login session
            const session = {
                name: patient.name,
                email: patient.email,
                mobile: patient.mobile
            };

            sessionStorage.setItem(
                SESSION_KEY,
                JSON.stringify(session)
            );

            message.style.color = "green";
            message.innerText = "Login successful!";

            setTimeout(function() {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {

            message.style.color = "red";
            message.innerText = error.message;

            console.error(error);
        }

    });

}


// =====================================
// LOGOUT FUNCTION
// =====================================

function patientLogout() {

    sessionStorage.removeItem(SESSION_KEY);

    window.location.href = "login.html";

}

console.log("Smart Queue Patient Authentication Loaded!");