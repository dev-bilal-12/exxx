const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'database.json');

app.use(express.json({ limit: '50mb' }));
app.use(express.static(__dirname));

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = { users: [], reports: [], attendance: [], activity: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { users: [], reports: [], attendance: [], activity: [] };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// ===== SEED ADMIN USERS =====
(function seedAdmins() {
  const db = readDB();
  const ADMIN_CREDS = [
    { username: 'bilalsamadhbdesigners', password: 'hbdesigners2025bilal', name: 'Bilal Samad', email: 'bilal@hbdesigners.com', phone: '+92 300 1234567', designation: 'Admin' },
    { username: 'huzaifashahidhbdesigners', password: 'hbdesigners2025huzaifa', name: 'Huzaifa Shahid', email: 'uzaifashahid207@gmail.com', phone: '03193310554', designation: 'Admin' },
  ];
  let changed = false;
  ADMIN_CREDS.forEach((c) => {
    if (!db.users.find(u => u.username === c.username)) {
      db.users.push({
        id: Date.now() + Math.random(),
        name: c.name, username: c.username, email: c.email,
        phone: c.phone, designation: c.designation, password: c.password,
        role: 'admin', joined: new Date().toISOString(), status: 'active', avatar: ''
      });
      changed = true;
    }
  });
  if (changed) writeDB(db);
})();

// ===== USERS API =====
app.get('/api/users', (req, res) => {
  const db = readDB();
  res.json(db.users);
});

app.post('/api/users', (req, res) => {
  const db = readDB();
  const { name, username, email, phone, designation, password, role } = req.body;
  if (!name || !username || !password) return res.status(400).json({ error: 'Name, username, password required.' });
  if (db.users.find(u => u.username === username)) return res.status(400).json({ error: 'Username exists.' });
  const user = {
    id: Date.now(), name, username, email: email || '', phone: phone || '',
    designation: designation || '', password, role: role || 'member',
    joined: new Date().toISOString(), status: 'active', avatar: ''
  };
  db.users.push(user);
  writeDB(db);
  res.json({ success: true, user });
});

app.put('/api/users/profile', (req, res) => {
  const db = readDB();
  const { username, name, email, phone, designation, avatar } = req.body;
  const idx = db.users.findIndex(u => u.username === username);
  if (idx === -1) return res.status(404).json({ error: 'User not found.' });
  if (name !== undefined) db.users[idx].name = name;
  if (email !== undefined) db.users[idx].email = email;
  if (phone !== undefined) db.users[idx].phone = phone;
  if (designation !== undefined) db.users[idx].designation = designation;
  if (avatar !== undefined) db.users[idx].avatar = avatar;
  writeDB(db);
  res.json({ success: true, user: db.users[idx] });
});

app.delete('/api/users/:id', (req, res) => {
  const db = readDB();
  db.users = db.users.filter(u => u.id !== Number(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

// ===== LOGIN API =====
app.post('/api/login', (req, res) => {
  const db = readDB();
  const { username, password, role } = req.body;
  if (!username || !password || !role) return res.status(400).json({ error: 'All fields required.' });
  const matched = db.users.find(u => u.username === username && u.password === password);
  if (!matched) return res.status(401).json({ error: 'Invalid credentials.' });
  if (role === 'admin' && matched.role !== 'admin') return res.status(401).json({ error: 'Not an admin.' });
  res.json({ success: true, user: matched });
});

// ===== REPORTS API =====
app.get('/api/reports', (req, res) => {
  const db = readDB();
  res.json(db.reports);
});

app.post('/api/reports', (req, res) => {
  const db = readDB();
  const report = { id: Date.now(), ...req.body, createdAt: new Date().toISOString() };
  db.reports.unshift(report);
  writeDB(db);
  res.json({ success: true, report });
});

// ===== ATTENDANCE API =====
app.get('/api/attendance', (req, res) => {
  const db = readDB();
  res.json(db.attendance);
});

app.post('/api/attendance', (req, res) => {
  const db = readDB();
  const record = { id: Date.now(), ...req.body };
  db.attendance.push(record);
  writeDB(db);
  res.json({ success: true, record });
});

// ===== ACTIVITY API =====
app.get('/api/activity', (req, res) => {
  const db = readDB();
  res.json(db.activity);
});

app.post('/api/activity', (req, res) => {
  const db = readDB();
  const act = { id: Date.now(), ...req.body, time: new Date().toISOString() };
  db.activity.unshift(act);
  if (db.activity.length > 30) db.activity.length = 30;
  writeDB(db);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log('HB Designers server running at http://localhost:' + PORT);
});
