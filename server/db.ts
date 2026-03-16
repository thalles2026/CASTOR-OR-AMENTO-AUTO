import sqlite3 from 'sqlite3';

export const db = new sqlite3.Database('./database.sqlite');

export function initDb() {
  db.serialize(() => {
    db.run(`
      CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT,
        altura INTEGER,
        sku TEXT,
        preco_pix REAL,
        preco_prazo REAL
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS orcamentos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cliente TEXT,
        produtos TEXT,
        pix_total REAL,
        prazo_total REAL,
        parcelas REAL,
        data DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Seed some products if empty
    db.get("SELECT COUNT(*) as count FROM produtos", (err, row: any) => {
      if (row && row.count === 0) {
        const stmt = db.prepare("INSERT INTO produtos (nome, altura, sku, preco_pix, preco_prazo) VALUES (?, ?, ?, ?, ?)");
        stmt.run("Cama Box King Light Stress", 36, "49529", 9380.87, 11036.32);
        stmt.run("Cama Box King Montblanc", 25, "67081", 3446.52, 4770.27);
        stmt.run("Travesseiro Sleep Fibras", 15, "11434", 305.86, 1199.43);
        stmt.finalize();
      }
    });
  });
}
