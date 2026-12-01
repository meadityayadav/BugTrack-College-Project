# BugTrack – Automated Bug Reporting & Tracking System

A simple college project with:
- User, Admin and Developer demo accounts
- Bug submission form
- Automatic capture of JavaScript errors occurring inside this website
- Admin dashboard, priority, assignment and status updates
- Developer view and comments
- Persistent shared storage using Netlify Blobs when deployed
- Local run using Netlify Dev

## 1) Requirements
- Node.js 18 or newer
- Internet for the first dependency installation

## 2) Run locally
Open this folder in VS Code, open Terminal and run:

```bash
npm install
npm run dev
```

Open the URL shown in terminal (normally `http://localhost:8888`).

Use the demo accounts:
- Admin: `admin@bugtrack.demo` / `Admin123!`
- User: `user@bugtrack.demo` / `User123!`
- Developer: `dev@bugtrack.demo` / `Dev123!`

The first run seeds demo data automatically. Data is stored by Netlify Blobs in the local Netlify development environment.

## 3) Deploy to Netlify
1. Create a GitHub repository and upload this project folder.
2. In Netlify choose **Add new site → Import an existing project**.
3. Connect the GitHub repository.
4. Build command: leave blank.
5. Publish directory: `public`.
6. Deploy.

Netlify detects `netlify.toml` and deploys the functions. Netlify Blobs provides persistent shared storage on the deployed site.

## 4) Important demo notes
- This is a college demonstration app, not production-grade authentication.
- Demo passwords are intentionally simple and visible in this project. Do not use real personal data.
- The automatic error capture demonstrates JavaScript runtime errors occurring inside the BugTrack website. It does not scan arbitrary websites or automatically repair source code.
- For a public production system, add secure authentication, access controls, rate limiting and stronger validation.

## 5) Suggested teacher demonstration
1. Login as User and submit a bug.
2. Logout and login as Admin.
3. Show the new bug in the dashboard, assign it to the Developer and set priority.
4. Login as Developer, add a comment and change status to In Progress / Resolved.
5. Login as User again and show the updated status.
6. Use **Create demo error** to demonstrate automatic error reporting.
