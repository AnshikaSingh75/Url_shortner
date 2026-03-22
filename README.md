# snip. — URL Shortener

A minimal URL shortener built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**.  
It lets users create short links, track clicks, and view link stats through a clean UI.

---

## Features

- Shorten long URLs
- Custom alias support
- Expiring links
- Click count tracking
- Stats endpoint for each short URL
- Clean frontend UI
- MongoDB persistence

---

## Tech Stack

- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Frontend:** HTML, CSS, Vanilla JavaScript

---

## Project Structure

```bash
url-shortener/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── utils/
├── env.example
├── package.json
├── package-lock.json
└── server.js

```
## Key learnings

This project helped me practice:

- **API design with Express
- **Route/controller/model separation
- **Request validation
- **MongoDB schema design
- **Redirect handling
- **Click analytics tracking
- **Building a small full-stack application