import { Database } from "bun:sqlite";

export class DB {
  db: Database;
  
  constructor() {
    this.db = new Database("./database.sqlite");
    this.init();
  }
  
  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS analyses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        password TEXT,
        crack_time TEXT,
        score INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
  
  saveAnalysis(password: string, result: any) {
    const stmt = this.db.prepare(
      "INSERT INTO analyses (password, crack_time, score) VALUES (?, ?, ?)"
    );
    stmt.run(password, result.crack_time, result.score);
  }
  
  getHistory(limit = 10) {
    const stmt = this.db.prepare(
      "SELECT * FROM analyses ORDER BY created_at DESC LIMIT ?"
    );
    return stmt.all(limit);
  }
}
