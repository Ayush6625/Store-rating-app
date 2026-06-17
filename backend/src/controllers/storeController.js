const pool = require('../config/db');

const getStores = async (req, res) => {
  const { name, address, sortBy = 'name', sortDir = 'ASC' } = req.query;
  const allowed = ['name', 'address', 'avg_rating'];
  const col = allowed.includes(sortBy) ? sortBy : 'name';
  const dir = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let params = [req.user.id];
  let idx = 2;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); params.push(`%${name}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); params.push(`%${address}%`); }

  const where = conditions.length ? 'AND ' + conditions.join(' AND ') : '';

  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
        COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating,
        ur.rating as user_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       ${where}
       GROUP BY s.id, ur.rating
       ORDER BY ${col === 'avg_rating' ? 'avg_rating' : 's.' + col} ${dir}`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const submitRating = async (req, res) => {
  const { store_id } = req.params;
  const { rating } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id) DO UPDATE SET rating = $3, updated_at = NOW()
       RETURNING *`,
      [req.user.id, store_id, rating]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getOwnerDashboard = async (req, res) => {
  try {
    const storeResult = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
        COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0) as avg_rating,
        COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [req.user.id]
    );

    if (!storeResult.rows[0]) {
      return res.json({ store: null, raters: [] });
    }

    const store = storeResult.rows[0];
    const { sortBy = 'name', sortDir = 'ASC' } = req.query;
    const allowed = ['name', 'email', 'rating'];
    const col = allowed.includes(sortBy) ? sortBy : 'name';
    const dir = sortDir.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const ratersResult = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY ${col === 'rating' ? 'r.rating' : 'u.' + col} ${dir}`,
      [store.id]
    );

    res.json({ store, raters: ratersResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getStores, submitRating, getOwnerDashboard };
