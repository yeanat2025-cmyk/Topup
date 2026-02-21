// ================= FIREBASE CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyChMvSGryq73D7gY7yCydUzxufZCKpTsv4",
  authDomain: "my--tsite.firebaseapp.com",
  projectId: "my--tsite",
  storageBucket: "my--tsite.appspot.com",
  messagingSenderId: "796931259954",
  appId: "1:796931259954:web:b93016baea31a70ba7c62b"
};

// ================= INIT =================
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// ================= SERVICES =================
const auth = firebase.auth();
const db = firebase.firestore();