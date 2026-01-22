const firebaseConfig = {
  apiKey: "AIzaSyCFKtkAroHFhcHRyWqu3gDGrw982VjnuHs",
  authDomain: "minichatt-52407.firebaseapp.com",
  projectId: "minichatt-52407",
  storageBucket: "minichatt-52407.firebasestorage.app",
  messagingSenderId: "1089547163866",
  appId: "1:1089547163866:web:71e1d81dfb717ab2e0ede3",
  measurementId: "G-B8NF9QJ552"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

let currentRoom = "";

async function createRoom() {
  const room = document.getElementById("room").value;
  const password = document.getElementById("password").value;

  if (!room || !password) {
    alert("Enter room + password");
    return;
  }

  // Create room
  await db.collection("rooms").doc(room).set({
    password: password
  });

  alert("Room created!");
}

async function joinRoom() {
  const room = document.getElementById("room").value;
  const password = document.getElementById("password").value;

  if (!room || !password) {
    alert("Enter room + password");
    return;
  }

  // Check if room exists
  const roomDoc = await db.collection("rooms").doc(room).get();

  if (!roomDoc.exists) {
    alert("Room not found!");
    return;
  }

  // Check password
  if (roomDoc.data().password !== password) {
    alert("Wrong password!");
    return;
  }

  currentRoom = room;
  document.getElementById("room-name").innerText = "Room: " + room;

  // Show messages
  db.collection("messages")
    .where("room", "==", room)
    .orderBy("time")
    .onSnapshot((snapshot) => {
      const messagesDiv = document.getElementById("messages");
      messagesDiv.innerHTML = "";

      snapshot.forEach((doc) => {
        const m = doc.data();
        const div = document.createElement("div");
        div.innerHTML = `<b>${m.user}</b>: ${m.text}`;
        messagesDiv.appendChild(div);
      });
    });

  alert("Joined room!");
}

async function sendMessage() {
  if (!currentRoom) {
    alert("Join a room first");
    return;
  }

  const username = document.getElementById("username").value || "Anonymous";
  const text = document.getElementById("message").value;

  if (!text) return;

  await db.collection("messages").add({
    room: currentRoom,
    user: username,
    text: text,
    time: Date.now()
  });

  document.getElementById("message").value = "";
}