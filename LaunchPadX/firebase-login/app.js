// Import Firebase modules from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// ----------------- Firebase Config -----------------
const firebaseConfig = {
  apiKey: "AIzaSyAXfXuHwKyQKYzFfLJUwXPMZbfTkZtrnmo",
  authDomain: "launchpadx.firebaseapp.com",
  projectId: "launchpadx",
  storageBucket: "launchpadx.firebasestorage.app",
  messagingSenderId: "355939121378",
  appId: "1:355939121378:web:484692b0371460389606bb",
  measurementId: "G-B7CQCKE4Z3"
};

// ----------------- Initialize Firebase -----------------
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ----------------- Register User -----------------
export async function registerUser(event) {
  event.preventDefault();

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!firstName || !lastName || !email || !password) {
    alert("Please fill out all fields.");
    return;
  }

  try {
    // Check if email already exists in Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create Firestore document
    await setDoc(doc(db, "users", user.uid), {
      firstName,
      lastName,
      email,
      createdAt: new Date()
    });

    alert("Registration successful!");
    window.location.href = "index.html";
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      alert("Email already registered. Please login.");
    } else if (error.code === "permission-denied") {
      alert("Cannot write to database: check Firestore rules.");
    } else {
      alert(error.message);
    }
  }
}

// ----------------- Login User -----------------
export async function loginUser(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    alert("Please enter email and password.");
    return;
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "dashboard.html";
  } catch (error) {
    alert(error.message);
  }
}

// ----------------- Show User Info on Dashboard -----------------
onAuthStateChanged(auth, async (user) => {
  if (user && document.getElementById("userInfo")) {
    try {
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        document.getElementById("userInfo").innerHTML =
          `<p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
           <p><strong>Email:</strong> ${data.email}</p>`;

        const welcomeMsg = document.getElementById("welcomeMsg");
        if (welcomeMsg) welcomeMsg.textContent = `Welcome, ${data.firstName}!`;
      } else {
        document.getElementById("userInfo").innerHTML = `<p>No user data found.</p>`;
      }
    } catch (error) {
      alert("Error fetching user data: " + error.message);
    }
  } else if (!user && window.location.pathname.includes("dashboard.html")) {
    window.location.href = "index.html";
  }
});

// ----------------- Logout User -----------------
export async function logoutUser() {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (error) {
    alert("Error logging out: " + error.message);
  }
}
