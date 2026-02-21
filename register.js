const submitBtn = document.getElementById("submit-btn");

submitBtn.addEventListener("click",()=>{
    const name = document.getElementById("name").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const password = document.getElementById("password").value.trim();

    if(!name || !mobile || !password) return alert("All fields are required");

    const user = auth.currentUser;
    if(!user){
        alert("User not logged in");
        window.location.href="login.html";
        return;
    }

    db.collection("users").doc(user.uid).set({
        name: name,
        mobile: mobile,
        password: password,
        balance: 0,
        role: "user",
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },{merge:true})
    .then(()=>window.location.href="home.html")
    .catch(err=>alert(err.message));
});