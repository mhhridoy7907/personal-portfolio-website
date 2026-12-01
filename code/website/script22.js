
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
        import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
        import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

        const firebaseConfig = {
            apiKey: "AI*************************5obNk",
            authDomain: "shah*************************.com",
            databaseURL: "http*************************tabase.app",
            projectId: "shah**keya",
            storageBucket: "sha*************************rage.app",
            messagingSenderId: "61**683",
            appId: "1:6*************************f97687ae",
            measurementId: "G**VHE"
        };

        const app = initializeApp(firebaseConfig);
        isSupported().then((ok) => { if (ok) getAnalytics(app); }).catch(() => { });
        const db = getDatabase(app);

        const pubGrid = document.getElementById("pubGrid");
        const pubDetail = document.getElementById("pubDetail");
        const pubDetailImg = document.getElementById("pubDetailImg");
        const pubDetailTitle = document.getElementById("pubDetailTitle");
        const pubDetailBody = document.getElementById("pubDetailBody");
        const pubDetailBack = document.getElementById("pubDetailBack");

        let publicationsCache = {};
        let openedFromList = false;

        function escapeHtml(str) {
            return String(str == null ? "" : str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }

        function renderPublications(items) {
            if (!items.length) {
                pubGrid.innerHTML = '<div class="pub-empty">No publications yet. Check back soon.</div>';
                return;
            }

            pubGrid.innerHTML = items.map((item, idx) => `
        <article class="pub-card" tabindex="0" data-id="${escapeHtml(item.id)}" style="animation-delay:${(idx % 6) * 0.1}s">
            <div class="pub-thumb-wrap">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
            </div>
            <div class="pub-body">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.shortDescription)}</p>
                <span class="pub-read">Read More <i class="fas fa-arrow-right"></i></span>
            </div>
        </article>
    `).join("");

            pubGrid.querySelectorAll(".pub-card").forEach((card) => {
                const open = () => {
                    openedFromList = true;
                    window.location.hash = "pub-" + card.dataset.id;
                };
                card.addEventListener("click", open);
                card.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
            });
        }

        function openDetail(id) {
            const item = publicationsCache[id];
            if (!item) return closeDetail();
            pubDetailImg.src = item.image || "";
            pubDetailImg.alt = item.title || "";
            pubDetailTitle.textContent = item.title || "";
            pubDetailBody.textContent = item.fullDescription || item.shortDescription || "";
            pubDetail.classList.add("open");
            pubDetail.scrollTop = 0;
            document.body.style.overflow = "hidden";
        }

        function closeDetail() {
            pubDetail.classList.remove("open");
            document.body.style.overflow = "";
        }

        function handleHash() {
            const hash = window.location.hash;
            if (hash.startsWith("#pub-")) openDetail(hash.slice(5));
            else closeDetail();
        }

        pubDetailBack.addEventListener("click", () => {
            if (openedFromList) {
                openedFromList = false;
                history.back();
            } else {
                window.location.hash = "articles";
            }
        });

        window.addEventListener("hashchange", handleHash);

        onValue(ref(db, "publications"), (snapshot) => {
            const data = snapshot.val();
            publicationsCache = {};
            const items = [];

            if (data) {
                Object.keys(data).forEach((id) => {
                    const pub = { ...data[id], id };
                    publicationsCache[id] = pub;
                    items.push(pub);
                });
                items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            }

            renderPublications(items);
            handleHash();
        }, (error) => {
            console.error("Firebase read failed:", error);
            pubGrid.innerHTML = '<div class="pub-error">Unable to load publications right now. Please try again later.</div>';
        });
