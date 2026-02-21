const userNameEl = document.getElementById("user-name");
const userMobileEl = document.getElementById("user-mobile");
const userBalanceEl = document.getElementById("user-balance");
const rechargeBtn = document.getElementById("recharge-btn");

const mobileRechargeBtn = document.getElementById("mobile-recharge");
const sendMoneyBtn = document.getElementById("send-money");
const bankTransferBtn = document.getElementById("bank-transfer");

const navHome = document.getElementById("nav-home");
const navMessage = document.getElementById("nav-message");
const navProfile = document.getElementById("nav-profile");

const transactionHistoryEl = document.createElement("ul");
transactionHistoryEl.style.listStyle="none";
transactionHistoryEl.style.padding="0";
transactionHistoryEl.style.marginTop="10px";
document.body.appendChild(transactionHistoryEl);

auth.onAuthStateChanged(user=>{
    if(!user) window.location.href="login.html";
    else loadUser(user.uid);
});

function loadUser(uid){
    db.collection("users").doc(uid).get()
    .then(doc=>{
        const data = doc.data();
        userNameEl.innerText = data.name || "User";
        userMobileEl.innerText = data.mobile || "+8801XXXXXXXXX";
        userBalanceEl.innerText = (data.balance || 0)+" ৳";
        loadTransactions(uid);
    });
}

// Transaction History
function loadTransactions(uid){
    db.collection("transactions")
      .where("uid","==",uid)
      .orderBy("date","desc")
      .get()
      .then(snapshot=>{
        transactionHistoryEl.innerHTML="";
        snapshot.forEach(doc=>{
            const t = doc.data();
            const li = document.createElement("li");
            let desc = "";
            if(t.type=="recharge") desc = `Recharge: +${t.amount} ৳`;
            else if(t.type=="send") desc = `Sent ${t.amount} ৳ to ${t.toMobile}`;
            else if(t.type=="bank") desc = `Bank Transfer: -${t.amount} ৳`;
            li.innerText = `${desc} - ${new Date(t.date.seconds*1000).toLocaleString()}`;
            transactionHistoryEl.appendChild(li);
        });
    });
}

// Recharge Now
rechargeBtn.addEventListener("click",()=>{
    const amount = parseInt(prompt("Enter amount to recharge:"));
    if(!amount || amount<=0) return alert("Invalid amount");

    const user = auth.currentUser;
    const userRef = db.collection("users").doc(user.uid);

    userRef.get().then(doc=>{
        const newBalance = (doc.data().balance || 0) + amount;
        userRef.update({balance:newBalance});
        userBalanceEl.innerText = newBalance+" ৳";

        db.collection("transactions").add({
            uid: user.uid,
            type: "recharge",
            amount: amount,
            date: new Date()
        });
        loadTransactions(user.uid);
        alert("Recharge Successful!");
    });
});

// Send Money
sendMoneyBtn.addEventListener("click", async ()=>{
    const recipientMobile = prompt("Enter recipient mobile:");
    const amount = parseInt(prompt("Enter amount to send:"));
    if(!recipientMobile || !amount || amount<=0) return alert("Invalid input");

    const user = auth.currentUser;
    const senderRef = db.collection("users").doc(user.uid);
    const recipientQuery = await db.collection("users").where("mobile","==",recipientMobile).get();

    if(recipientQuery.empty) return alert("Recipient not found!");
    const recipientDoc = recipientQuery.docs[0];
    const recipientId = recipientDoc.id;
    const recipientRef = db.collection("users").doc(recipientId);

    senderRef.get().then(senderDoc=>{
        const senderBalance = senderDoc.data().balance || 0;
        if(senderBalance < amount) return alert("Insufficient balance");

        senderRef.update({balance: senderBalance - amount});
        recipientRef.update({balance: (recipientDoc.data().balance || 0) + amount});

        db.collection("transactions").add({
            uid: user.uid,
            type: "send",
            amount: amount,
            to: recipientId,
            toMobile: recipientMobile,
            date: new Date()
        });

        loadUser(user.uid);
        alert("Money sent successfully!");
    });
});

// Bank Transfer
bankTransferBtn.addEventListener("click",()=>{
    const amount = parseInt(prompt("Enter amount to transfer to bank:"));
    if(!amount || amount<=0) return alert("Invalid amount");

    const user = auth.currentUser;
    const userRef = db.collection("users").doc(user.uid);

    userRef.get().then(doc=>{
        const balance = doc.data().balance || 0;
        if(balance < amount) return alert("Insufficient balance");
        userRef.update({balance: balance - amount});
        db.collection("transactions").add({
            uid: user.uid,
            type: "bank",
            amount: amount,
            date: new Date()
        });
        loadUser(user.uid);
        alert("Bank transfer successful!");
    });
});

// Bottom Nav
navHome.addEventListener("click",()=>alert("Home clicked"));
navMessage.addEventListener("click",()=>alert("Message clicked"));
navProfile.addEventListener("click",()=>alert("Profile clicked"));