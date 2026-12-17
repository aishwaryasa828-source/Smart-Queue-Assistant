// ==========================================
// SMART QUEUE ASSISTANT
// HOSPITAL QUEUE MANAGEMENT SYSTEM
// ==========================================


// 1. STORAGE SETTINGS

const LAST_TOKEN_KEY = "lastToken";
const SERVING_TOKEN_KEY = "currentServingToken";
const PATIENTS_KEY = "hospitalPatients";


// 2. INITIAL TOKEN SETTINGS

if (localStorage.getItem(LAST_TOKEN_KEY) === null) {
    localStorage.setItem(LAST_TOKEN_KEY, "24");
}

if (localStorage.getItem(SERVING_TOKEN_KEY) === null) {
    localStorage.setItem(SERVING_TOKEN_KEY, "25");
}

let tokenCounter =
    Number(localStorage.getItem(LAST_TOKEN_KEY));

let bookedToken = null;

let audioContext = null;
let soundEnabled = false;
let previousTurnState = false;


// ==========================================
// 3. ENABLE SOUND
// ==========================================

async function enablesSound() {

    try {

        const AudioClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioClass) {
            alert("Sound is not supported by this browser.");
            return;
        }

        if (!audioContext) {
            audioContext = new AudioClass();
        }

        await audioContext.resume();

        soundEnabled = true;

        document.getElementById("soundStatus").textContent =
            "Sound alerts are enabled!";

        document.getElementById("enableSoundButton").textContent =
            "🔔 Sound Alerts Enabled";

        playSoundAlert();

    } catch (error) {

        console.error(error);

        document.getElementById("soundStatus").textContent =
            "Unable to enable sound.";

    }
}


// ==========================================
// 4. SOUND FUNCTION
// ==========================================

function playSoundAlert() {

    if (!soundEnabled || !audioContext) return;

    if (audioContext.state !== "running") return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.value = 800;

    const now = audioContext.currentTime;

    gain.gain.setValueAtTime(0.2, now);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + 0.5
    );

    oscillator.start(now);
    oscillator.stop(now + 0.5);
}


// ==========================================
// 5. GET SERVING TOKEN
// ==========================================

function getServingToken() {

    return Number(
        localStorage.getItem(SERVING_TOKEN_KEY)
    ) || 25;

}


// ==========================================
// 6. GET PATIENTS
// ==========================================

function getPatients() {

    try {

        return JSON.parse(
            localStorage.getItem(PATIENTS_KEY) || "[]"
        );

    } catch (error) {

        console.error("Patient storage error:", error);
        return [];

    }

}


// ==========================================
// 7. GENERATE TOKEN
// ==========================================

function generateToken(event) {

    event.preventDefault();

    const hospital =
        document.getElementById("hospital").value;

    const patientName =
        document.getElementById("patientName").value.trim();

    const department =
        document.getElementById("department").value;


    // Validate patient information

    if (!hospital || !patientName || !department) {

        alert("Please fill all patient details.");

        return;

    }


    // Get latest token

    tokenCounter = Math.max(
        tokenCounter,
        Number(localStorage.getItem(LAST_TOKEN_KEY)) || 24
    );


    // Generate next token

    tokenCounter++;

    bookedToken = tokenCounter;

    localStorage.setItem(
        LAST_TOKEN_KEY,
        String(tokenCounter)
    );


    // Get current serving token

    const servingToken = getServingToken();


    // Calculate waiting patients

    const waitingPatients = Math.max(
        0,
        bookedToken - servingToken - 1
    );


    // Calculate estimated waiting time

    const waitingTime =
        Math.max(0, bookedToken - servingToken) * 10;


    // Save patient information

    const patients = getPatients();

    const patient = {
        name: patientName,
        hospital: hospital,
        department: department,
        token: bookedToken,
        date: new Date().toLocaleString()
    };

    patients.push(patient);

    localStorage.setItem(
        PATIENTS_KEY,
        JSON.stringify(patients)
    );


    // Remember this patient's token in this tab

    sessionStorage.setItem(
        "myPatientToken",
        JSON.stringify(patient)
    );


    // Display token details

    updatePatientDisplay(
        hospital,
        bookedToken,
        waitingTime,
        servingToken,
        waitingPatients
    );


    // Display notification

    const notification =
        document.getElementById("notification");

    if (bookedToken <= servingToken) {

        notification.textContent =
            "It is your turn, please go to the counter.";

        previousTurnState = true;

    } else {

        notification.textContent =
            "Token booked successfully for " +
            patientName + " in " + department;

        previousTurnState = false;

    }


    // Play booking sound

    playSoundAlert();


    // Clear registration fields

    document.getElementById("patientForm").reset();

}


// ==========================================
// 8. UPDATE DISPLAY
// ==========================================

function updatePatientDisplay(
    hospital,
    token,
    waitingTime,
    servingToken,
    waitingPatients
) {

    document.getElementById("hospitalDisplay").textContent =
        hospital;

    document.getElementById("tokenNumber").textContent =
        token;

    document.getElementById("waitingTime").textContent =
        waitingTime + " minutes";

    document.getElementById("servingToken").textContent =
        servingToken;

    document.getElementById("waitingPatients").textContent =
        waitingPatients;

}


// ==========================================
// 9. CHECK PATIENT TURN
// ==========================================

function checkPatientTurn() {

    if (bookedToken === null) return;

    const servingToken = getServingToken();

    const waitingPatients = Math.max(
        0,
        bookedToken - servingToken - 1
    );

    const waitingTime =
        Math.max(0, bookedToken - servingToken) * 10;


    document.getElementById("servingToken").textContent =
        servingToken;

    document.getElementById("waitingPatients").textContent =
        waitingPatients;

    document.getElementById("waitingTime").textContent =
        waitingTime + " minutes";


    if (bookedToken <= servingToken) {

        document.getElementById("notification").textContent =
            "It is your turn, please go to the counter.";

        if (!previousTurnState) {
            playSoundAlert();
        }

        previousTurnState = true;

    } else {

        document.getElementById("notification").textContent =
            "Please wait. Your token number is " + bookedToken;

        previousTurnState = false;

    }

}


// ==========================================
// 10. ADMIN DASHBOARD CONNECTION
// ==========================================

window.addEventListener("storage", function(event) {

    if (
        event.key === SERVING_TOKEN_KEY ||
        event.key === LAST_TOKEN_KEY
    ) {

        tokenCounter = Math.max(
            24,
            Number(localStorage.getItem(LAST_TOKEN_KEY)) || 24
        );

        checkPatientTurn();

    }

});


// ==========================================
// 11. RESTORE PATIENT TOKEN
// ==========================================

function restorePatient() {

    const savedPatient =
        sessionStorage.getItem("myPatientToken");

    if (!savedPatient) return;

    try {

        const patient = JSON.parse(savedPatient);

        bookedToken = Number(patient.token);

        const servingToken = getServingToken();

        const waitingPatients = Math.max(
            0,
            bookedToken - servingToken - 1
        );

        const waitingTime =
            Math.max(0, bookedToken - servingToken) * 10;

        updatePatientDisplay(
            patient.hospital,
            bookedToken,
            waitingTime,
            servingToken,
            waitingPatients
        );

        checkPatientTurn();

    } catch (error) {

        console.error("Restore error:", error);

    }

}


// ==========================================
// 12. PAGE INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", function() {


    // Connect patient registration form

    const patientForm =
        document.getElementById("patientForm");

    patientForm.addEventListener(
        "submit",
        generateToken
    );


    // Connect sound button

    const soundButton =
        document.getElementById("enableSoundButton");

    soundButton.addEventListener(
        "click",
        enablesSound
    );


    // Display serving token

    document.getElementById("servingToken").textContent =
        getServingToken();


    // Restore existing registration

    restorePatient();

});