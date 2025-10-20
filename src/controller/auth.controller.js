import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import HttpError from "../utils/httpError.js";

const signAccess = (u) =>
  jwt.sign(
    { id: u.id, role_id: u.role_id, email: u.email },
    process.env.JWT_ACCESS_SECRET,
    { algorithm: "HS256", expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m" }
  );

export const login = async (req, res, next) => {
  try {
    let { username, password } = req.body;
    if (!username || !password) throw new HttpError(400, "กรอกอีเมลและรหัสผ่าน");

    username = String(username).trim().toLowerCase();

    const [rows] = await pool.query(
      `SELECT u.id, u.company_name, u.first_name, u.last_name,
              u.role_id, u.email, u.password_hash, u.status,
              r.code AS role_code, r.name_th AS role_name_th, r.name_en AS role_name_en
       FROM users u
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE u.email = ? LIMIT 1`,
      [username]
    );

    console.log("[login] rows length =", rows.length); 
    const user = rows[0];
    if (!user) throw new HttpError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");

    const ok = await bcrypt.compare(password, user.password_hash);
    console.log("[login] bcrypt.compare =", ok);    
    if (!ok) throw new HttpError(401, "อีเมลหรือรหัสผ่านไม่ถูกต้อง");

    if (!user.status) throw new HttpError(403, "บัญชีถูกระงับการใช้งาน");

    const accessToken = signAccess(user);
    res.json({
      accessToken,
      user: {
        id: user.id,
        company_name: user.company_name,
        first_name: user.first_name,
        last_name: user.last_name,
        role_id: user.role_id,
        role_code: user.role_code,
        role_name_th: user.role_name_th,
        role_name_en: user.role_name_en,
        email: user.email,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const me = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.company_name, u.first_name, u.last_name,
              u.role_id, r.code AS role_code, r.name_th AS role_name_th, r.name_en AS role_name_en,
              u.email, u.status
       FROM users u
       LEFT JOIN roles r ON r.id = u.role_id
       WHERE u.id = ? LIMIT 1`,
      [req.user.id]
    );
    res.json(rows[0] || null);
  } catch (e) {
    next(e);
  }
};
