const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const getDashboardStats = async (req, res) => {
  try {
    const [users, stores, ratings] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role != 'admin'"),
      pool.query('SELECT COUNT(*) FROM stores'),
      pool.query('SELECT COUNT(*) FROM ratings'),
    ]);
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalStores: parseInt(stores.rows[0].count),
      totalRatings: parseInt(ratings.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', sortDir = 'ASC' } = req.query;
  const allowed = ['name', 'email', 'address', 'role', 'created_at'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let params = [];
  let idx = 1;

  if (name) { conditions.push(`u.name ILIKE $${idx++}`); params.push(`%${name}%`); }
  if (email) { conditions.push(`u.email ILIKE $${idx++}`); params.push(`%${email}%`); }
  if (address) { conditions.push(`u.address ILIKE $${idx++}`); params.push(`%${address}%`); }
  if (role) { conditions.push(`u.role = $${idx++}`); params.push(role); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
        COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY u.id
       ORDER BY ${col} ${dir}`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getUserById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, role, address',
      [name, email, hashed, address, role || 'user']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStores = async (req, res) => {
  const { name, email, address, sortBy = 'name', sortDir = 'ASC' } = req.query;
  const allowed = ['name', 'email', 'address', 'avg_rating'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let params = [];
  let idx = 1;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
  if (email) { conditions.push(`s.email ILIKE $${idx++}`); params.push(`%${email}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
        COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating,
        COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY ${col === 'avg_rating' ? 'avg_rating' : 's.' + col} ${dir}`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const createStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  try {
    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Store email already registered' });
    }
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, email, address, owner_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboardStats, getUsers, getUserById, createUser, getStores, createStore };
