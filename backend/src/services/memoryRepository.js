/*
 Componente: FileMemoryRepository (Repositorio JSON)
 Patron: Repository. Persiste memoria conversacional por usuario.
*/
const fs = require('fs');
const path = require('path');

class FileMemoryRepository {
  constructor(filePath) {
    this.filePath = filePath || path.join(__dirname, '..', '..', '..', 'data', 'memory.json');
    this._ensureFile();
  }

  _ensureFile() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(this.filePath)) fs.writeFileSync(this.filePath, JSON.stringify({ users: {} }, null, 2));
  }

  _read() {
    try { return JSON.parse(fs.readFileSync(this.filePath, 'utf8')); } catch { return { users: {} }; }
  }

  _write(data) {
    try { fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2)); } catch {}
  }

  getUser(clientId) {
    const db = this._read();
    return db.users[clientId] || null;
  }

  saveUser(clientId, userData) {
    const db = this._read();
    db.users[clientId] = userData;
    this._write(db);
  }
}

module.exports = FileMemoryRepository;

