
# Express.js Notes (v5.x ready)

## ELI5 (Explain Like I'm 5)
Imagine you have a lemonade stand. People walk up (requests) and ask for lemonade, or cookies, or directions. You (the server) listen to what they ask, decide what to do, and give them something back (response). Express.js is like a super-organized friend who:
- Helps you set clear rules: “If someone asks for /lemonade give them lemonade.”
- Makes sure things happen in the right order (middleware = little helpers in a line).
- Handles mistakes nicely: “Oops, we spilled the juice—tell them sorry!”

That’s it: Express = tiny framework that helps build web servers quickly.

---

## Why Express?
- Minimal: You only add what you need.
- Unopinionated: Choose your own folder structure, database, libraries.
- Huge ecosystem: Middleware for auth, validation, logging, security.
- Now (in v5) better async/await & Promise error handling.

---

## Quick Start
```bash
npm init -y
npm install express
```
```js
// server.js
const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Hello World'));

app.listen(3000, () => console.log('Listening on http://localhost:3000'));
```

Run: `node server.js`

---

## Core Building Blocks
1. App Instance: `const app = express();`
2. Routes: Define how to respond to HTTP methods + paths.
3. Middleware: Functions that sit between request and response.
4. Request Object (`req`): Info about the incoming request.
5. Response Object (`res`): Methods to send data (e.g. `res.send`, `res.json`).
6. Error Handling: Central place to catch issues.
7. Environment: Use `process.env` for config.

---

## Middleware Basics
Signature: `(req, res, next) => { ... }`

Types:
- Application-level: `app.use(logger)`
- Router-level: `router.use(auth)`
- Error-handling: `(err, req, res, next) => { ... }`
- Built-in: `express.json()`, `express.urlencoded()`
- Third-party: `morgan`, `helmet`, `cors`, `express-rate-limit`

Example chain:
```js
app.use(express.json()); // parse JSON
app.use((req, _res, next) => { console.log(req.method, req.path); next(); });
```

Order matters. Earlier middleware runs first.

---

## Routing
```js
app.get('/users', listUsers);
app.post('/users', createUser);
app.get('/users/:id', getUser);
```
Route params: `req.params.id`
Query string: `req.query.page`
Body (with json middleware): `req.body`

Router module:
```js
const express = require('express');
const router = express.Router();
router.get('/', (req, res) => res.json([]));
module.exports = router;
// in main file: app.use('/api/users', require('./routes/users'));
```

Route patterns:
- `/users/:id` matches `/users/123`
- `/files/*` wildcard
- Use regex: `app.get(/.*fly$/, handler)`

---

## Async / Await & Errors (Express 5+)
In Express 5, if an async route throws or rejects, it automatically goes to error middleware.
```js
app.get('/data', async (req, res) => {
	const data = await fetchData(); // if this throws, Express catches it
	res.json(data);
});
```
For Express 4 you needed wrappers or `express-async-errors` package.

---

## Error Handling
1. 404 handler (after all routes):
```js
app.use((req, res) => {
	res.status(404).json({ error: 'Not Found' });
});
```
2. Central error middleware (4 args):
```js
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
	console.error(err);
	res.status(err.status || 500).json({ error: err.message || 'Server Error' });
});
```
Throw errors in routes: `throw new Error('Bad stuff');`

---

## Configuration & Environments
Use a `.env` file (with `dotenv`):
```bash
npm install dotenv
```
```js
require('dotenv').config();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Listening on', PORT));
```

Keep secrets (API keys, DB creds) out of source control.

---

## JSON & Body Parsing
```js
app.use(express.json()); // application/json
app.use(express.urlencoded({ extended: true })); // form posts
```
File uploads: Use `multer`.

---

## Serving Static Files
```js
app.use(express.static('public'));
// /logo.png -> serves public/logo.png
```

---

## Validation Examples
Using `express-validator`:
```bash
npm install express-validator
```
```js
const { body, validationResult } = require('express-validator');
app.post('/signup', [
	body('email').isEmail(),
	body('password').isLength({ min: 8 })
], (req, res) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
	res.send('OK');
});
```

---

## Security Essentials
Install basics:
```bash
npm install helmet cors express-rate-limit
```
```js
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(rateLimit({ windowMs: 15*60*1000, max: 100 }));
```
Additional:
- Sanitize input (e.g. `validator`, `xss-clean`)
- Use HTTPS in production
- Set `NODE_ENV=production`
- Avoid leaking stack traces to clients

---

## Performance Tips
- Enable Gzip (often via reverse proxy like Nginx) or `compression` middleware.
- Avoid blocking the event loop (no heavy CPU directly in route handlers).
- Use caching (ETag, Redis, CDN).
- Stream large files: `fs.createReadStream` piping to `res`.
- Cluster mode (PM2 or Node cluster) for multi-core usage.

---

## Logging
Simple:
```js
app.use((req, _res, next) => { console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`); next(); });
```
Production: use `morgan`, `pino`, or `winston`.

---

## Testing (Supertest)
```bash
npm install --save-dev supertest jest
```
```js
// app.js
const express = require('express');
const app = express();
app.get('/', (req, res) => res.send('Hi'));
module.exports = app;
```
```js
// app.test.js
const request = require('supertest');
const app = require('./app');
test('GET /', async () => {
	const res = await request(app).get('/');
	expect(res.status).toBe(200);
	expect(res.text).toBe('Hi');
});
```
Add script: `

