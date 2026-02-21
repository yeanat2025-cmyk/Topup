const loginBtn = document.getElementById("login-btn");
const googleBtn = document.getElementById("google-btn");

loginBtn.addEventListener("click",()=>{
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    if(!email || !password) return alert("Fill all fields");

    auth.signInWithEmailAndPassword(email,password)
    .then(res=>{
        const user = res.user;
        db.collection("users").doc(user.uid).get()
        .then(doc=>{
            if(doc.exists){
                window.location.href="home.html";
            }else{
                window.location.href="register.html";
            }
        });
    })
    .catch(err=>alert(err.message));
});

googleBtn.addEventListener("click",()=>{
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
    .then(result=>{
        const user = result.user;
        db.collection("users").doc(user.uid).get()
        .then(doc=>{
            if(!doc.exists){
                db.collection("users").doc(user.uid).set({
                    email:user.email,
                    createdAt:firebase.firestore.FieldValue.serverTimestamp()
                });
            }
        }).then(()=>window.location.href="register.html");
    }).catch(err=>alert(err.message));
});