<div align="center">

# 🎓 Shahnaz Jasmeen Keya — Portfolio Website

**Personal academic portfolio of a Lecturer (English), educator and researcher.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-shahnaz--keya.web.app-0284c7?style=for-the-badge&logo=firebase&logoColor=white)](https://shahnaz-keya.web.app/)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Apps Script](https://img.shields.io/badge/Apps%20Script-4285F4?style=flat-square&logo=google&logoColor=white)

</div>

---

## 🔗 Live Link

👉 **https://shahnaz-keya.web.app/**

## ✨ Features

### 🌐 Public Website
| Feature | Description |
|---------|-------------|
| 🎨 Modern UI | Clean, professional sky blue design |
| 📱 Responsive | Works on phone, tablet and desktop |
| 🍔 Smart Navigation | Mobile menu, active section highlight, back to top button |
| ⌨️ Animations | Typing effect, scroll reveal, loading screen and skeleton cards |
| 📚 Live Publications | Updates in real time from Firebase |
| 📖 Detail View | Full write-up with its own shareable link |
| ♿ Accessibility | Keyboard-friendly publication cards and reduced motion support |

### 🛠️ Admin Panel
| Feature | Description |
|---------|-------------|
| 🔑 Sign In | Email and password login with show/hide password |
| ➕ Manage | Add, edit and delete publications |
| 🔍 Search | Find publications by title |
| 🖼️ Preview | See the image before saving |
| 🔔 Notifications | Success and error messages, delete confirmation |

### 📩 Contact System
| Feature | Description |
|---------|-------------|
| 📊 Storage | Every valid message is saved to Google Sheets |
| 📧 Owner Alert | Email notification with one-click reply |
| ✅ Auto Reply | Confirmation email to the visitor |
| 🏷️ Status Tracking | Sheet shows whether the owner email was sent |

---

## 🔒 Security

| Layer | Protection |
|-------|------------|
| Authentication | Admin sign in is verified by Firebase Authentication |
| Database Access | Public read, admin-only write through Database Rules *(setup required)* |
| Brute Force Slowdown | Wait of 2s, 4s, 8s and 16s after wrong passwords |
| Temporary Lockout | 5 failed attempts lock the form for 15 minutes, doubling up to 24 hours |
| XSS Protection | Publication data and email content are escaped before display |
| Formula Injection | Form values are neutralised before being written to the Sheet |
| Input Validation | Required fields, email format check and length limits on the server |
| Spam Trap | Hidden honeypot field filters simple bots |
| Safe Auto Reply | Visitor's submitted text is not echoed back in the confirmation email |
| Safe Writes | Script lock prevents simultaneous submissions from colliding |
| Search Privacy | Admin page asks search engines not to index it (`noindex`) |
| HTTPS | Firebase Hosting serves the site over an encrypted connection |

### 🔁 How Login Protection Works

```
Wrong password  →  wait 2s → 4s → 8s → 16s
5th failure     →  locked 15 min → 30 min → 1 hr → ... → max 24 hr
Correct login   →  counter reset
```

### ✅ Security Checklist

- [ ] Publish the Database Rules with your admin UID
- [ ] Disable new user sign-up
- [ ] Use a long, unique admin password
- [ ] Add Firebase App Check (requires extra code) before enforcing it

### ⚠️ Known Limitations

- The login lockout is stored in the browser. Clearing browser data, using a private window or calling the Firebase API directly bypasses it. Server-side protection depends on Firebase settings.
- The contact form has no CAPTCHA or rate limit, so the honeypot will not stop targeted spam.
- The Firebase web config is public by design. Data is protected by Database Rules, not by hiding the config.

---

## 🛠️ Tech Stack

| Part | Technology |
|------|------------|
| Frontend | HTML, CSS, JavaScript |
| Database | Firebase Realtime Database |
| Authentication | Firebase Authentication |
| Hosting | Firebase Hosting |
| Contact Backend | Google Apps Script + Google Sheets |

## 📁 Project Structure

```
├── index.html    # Public website
├── admin.html    # Publications admin panel
├── Code.gs       # Google Apps Script backend
└── README.md
```

## 🚀 Getting Started

### 1. Clone and run locally

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
python -m http.server 5500
```

Open `http://localhost:5500`

### 2. Firebase setup
1. Create a Firebase project.
2. Enable **Authentication → Email/Password** and add the admin user.
3. Disable new user sign-up under **Authentication → Settings → User actions**.
4. Create a **Realtime Database**.
5. Replace `firebaseConfig` in `index.html` and `admin.html`.
6. Set the database rules:

```json
{
  "rules": {
    "publications": {
      ".read": true,
      ".write": "auth != null && auth.uid === '*****ADMIN_UID'"
    }
  }
}
```

### 3. Contact form setup
1. Create a Google Sheet and open **Extensions → Apps Script**.
2. Paste `Code.gs` and set `OWNER_EMAIL`.
3. Run `testSetup` once and allow permissions.
4. **Deploy → New deployment → Web app** (Execute as: **Me**, Access: **Anyone**).
5. Put the `/exec` URL into `scriptURL` in `index.html`.

### 4. Deploy

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

> During `firebase init`, do not overwrite your existing `index.html`.

## 📬 Contact

- 🌐 Website: [shahnaz-keya.web.app](https://shahnaz-keya.web.app/)
- 📧 Email: shahnazkeya@gmail.com
- 💼 LinkedIn: [Shahnaz Keya](https://www.linkedin.com/in/shahnaz-keya-a8aaa7269/)
- 📘 Facebook: [Shahnaz Keya](https://www.facebook.com/shahnazkeya.keyamony)

---

<div align="center">

© 2026 Shahnaz Jasmeen Keya. All Rights Reserved.

</div>
