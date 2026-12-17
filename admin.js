// SMART QUEUE ASSISTANT
// ADMIN DASHBOARD


// UPDATE SERVING TOKEN
function updateServingToken() {

    const input = document.getElementById("currentTokenInput");
    const newToken = Number(input.value);

    if (
        input.value === "" ||
        !Number.isInteger(newToken) ||
        newToken < 0
    ) {
        alert("Enter a valid token number!");
        return;
    }

    localStorage.setItem("currentServingToken", newToken);

    document.getElementById("currentTokenDisplay").innerText =
        "Currently Serving Token: " + newToken;

    document.getElementById("adminStatus").innerText =
        "Queue updated successfully!";

    alert("Serving Token Updated Successfully!");
}


// DISPLAY PATIENTS
function displayPatients() {

    const patients =
        JSON.parse(localStorage.getItem("patients")) || [];

    document.getElementById("patientCount").innerText =
        "Total Patients: " + patients.length;

    showPatients(patients);
}


// SEARCH PATIENTS BY NAME OR TOKEN
function searchPatients() {

    const searchValue =
        document.getElementById("searchPatient").value
        .trim()
        .toLowerCase();

    const patients =
        JSON.parse(localStorage.getItem("patients")) || [];

    const filteredPatients = patients.filter(function(patient) {

        return (
            patient.name.toLowerCase().includes(searchValue) ||
            String(patient.token).includes(searchValue)
        );

    });

    showPatients(filteredPatients);
}


// SHOW PATIENT DETAILS
function showPatients(patients) {

    const patientList = document.getElementById("patientList");

    patientList.innerHTML = "";

    if (patients.length === 0) {
        patientList.innerText = "No matching patients found.";
        return;
    }

    patients.forEach(function(patient) {

        const card = document.createElement("div");

        card.style.border = "1px solid #b9cfe2";
        card.style.padding = "15px";
        card.style.margin = "10px 0";
        card.style.borderRadius = "10px";
        card.style.background = "#f0f7ff";

        const name = document.createElement("p");
        name.textContent = "Patient Name: " + patient.name;

        const token = document.createElement("p");
        token.textContent = "Token Number: " + patient.token;

        const department = document.createElement("p");
        department.textContent = "Department: " + patient.department;

        const hospital = document.createElement("p");
        hospital.textContent = "Hospital: " + patient.hospital;

        card.appendChild(name);
        card.appendChild(token);
        card.appendChild(department);
        card.appendChild(hospital);

        patientList.appendChild(card);

    });
}


// LOAD DASHBOARD
window.addEventListener("DOMContentLoaded", function() {

    displayPatients();

    const savedToken =
        localStorage.getItem("currentServingToken");

    if (savedToken !== null) {

        document.getElementById("currentTokenInput").value =
            savedToken;

        document.getElementById("currentTokenDisplay").innerText =
            "Currently Serving Token: " + savedToken;
    }

});


// AUTOMATICALLY UPDATE PATIENT LIST
window.addEventListener("storage", function(event) {

    if (event.key === "patients") {

        displayPatients();
    }

});