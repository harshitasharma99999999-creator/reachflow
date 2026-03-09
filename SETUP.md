# ReachFlow — Setup & Deployment Guide

## Prerequisites

- Node.js 18+
- A Firebase project (free Spark plan is fine to start)
- (Optional) An SMTP provider for email (Gmail, SendGrid, Mailgun, etc.)
- (Optional) A Meta WhatsApp Business account for WhatsApp campaigns

---

## 1. Firebase Setup

### Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → name it (e.g., `reachflow`)
3. Disable Google Analytics if not needed → **Create project**

### Enable Firebase services

**Authentication:**
1. Console → Authentication → Get started
2. Sign-in method → Enable **Email/Password**
3. Sign-in method → Enable **Google**

**Firestore:**
1. Console → Firestore Database → Create database
2. Start in **Production mode**
3. Choose a region close to your users

**Firestore Security Rules** (paste in Rules tab):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Get Firebase credentials

**Client SDK:**
1. Console → Project Settings → General → Your apps → Add web app
2. Copy the `firebaseConfig` values

**Admin SDK (for API routes):**
1. Console → Project Settings → Service accounts
2. Generate new private key → download JSON
3. Extract `project_id`, `client_email`, `private_key`

---

## 2. Local Development

```bash
# Clone / navigate to project
cd reachflow

# Install dependencies
npm install

# Copy env file
cp .env.local.example .env.local

# Fill in your Firebase credentials in .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 3. Configure Email (SMTP)

After logging in, go to **Settings → Email / SMTP**.

### Gmail example:
- Host: `smtp.gmail.com`
- Port: `587`
- Username: `you@gmail.com`
- Password: [App Password](https://myaccount.google.com/apppasswords) (not your Gmail password)
- From: `Your Name <you@gmail.com>`

### Other providers:
| Provider | Host | Port |
|----------|------|------|
| SendGrid | `smtp.sendgrid.net` | `587` |
| Mailgun  | `smtp.mailgun.org`  | `587` |
| Amazon SES | `email-smtp.us-east-1.amazonaws.com` | `587` |

---

## 4. Configure WhatsApp

After logging in, go to **Settings → WhatsApp**.

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create a new App → Business type
3. Add **WhatsApp** product
4. Get your **Phone Number ID** and generate a **Permanent Access Token**
5. Add a test phone number or verify a real business number
6. Paste credentials into ReachFlow Settings → WhatsApp

---

## 5. Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (select Hosting + use existing project)
firebase init hosting

# Build Next.js app
npm run build

# Deploy
firebase deploy
```

**For full SSR support**, deploy to Vercel instead:

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

Set environment variables in the Vercel dashboard (same as `.env.local`).

---

## 6. Project Structure

```
reachflow/
├── components/
│   ├── layout/          # Sidebar, DashboardLayout
│   └── ui/              # Button, Card, Input, Modal, Badge, Table, StatCard
├── hooks/
│   ├── useAuth.js       # Firebase Auth context + hook
│   └── useContacts.js   # Contacts CRUD hook
├── lib/
│   ├── firebase.js      # Firebase client init
│   └── firestore.js     # Firestore data access helpers
├── pages/
│   ├── index.js         # Landing page
│   ├── login.js         # Login page
│   ├── signup.js        # Sign-up page
│   ├── dashboard/
│   │   ├── index.js     # Dashboard home
│   │   ├── contacts.js  # Contact manager
│   │   ├── campaigns.js # Campaign builder
│   │   ├── templates.js # Message templates
│   │   ├── analytics.js # Analytics charts
│   │   └── settings.js  # SMTP + WhatsApp settings
│   └── api/
│       └── campaigns/
│           └── launch.js # Campaign send API route
├── services/
│   ├── emailService.js     # Nodemailer email sender
│   └── whatsappService.js  # WhatsApp Cloud API sender
└── styles/
    └── globals.css
```

---

## 7. CSV Import Format

When importing contacts, use a CSV with these headers:

```csv
name,email,phone,tags
Jane Doe,jane@acme.com,+15550001234,"vip,lead"
John Smith,john@corp.com,+15550005678,prospect
```

---

## 8. Template Variables

Use `{{variable}}` syntax in templates:

| Variable | Replaced with |
|----------|---------------|
| `{{name}}` | Contact's name |
| `{{email}}` | Contact's email |
| `{{phone}}` | Contact's phone |
| `{{company}}` | Contact's company (if set) |

---

## Support

For issues, open a GitHub issue or reach out at your-support-email.
