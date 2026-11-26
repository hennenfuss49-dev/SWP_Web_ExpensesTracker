import type { Income } from '../types/Income'

const API_URL = '/api/incomes'

// Alle Einnahmen aus der SQLite-Datenbank laden
export async function loadIncomes(): Promise<Income[]> {
  const response = await fetch(API_URL, {
    cache: 'no-store'
  })

  if (!response.ok) {
    throw new Error('Einnahmen konnten nicht geladen werden')
  }

  return await response.json() as Income[]
}

// Alle Einnahmen in der SQLite-Datenbank speichern
export async function saveIncomes(incomes: Income[]): Promise<void> {
  const response = await fetch(API_URL, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(incomes)
  })

  if (!response.ok) {
    throw new Error('Einnahmen konnten nicht gespeichert werden')
  }
}