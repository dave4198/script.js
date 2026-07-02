const firebaseConfig = {
    apiKey: "AIzaSyCOBh594opz-vd1YlcyfZaz6HBxgLDxAlA",
    authDomain: "pastel-fan-site.firebaseapp.com",
    projectId: "pastel-fan-site",
    storageBucket: "pastel-fan-site.appspot.com",
    messagingSenderId: "287567710603",
    appId: "1:287567710603:web:efa79fe707ffbf5ed7078"
};

// Firebase 초기화
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

let currentCategory = "all";
let isAdmin = false;

// ======================
// 업로드
// ======================
document.getElementById("photoInput").addEventListener("change", function (event) {
    const files = event.target.files;

    for (let file of files) {
        const reader = new FileReader();

        reader.onload = function (e) {
            db.collection("images").add({
                src: e.target.result,
                category: currentCategory,
                createdAt: Date.now()
            }).then(() => {
                loadImages();
            });
        };

        reader.readAsDataURL(file);
    }
});

// ======================
// 이미지 불러오기
// ======================
function loadImages() {
    const gallery = document.getElementById("gallery");
    gallery.innerHTML = "";

    db.collection("images")
        .orderBy("createdAt", "desc")
        .get()
        .then(snapshot => {
            snapshot.forEach(doc => {
                const data = doc.data();

                if (currentCategory !== "all" && data.category !== currentCategory) {
                    return;
                }

                const wrapper = document.createElement("div");
                wrapper.style.position = "relative";
                wrapper.style.display = "inline-block";

                const img = document.createElement("img");
                img.src = data.src;
                img.style.width = "350px";
                img.style.height = "350px";
                img.style.objectFit = "cover";
                img.style.borderRadius = "15px";

                wrapper.appendChild(img);

                // 관리자 삭제
                if (isAdmin) {
                    const btn = document.createElement("button");
                    btn.innerText = "X";

                    btn.style.position = "absolute";
                    btn.style.top = "5px";
                    btn.style.right = "5px";
                    btn.style.background = "red";
                    btn.style.color = "white";

                    btn.onclick = function () {
                        db.collection("images").doc(doc.id).delete();
                        loadImages();
                    };

                    wrapper.appendChild(btn);
                }

                gallery.appendChild(wrapper);
            });
        });
}

// ======================
// 관리자 로그인
// ======================
function adminLogin() {
    const pw = prompt("관리자 비밀번호");

    if (pw === "rudfo0099!") {
        isAdmin = true;
        alert("관리자 ON");
        loadImages();
    } else {
        alert("비밀번호 틀림");
    }
}

// ======================
// 카테고리
// ======================
function setCategory(cat) {
    currentCategory = cat;
    loadImages();
}

// 처음 실행
loadImages();