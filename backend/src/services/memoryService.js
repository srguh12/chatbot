/*
 Componente: MemoryService (Aplicacion)
 SRP: Gestiona perfil e historial (nombre, carrera, gustos).
*/
const FileMemoryRepository = require('./memoryRepository');

class MemoryService {
  constructor(repo = new FileMemoryRepository()) {
    this.repo = repo;
  }

  _ensure(clientId) {
    let u = this.repo.getUser(clientId);
    if (!u) { u = { profile: { name: null, career: null, job: null, likes: [], dislikes: [] }, history: [] }; }
    return u;
  }

  appendMessage(clientId, role, text) {
    const u = this._ensure(clientId);
    u.history.push({ role, text, ts: Date.now() });
    this.repo.saveUser(clientId, u);
  }

  setName(clientId, name) {
    const u = this._ensure(clientId);
    u.profile.name = name;
    this.repo.saveUser(clientId, u);
  }

  setCareer(clientId, career) {
    const u = this._ensure(clientId);
    u.profile.career = career;
    this.repo.saveUser(clientId, u);
  }

  setJob(clientId, job) {
    const u = this._ensure(clientId);
    u.profile.job = job;
    this.repo.saveUser(clientId, u);
  }

  addLike(clientId, item) {
    const u = this._ensure(clientId);
    if (!u.profile.likes.includes(item)) u.profile.likes.push(item);
    this.repo.saveUser(clientId, u);
  }

  addDislike(clientId, item) {
    const u = this._ensure(clientId);
    if (!u.profile.dislikes.includes(item)) u.profile.dislikes.push(item);
    this.repo.saveUser(clientId, u);
  }

  getProfile(clientId) {
    const u = this._ensure(clientId);
    return u.profile;
  }
}

module.exports = MemoryService;

