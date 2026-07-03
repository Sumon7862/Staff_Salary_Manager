import { auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

onAuthStateChanged(auth, (user) => {

    if (!user) {
        window.location.href = "login.html";
    }

});

import {
    signOut
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href = "login.html";

});

import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    getDocs,
    query,
    where,
    orderBy,
    doc,
    deleteDoc,
    updateDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

function formatMoney(amount) {
    return Number(amount).toLocaleString("en-BD");
}

function getLocalDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// =========================
// Current Staff
// =========================

let currentStaff = "uzzal";

// =========================
// Elements
// =========================

const tabs = document.querySelectorAll(".tab");
const saveBtn = document.getElementById("saveBtn");

const tableBody = document.getElementById("tableBody");
const totalSell = document.getElementById("totalSell");
const totalSalary = document.getElementById("totalSalary");
const monthFilter = document.getElementById("monthFilter");
const COMMISSION_RATE = 0.15;

// Default Current Month
const today = new Date();

monthFilter.value =
    today.getFullYear() +
    "-" +
    String(today.getMonth() + 1).padStart(2, "0");

document.getElementById("date").value = getLocalDate();

// =========================
// Tab Change
// =========================

tabs.forEach(tab => {

    tab.addEventListener("click", async () => {

        tabs.forEach(btn => btn.classList.remove("active"));

        tab.classList.add("active");

        currentStaff = tab.dataset.staff;

        await loadData();
        await loadDashboard();

    });

});

// =========================
// Dashboard Load
// =========================

async function loadDashboard() {

    const staffs = ["uzzal", "khorshed", "mofijul"];

    const today = getLocalDate();

    const currentMonth = monthFilter.value;

    for (const staff of staffs) {

        let todaySell = 0;

        let monthSell = 0;

        let totalSell = 0;

        let totalSalary = 0;

        const snapshot = await getDocs(collection(db, staff));

        snapshot.forEach((doc) => {

            const data = doc.data();
            totalSell += Number(data.sell);
            totalSalary += Number(data.salary);
            if (data.date === today) {
                todaySell += Number(data.sell);
            }

            if (currentMonth && data.date.startsWith(currentMonth)) {
                monthSell += Number(data.sell);
            }

        });

        document.getElementById(staff + "Today").textContent = formatMoney(todaySell);

        document.getElementById(staff + "Month").textContent = formatMoney(monthSell);

        document.getElementById(staff + "Sell").textContent = formatMoney(totalSell);

        document.getElementById(staff + "Salary").textContent = formatMoney(totalSalary);

    }

}

// =========================
// Save Data
// =========================

saveBtn.addEventListener("click", async () => {


    const sell = Number(document.getElementById("sell").value);

    const date = document.getElementById("date").value;

    if (date == "") {

        alert("Select Date");

        return;

    }

    if (sell <= 0) {

        alert("Enter Sell Amount");

        return;

    }

    const salary = sell * COMMISSION_RATE;

    try {

        const q = query(

            collection(db, currentStaff),

            where("date", "==", date)

        );

        const snapshot = await getDocs(q);

        if (snapshot.empty) {

            await addDoc(collection(db, currentStaff), {

                date,

                sell,

                salary

            });

            alert("New Entry Saved");

        }

        else {

            const document = snapshot.docs[0];

            await updateDoc(doc(db, currentStaff, document.id), {

                sell,

                salary

            });

            alert("Existing Entry Updated");

        }

        document.getElementById("sell").value = "";

        await loadData();
        await loadDashboard();

    }

    catch (err) {

        alert(err.message);

    }

});

// =========================
// Load Data
// =========================

async function loadData() {


    tableBody.innerHTML = "";

    let sellTotal = 0;
    let salaryTotal = 0;

    const selectedMonth = monthFilter.value;

    const q = query(
        collection(db, currentStaff),
        orderBy("date", "desc")
    );

    const snapshot = await getDocs(q);

    snapshot.forEach((document) => {

        const data = document.data();

        // Month Filter
        if (selectedMonth && !data.date.startsWith(selectedMonth)) {
            return;
        }

        sellTotal += Number(data.sell);
        salaryTotal += Number(data.salary);

        const displayDate = data.date.split("-").reverse().join("-");
        tableBody.innerHTML += `
        <tr>
            <td>${displayDate}</td>
            <td>${formatMoney(data.sell)}</td>
            <td>${formatMoney(data.salary)}</td>
            <td>
                <button onclick="editData('${document.id}', ${data.sell})">✏️</button>
                <button onclick="deleteData('${document.id}')">🗑️</button>
            </td>
        </tr>
        `;
    });

    totalSell.textContent = formatMoney(sellTotal);
    totalSalary.textContent = formatMoney(salaryTotal);
}

// =========================
// Delete
// =========================

async function deleteData(id) {

    const ok = confirm("Delete this entry?");

    if (!ok) return;

    await deleteDoc(doc(db, currentStaff, id));

    await loadData();
    await loadDashboard();

}

// =========================
// Edit
// =========================

async function editData(id, oldSell) {

    const newSell = prompt("Enter New Sell Amount", oldSell);

    if (isNaN(newSell) || Number(newSell) <= 0) {

        alert("Invalid Sell Amount");

        return;

    }

    const salary = Number(newSell) * COMMISSION_RATE;

    await updateDoc(doc(db, currentStaff, id), {

        sell: Number(newSell),
        salary: salary

    });

    await loadData();
    await loadDashboard();

}

// =========================
// Global Functions
// =========================

window.editData = editData;
monthFilter.addEventListener("change", async () => {

    await loadData();
    await loadDashboard();

});
window.deleteData = deleteData;

// =========================
// First Load
// =========================


loadData();
loadDashboard();