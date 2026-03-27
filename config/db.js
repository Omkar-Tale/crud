const sqlite3 = require("sqlite3")

const db = new sqlite3.Database("Database3.db", (err) => {
    if (err) return console.log(err.message);
    else return console.log("Database Connected");
});

db.run(`
    CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK (role IN ('admin', 'contributor')) DEFAULT 'contributor',
    is_deleted INTEGER DEFAULT 0 CHECK(is_deleted IN(0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`)

module.exports = db