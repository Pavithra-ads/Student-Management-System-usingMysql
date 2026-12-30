const express = require("express");
const pool = require("../db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, async (req, res, next) => {
  try {
    const [totalResult, courseResult, recentResult, phoneResult] = await Promise.all([
      pool.execute("SELECT COUNT(*) AS totalStudents FROM students"),
      pool.execute(
        "SELECT COALESCE(course, 'Unspecified') AS course, COUNT(*) AS count FROM students GROUP BY COALESCE(course, 'Unspecified') ORDER BY count DESC, course ASC"
      ),
      pool.execute("SELECT COUNT(*) AS addedLast7Days FROM students WHERE created_at >= NOW() - INTERVAL 7 DAY"),
      pool.execute("SELECT COUNT(*) AS missingPhone FROM students WHERE phone IS NULL OR phone = ''")
    ]);

    res.status(200).json({
      totalStudents: Number(totalResult[0][0].totalStudents),
      addedLast7Days: Number(recentResult[0][0].addedLast7Days),
      missingPhone: Number(phoneResult[0][0].missingPhone),
      studentsPerCourse: courseResult[0].map((row) => ({
        course: row.course,
        count: Number(row.count)
      }))
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
