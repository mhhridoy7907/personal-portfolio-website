  const scriptURL = "https://script.g****************************Zfsbeg/exec";

        function hideLoader() {
            document.getElementById("loader").classList.add("hide");
        }
        window.addEventListener("load", () => setTimeout(hideLoader, 600)); 
        setTimeout(hideLoader, 2500);

        const menu = document.getElementById("menu");
        const menuBtn = document.getElementById("menuBtn");

        function setMenu(open) {
            menu.classList.toggle("open", open);
            menuBtn.setAttribute("aria-expanded", open);
            menuBtn.innerHTML = open ? '<i class="fas fa-xmark"></i>' : '<i class="fas fa-bars"></i>';
        }

        menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
        menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
        document.addEventListener("click", (e) => {
            if (!e.target.closest("header")) setMenu(false);
        });

        const sections = document.querySelectorAll("section[id]");
        const navLinks = document.querySelectorAll(".links a");

        function onScroll() {
            document.getElementById("header").classList.toggle("scrolled", window.scrollY > 10);
            document.getElementById("toTop").classList.toggle("show", window.scrollY > 500);

            let current = "home";
            sections.forEach((s) => {
                if (s.getBoundingClientRect().top <= 140) current = s.id;
            });
            if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 5) current = "contact";
            navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
        }

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        if ("IntersectionObserver" in window) {
            document.documentElement.classList.add("js");
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("active");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.05 });
            document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
        }

        const text = "Learning is the rhythm that guides us through life's dance";
        const typing = document.getElementById("typing");
        let i = 0;

        function typingEffect() {
            if (i < text.length) {
                typing.textContent += text.charAt(i++);
                setTimeout(typingEffect, 70);
            }
        }
        typingEffect();

        const form = document.getElementById("msgForm");
        const submitBtn = document.getElementById("submitBtn");
        const formStatus = document.getElementById("formStatus");
        let statusTimer;

        function showStatus(type, message) {
            clearTimeout(statusTimer);
            formStatus.className = "form-status " + type;
            formStatus.textContent = message;
            statusTimer = setTimeout(() => { formStatus.className = "form-status"; }, 6000);
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
            formStatus.className = "form-status";

            try {
                const res = await fetch(scriptURL, { method: "POST", body: new FormData(form) });
                const result = await res.json();
                if (!result.success) throw new Error(result.message);
                showStatus("success", "✅ Message sent successfully!");
                form.reset();
            } catch (err) {
                console.error(err);
                showStatus("error", "❌ Error sending message. Please try again.");
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Message";
            }
        });
