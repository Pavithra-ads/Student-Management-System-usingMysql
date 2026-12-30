const express = require("express");
const pool = require("../db");
const { validateStudent } = require("../validators/studentValidator");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, authorize("admin", "staff"), async (req, res, next) => {
  const { student_code, name, email, phone, course } = req.body;

  const errors = validateStudent(req.body, false);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const [result] = await pool.execute(
      "INSERT INTO students (student_code, name, email, phone, course) VALUES (?, ?, ?, ?, ?)",
      [student_code, name, email, phone ?? null, course ?? null]
    );
    const [rows] = await pool.execute("SELECT * FROM students WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Duplicate student code or email" });
    }
    next(err);
  }
});

router.get("/", authenticate, async (req, res, next) => {
  const errors = [];
  const { search } = req.query;
  let page = 1;
  let limit = 10;

  if (req.query.page !== undefined) {
    if (!/^\d+$/.test(String(req.query.page)) || Number(req.query.page) < 1) {
      errors.push("page must be an integer greater than or equal to 1");
    } else {
      page = Number(req.query.page);
    }
  }

  if (req.query.limit !== undefined) {
    if (!/^\d+$/.test(String(req.query.limit)) || Number(req.query.limit) < 1 || Number(req.query.limit) > 100) {
      errors.push("limit must be an integer between 1 and 100");
    } else {
      limit = Number(req.query.limit);
    }
  }

  if (search !== undefined && typeof search !== "string") {
    errors.push("search must be a string");
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const params = [];
    let where = "";
    if (search && search.trim() !== "") {
      const term = `%${search.trim().toLowerCase()}%`;
      where = " WHERE LOWER(name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(student_code) LIKE ?";
      params.push(term, term, term);
    }
    const offset = (page - 1) * limit;

    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM students${where}`, params);
    const [rows] = await pool.execute(
      `SELECT * FROM students${where} ORDER BY id ASC LIMIT ${limit} OFFSET ${offset}`,
      params
    );
    const total = Number(countRows[0].total);

    res.status(200).json({
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (err) {
    next(err);
  }
});

const csvColumns = ["id", "student_code", "name", "email", "phone", "course", "created_at", "updated_at"];

function csvEscape(value) {
  if (value === null || value === undefined) {
    return "";
  }
  const text = value instanceof Date ? value.toISOString() : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

router.get("/export", authenticate, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, student_code, name, email, phone, course, created_at, updated_at FROM students ORDER BY id ASC"
    );
    const lines = [csvColumns.join(",")];
    for (const row of rows) {
      lines.push(csvColumns.map((column) => csvEscape(row[column])).join(","));
    }
    res.set("Content-Type", "text/csv");
    res.set("Content-Disposition", 'attachment; filename="students.csv"');
    res.status(200).send(lines.join("\n"));
  } catch (err) {
    next(err);
  }
});

router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM students WHERE id = ?", [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", authenticate, authorize("admin", "staff"), async (req, res, next) => {
  const { student_code, name, email, phone, course } = req.body;

  const errors = validateStudent(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const [result] = await pool.execute(
      "UPDATE students SET student_code = COALESCE(?, student_code), name = COALESCE(?, name), email = COALESCE(?, email), phone = COALESCE(?, phone), course = COALESCE(?, course) WHERE id = ?",
      [student_code ?? null, name ?? null, email ?? null, phone ?? null, course ?? null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    const [rows] = await pool.execute("SELECT * FROM students WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Duplicate student code or email" });
    }
    next(err);
  }
});

router.delete("/:id", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const [result] = await pool.execute("DELETE FROM students WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
