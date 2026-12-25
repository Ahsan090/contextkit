# ContextKit

ContextKit stores reusable background information for AI tools. You describe a project once, in sections, then copy a clean context package into ChatGPT, Claude or Gemini.

It's a university NoSQL project, so the database code is deliberately simple: one collection, no Mongoose, and every query in one file ([server/server.js](server/server.js)).

## What it does

- **Library:** create, edit, delete, search and filter contexts.
- **Generator:** turn one context into text you can paste into an AI tool.
- **Mixer:** combine several contexts into one package, in the order you choose.
- **Query Inspector:** see the real MongoDB query behind each click, with its result count and time.
- **Dashboard:** totals and contexts per category.

**Built with:** React, Vite, Tailwind CSS, Node.js, Express and MongoDB (official driver).

## 1. Install what you need

- [Node.js](https://nodejs.org) 22 or newer
- MongoDB Server, or a free MongoDB Atlas account
- MongoDB Compass, to look inside the database

On Windows you can install the MongoDB tools from PowerShell. Skip any you already have:

```powershell
winget install --id MongoDB.Server -e
```

```powershell
winget install --id MongoDB.Compass.Full -e
```

Optional, because Compass already has a shell built in:

```powershell
winget install --id MongoDB.Shell -e
```

## 2. Install the packages

From the `contextkit` folder:

```powershell
cd server
npm install
cd ../client
npm install
cd ..
```

If PowerShell says running scripts is disabled, type `npm.cmd` instead of `npm`.

## 3. Configure MongoDB

From the `contextkit` folder, copy the example settings file. Skip this if `server/.env` already exists:

```powershell
Copy-Item server/.env.example server/.env
```

**Local MongoDB:** nothing to change. To check that it's running:

```powershell
Get-Service MongoDB
```

**MongoDB Atlas:**

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user.
3. Under **Network Access**, allow your current IP address.
4. Choose **Connect**, then **Drivers**, and copy the connection string.
5. Put it in `server/.env` as `MONGODB_URI`, with your username and password filled in.

`.env` is listed in `.gitignore`. Never commit it, because it can contain your password.

## 4. Add the sample data

Run this once, from the `server` folder:

```powershell
npm run seed
```

It adds 10 contexts and never deletes anything, so running it twice gives you duplicates. To reset, run this in `mongosh`, then seed again:

```javascript
use contextkit
db.contexts.deleteMany({})
```

That deletes **every** context, including ones you made yourself.

## 5. Run the app

Use two terminals, and leave both open.

Terminal 1, in the `server` folder:

```powershell
npm start
```

Terminal 2, in the `client` folder:

```powershell
npm run dev
```

Then open <http://localhost:5173>.

## API

| Request | What it does | MongoDB operation |
|---|---|---|
| `GET /api/contexts` | List contexts. Optional filters: `category`, `search`, `sectionTitle` | `find()` |
| `GET /api/contexts/mix?ids=a,b` | Get several contexts, in that order | `find()` with `$in` |
| `GET /api/contexts/:id` | Get one context | `findOne()` |
| `POST /api/contexts` | Create a context | `insertOne()` |
| `PUT /api/contexts/:id` | Update a context | `updateOne()` |
| `DELETE /api/contexts/:id` | Delete a context | `deleteOne()` |
| `GET /api/stats/summary` | Dashboard numbers | `countDocuments()`, `aggregate()` |
| `GET /api/queries` | The last 20 queries, for the Query Inspector | None, read from memory |

The Query Inspector ([server/inspector.js](server/inspector.js)) uses the driver's command monitoring. It has no login, so remove it before putting the app online with real data.

## If something goes wrong

| Problem | Fix |
|---|---|
| Server stops with `ECONNREFUSED` | MongoDB isn't running. Run `Start-Service MongoDB` in PowerShell opened as administrator. |
| Server stops with `EADDRINUSE` | Another program, or an old copy of the server, is using port 5000. Close it. |
| The page says it can't reach the server | Start the server (terminal 1), then choose **Try again**. |
| The dashboard is empty | Run `npm run seed` in the `server` folder. |
