
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
        import { getAnalytics, isSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
        import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
        import { getDatabase, ref, onValue, push, set, update, remove } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

        const firebaseConfig = {
            apiKey: "AI*************************5obNk",
            authDomain: "sh*************************.com",
            databaseURL: "https://s*************************abase.app",
            projectId: "sha*************************eya",
            storageBucket: "shahna*************************rage.app",
            messagingSenderId: "61*************************683",
            appId: "1:61649*************************87ae",
            measurementId: "G-*************************MXVHE"
        };

        const app = initializeApp(firebaseConfig);
        isSupported().then((ok) => { if (ok) getAnalytics(app); }).catch(() => { });
        const auth = getAuth(app);
        const db = getDatabase(app);

        const $ = (id) => document.getElementById(id);
        const pubForm = $("pubForm"), pubList = $("pubList"), saveBtn = $("saveBtn");
        const fTitle = $("fTitle"), fShortDesc = $("fShortDesc"), fFullDesc = $("fFullDesc"), fImage = $("fImage");

        let editingId = null;
        let items = [];
        let toastTimer;

        function toast(message, isError = false) {
            clearTimeout(toastTimer);
            $("toast").textContent = message;
            $("toast").className = "toast show" + (isError ? " error" : "");
            toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500);
        }

        function escapeHtml(str) {
            return String(str == null ? "" : str)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }

        onAuthStateChanged(auth, (user) => {
            $("loginScreen").hidden = !!user;
            $("panel").hidden = !user;
            $("logoutBtn").hidden = !user;
        });

        const MAX_TRIES = 5;                       
        const DELAYS = [2, 4, 8, 16];               
        const FIRST_LOCK = 15 * 60 * 1000;          
        const MAX_LOCK = 24 * 60 * 60 * 1000;       
        const GUARD_KEY = "adminLoginGuard";

        let memoryGuard = { fails: 0, locks: 0, until: 0 };
        let loggingIn = false;

        function readGuard() {
            try {
                const saved = JSON.parse(localStorage.getItem(GUARD_KEY));
                return { ...(saved || { fails: 0, locks: 0, until: 0 }) };
            } catch {
                return { ...memoryGuard };
            }
        }

        function writeGuard(guard) {
            memoryGuard = { ...guard };
            try { localStorage.setItem(GUARD_KEY, JSON.stringify(guard)); } catch { }
        }

        function nextGuard(old) {
            const guard = { ...old, fails: old.fails + 1 };
            if (guard.fails >= MAX_TRIES) {
                guard.locks += 1;
                guard.fails = 0;
                guard.until = Date.now() + Math.min(FIRST_LOCK * 2 ** (guard.locks - 1), MAX_LOCK);
            } else {
                guard.until = Date.now() + DELAYS[guard.fails - 1] * 1000;
            }
            return guard;
        }

        function formatTime(ms) {
            const total = Math.ceil(ms / 1000);
            const h = Math.floor(total / 3600);
            const m = Math.floor((total % 3600) / 60);
            const sec = total % 60;
            if (h) return `${h}h ${m}m ${sec}s`;
            return m ? `${m}m ${sec}s` : `${sec}s`;
        }

        function updateLoginUI() {
            if (loggingIn) return;
            const guard = readGuard();
            const left = guard.until - Date.now();
            const waiting = left > 0;
            const locked = waiting && guard.fails === 0;

            ["loginEmail", "loginPassword", "eyeBtn"].forEach((id) => { $(id).disabled = locked; });
            $("loginBtn").disabled = waiting;
            $("loginBtn").textContent = waiting ? `Wait ${formatTime(left)}` : "Sign In";

            if (locked) {
                $("loginPassword").value = "";
                $("loginError").textContent = `Too many wrong attempts. Locked for ${formatTime(left)}.`;
            } else if (guard.fails > 0) {
                $("loginError").textContent = `Sign in failed. ${MAX_TRIES - guard.fails} attempt(s) left.`;
            } else if ($("loginError").textContent.startsWith("Too many")) {
                $("loginError").textContent = "";
            }
        }

        $("loginForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            const before = readGuard();
            if (loggingIn || before.until > Date.now()) return updateLoginUI();

            writeGuard(nextGuard(before));
            loggingIn = true;
            $("loginError").textContent = "";
            $("loginBtn").disabled = true;
            $("loginBtn").textContent = "Signing in...";

            let otherError = "";
            try {
                await signInWithEmailAndPassword(auth, $("loginEmail").value.trim(), $("loginPassword").value);
                writeGuard({ fails: 0, locks: 0, until: 0 });
                $("loginPassword").value = "";
            } catch (err) {
                console.error(err);
                const wrong = ["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found",
                    "auth/invalid-email", "auth/invalid-login-credentials"];
                if (err.code === "auth/too-many-requests") {
                    writeGuard({ fails: 0, locks: before.locks + 1, until: Date.now() + FIRST_LOCK });
                } else if (!wrong.includes(err.code)) {
                    writeGuard(before);            
                    otherError = "Could not sign in. Check your internet and try again.";
                }
            } finally {
                loggingIn = false;
                updateLoginUI();
                if (otherError) $("loginError").textContent = otherError;
            }
        });

        setInterval(updateLoginUI, 500);
        updateLoginUI();

        $("eyeBtn").addEventListener("click", () => {
            const show = $("loginPassword").type === "password";
            $("loginPassword").type = show ? "text" : "password";
            $("eyeBtn").innerHTML = `<i class="fas fa-eye${show ? "-slash" : ""}"></i>`;
        });

        $("logoutBtn").addEventListener("click", () => {
            resetForm();
            signOut(auth);
        });

        // ---------- FORM ----------
        function showPreview() {
            const url = fImage.value.trim();
            const box = $("preview");
            if (!url) {
                box.textContent = "Image preview";
                return;
            }
            const img = new Image();
            img.alt = "Preview";
            img.onerror = () => { box.textContent = "Image load hocche na. Direct image link din."; };
            img.src = url;
            box.replaceChildren(img);
        }

        function updateCount() {
            $("shortCount").textContent = `(${fShortDesc.value.length} letters)`;
        }

        fImage.addEventListener("input", showPreview);
        fShortDesc.addEventListener("input", updateCount);

        function setSaveLabel() {
            saveBtn.innerHTML = `<i class="fas fa-save"></i> ${editingId ? "Update" : "Save"} Publication`;
            $("formTitle").textContent = editingId ? "Edit Publication" : "Add Publication";
            $("cancelEditBtn").hidden = !editingId;
        }

        function resetForm() {
            editingId = null;
            pubForm.reset();
            showPreview();
            updateCount();
            setSaveLabel();
            renderList();
        }

        $("cancelEditBtn").addEventListener("click", resetForm);

        pubForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const payload = {
                title: fTitle.value.trim(),
                shortDescription: fShortDesc.value.trim(),
                fullDescription: fFullDesc.value.trim(),
                image: fImage.value.trim()
            };

            if (!payload.title || !payload.shortDescription || !payload.image) {
                toast("Please fill in Short Title, Short Description, and Image URL.", true);
                return;
            }

            saveBtn.disabled = true;
            saveBtn.textContent = "Saving...";
            try {
                if (editingId) {
                    await update(ref(db, "publications/" + editingId), payload);
                    toast("✅ Publication updated successfully.");
                } else {
                    await set(push(ref(db, "publications")), { ...payload, createdAt: Date.now() });
                    toast("✅ Publication added successfully.");
                }
                resetForm();
            } catch (err) {
                console.error(err);
                toast("Something went wrong. Please try again.", true);
                setSaveLabel();
            } finally {
                saveBtn.disabled = false;
            }
        });

        // ---------- LIST ----------
        function renderList() {
            const q = $("search").value.trim().toLowerCase();
            const shown = items.filter((i) => String(i.title || "").toLowerCase().includes(q));
            $("pubCount").textContent = items.length;

            if (!shown.length) {
                pubList.innerHTML = `<div class="empty-row">${items.length ? "No matching publication." : "No publications yet. Add your first one."}</div>`;
                return;
            }

            pubList.innerHTML = shown.map((item) => `
        <div class="pub-row ${item.id === editingId ? "editing" : ""}">
            <img src="${escapeHtml(item.image)}" alt="">
            <div class="info">
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.shortDescription)}</p>
                <small>${item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-GB") : ""}</small>
            </div>
            <div class="row-actions">
                <a class="icon-btn" href="https://shahnaz-keya.web.app/#pub-${escapeHtml(item.id)}" target="_blank" title="View"><i class="fas fa-eye"></i></a>
                <button class="icon-btn" data-action="edit" data-id="${escapeHtml(item.id)}" title="Edit"><i class="fas fa-pen"></i></button>
                <button class="icon-btn delete" data-action="delete" data-id="${escapeHtml(item.id)}" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
        </div>
    `).join("");
        }

        $("search").addEventListener("input", renderList);

        pubList.addEventListener("click", async (e) => {
            const btn = e.target.closest("button[data-action]");
            if (!btn) return;
            const item = items.find((i) => i.id === btn.dataset.id);
            if (!item) return;

            if (btn.dataset.action === "edit") {
                editingId = item.id;
                fTitle.value = item.title || "";
                fShortDesc.value = item.shortDescription || "";
                fFullDesc.value = item.fullDescription || "";
                fImage.value = item.image || "";
                showPreview();
                updateCount();
                setSaveLabel();
                renderList();
                pubForm.scrollIntoView({ behavior: "smooth", block: "start" });
                window.setTimeout(() => fTitle.focus({ preventScroll: true }), 400);
                return;
            }

            if (!confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
            try {
                await remove(ref(db, "publications/" + item.id));
                if (editingId === item.id) resetForm();
                toast("🗑️ Publication deleted.");
            } catch (err) {
                console.error(err);
                toast("Failed to delete publication.", true);
            }
        });

        onValue(ref(db, "publications"), (snapshot) => {
            const data = snapshot.val() || {};
            items = Object.keys(data)
                .map((id) => ({ ...data[id], id }))
                .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            renderList();
        }, (error) => {
            console.error("Firebase read failed:", error);
            pubList.innerHTML = '<div class="empty-row">Unable to load publications.</div>';
        });
 
