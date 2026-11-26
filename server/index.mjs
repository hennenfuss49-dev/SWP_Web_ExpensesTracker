import express from 'express'
import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'

const app = express()
const PORT = 3001

app.use(express.json())

// SQLite-Datenbank öffnen oder erstellen
const db = new Database('expenses.db')

// Tabellen erstellen
db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS incomes (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`)

// ==========================================
// INITIALISIERUNG
// ==========================================

// Ausgaben beim ersten Start importieren
const expensesInitialized = db.prepare(
  "SELECT value FROM settings WHERE key = 'initialized'"
).get()

if (!expensesInitialized) {
  const filePath = path.join(
    process.cwd(), 'public', 'expenses.json'
  )

  const expenses = fs.existsSync(filePath)
    ? JSON.parse(fs.readFileSync(filePath, 'utf8'))
    : []

  const insert = db.prepare(`
    INSERT INTO expenses (id, title, category, amount, date)
    VALUES (@id, @title, @category, @amount, @date)
  `)

  const initialize = db.transaction(() => {
    for (const expense of expenses) {
      insert.run(expense)
    }

    db.prepare(`
      INSERT INTO settings (key, value)
      VALUES ('initialized', 'true')
    `).run()
  })

  initialize()
}

// Einnahmen beim ersten Start importieren
const incomesInitialized = db.prepare(
  "SELECT value FROM settings WHERE key = 'incomes_initialized'"
).get()

if (!incomesInitialized) {
  const filePath = path.join(
    process.cwd(), 'public', 'incomes.json'
  )

  const incomes = fs.existsSync(filePath)
    ? JSON.parse(fs.readFileSync(filePath, 'utf8'))
    : []

  const insert = db.prepare(`
    INSERT INTO incomes (id, title, category, amount, date)
    VALUES (@id, @title, @category, @amount, @date)
  `)

  const initialize = db.transaction(() => {
    for (const income of incomes) {
      insert.run(income)
    }

    db.prepare(`
      INSERT INTO settings (key, value)
      VALUES ('incomes_initialized', 'true')
    `).run()
  })

  initialize()
}

// ==========================================
// EXPENSES
// ==========================================

// Alle Ausgaben laden
app.get('/api/expenses', (req, res) => {
  const expenses = db.prepare(
    'SELECT * FROM expenses ORDER BY id'
  ).all()

  res.json(expenses)
})

// Alle Ausgaben speichern
app.put('/api/expenses', (req, res) => {
  const expenses = req.body

  if (!Array.isArray(expenses)) {
    return res.status(400).json({
      error: 'Ungültige Daten'
    })
  }

  const insert = db.prepare(`
    INSERT INTO expenses (id, title, category, amount, date)
    VALUES (@id, @title, @category, @amount, @date)
  `)

  const save = db.transaction(() => {
    db.prepare('DELETE FROM expenses').run()

    for (const expense of expenses) {
      insert.run(expense)
    }
  })

  try {
    save()
    res.json({ success: true })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Ausgaben konnten nicht gespeichert werden'
    })
  }
})

// ==========================================
// INCOMES
// ==========================================

// Alle Einnahmen laden
app.get('/api/incomes', (req, res) => {
  const incomes = db.prepare(
    'SELECT * FROM incomes ORDER BY id'
  ).all()

  res.json(incomes)
})

// Alle Einnahmen speichern
app.put('/api/incomes', (req, res) => {
  const incomes = req.body

  if (!Array.isArray(incomes)) {
    return res.status(400).json({
      error: 'Ungültige Daten'
    })
  }

  const insert = db.prepare(`
    INSERT INTO incomes (id, title, category, amount, date)
    VALUES (@id, @title, @category, @amount, @date)
  `)

  const save = db.transaction(() => {
    db.prepare('DELETE FROM incomes').run()

    for (const income of incomes) {
      insert.run(income)
    }
  })

  try {
    save()
    res.json({ success: true })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Einnahmen konnten nicht gespeichert werden'
    })
  }
})

// ==========================================
// SERVER STARTEN
// ==========================================

app.listen(PORT, () => {
  console.log(`Backend läuft auf http://localhost:${PORT}`)
})