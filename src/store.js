const fs = require('fs');
const path = require('path');
const { app } = require('electron');

class Store {
  constructor() {
    this.path = path.join(app.getPath('userData'), 'config.json');
    try {
      this.data = JSON.parse(fs.readFileSync(this.path, 'utf8'));
    } catch {
      this.data = {};
    }
  }
  get(key, defaultVal) {
    return this.data[key] !== undefined ? this.data[key] : defaultVal;
  }
  set(key, value) {
    this.data[key] = value;
    fs.writeFileSync(this.path, JSON.stringify(this.data, null, 2));
  }
  delete(key) {
    delete this.data[key];
    fs.writeFileSync(this.path, JSON.stringify(this.data, null, 2));
  }
}

module.exports = Store;
