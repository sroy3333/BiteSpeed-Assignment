Identity Reconciliation — Bitespeed Assignment

This project implements an Identity Reconciliation System.
It allows you to identify unique users across different data sources (email/phone) and reconcile them into a single primary contact with secondary linked contacts.

It also supports deleting contacts with safe reassignment of linked data.

🚀 Features

Identify a contact by email and/or phone number.

Automatically:

Creates a new primary contact if no match exists.

Links new entries as secondary contacts to an existing primary.

Demotes duplicate primaries to secondary contacts.

Fetch merged cluster data:

Primary contact ID

All related emails

All related phone numbers

All secondary contact IDs

Delete a contact:

Safely unlinks or removes associated secondary contacts.

Frontend to test reconciliation flow.

Backend built with Express + Sequelize (MySQL).

🛠️ Tech Stack
Backend

Node.js / Express.js

Sequelize ORM

MySQL

TypeScript

Frontend

Vanilla TypeScript

Lite-server (for local development)

HTML/CSS

Project Structure

├── Backend/
│   ├── src/
│   │   ├── config/db.ts           # Database connection
│   │   ├── controllers/           # API controllers
│   │   ├── models/                # Sequelize models
│   │   ├── routes/                # Express routes
│   │   ├── services/              # Business logic (identity reconciliation)
│   │   └── server.ts              # Server entrypoint
│   ├── package.json
│   └── tsconfig.json
│
├── Frontend/
│   ├── src/
│   │   ├── contactAPI.ts          # API integration
│   │   └── main.ts                # UI logic
│   ├── dist/                      # Compiled JS output
│   ├── index.html                 # UI
│   ├── styles.css
│   ├── package.json
│   └── tsconfig.json
│
└── README.md


⚙️ Setup Instructions
1️⃣ Clone the Repository

git clone <repo-url>
cd identity-reconciliation

2️⃣ Setup Backend

Install dependencies
cd Frontend
npm install

Start frontend
npm start
Frontend runs at: http://localhost:3000

🔑 API Endpoints
Identify Contact

POST /api/identify
Content-Type: application/json

{
  "email": "user@example.com",
  "phoneNumber": "1234567890"
}

Response
{
  "contact": {
    "primaryContactId": 1,
    "emails": ["user@example.com", "alt@example.com"],
    "phoneNumbers": ["1234567890"],
    "secondaryContactIds": [2, 3]
  }
}

Delete Contact
DELETE /api/contacts/:id

Response
{ "message": "Contact deleted successfully" }



🖥️ Frontend Usage

Open http://localhost:3000

Enter an email and/or phone number.

Click Identify Contact.

View:

Primary Contact ID

Merged emails & phone numbers

Secondary IDs

Optionally click Delete Contact to remove it.

✅ Requirements Implemented

 Identify API with reconciliation logic.

 Contact model with primary/secondary precedence.

 Prevents duplicates & enforces oldest contact as primary.

 Frontend for manual testing.

 Contact deletion with safe unlinking.
