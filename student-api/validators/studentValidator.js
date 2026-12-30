const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateStudent(body, isUpdate) {
  const errors = [];
  const data = body && typeof body === "object" && !Array.isArray(body) ? body : {};

  if (isUpdate && Object.keys(data).length === 0) {
    return ["No fields provided to update"];
  }

  const has = (field) => data[field] !== undefined && data[field] !== null;
  const check = (field) => isUpdate ? field in data : true;

  if (check("student_code")) {
    if (!has("student_code")) {
      errors.push("student_code is required");
    } else if (typeof data.student_code !== "string") {
      errors.push("student_code must be a string");
    } else {
      const len = data.student_code.trim().length;
      if (len < 3 || len > 20) {
        errors.push("student_code must be between 3 and 20 characters");
      }
    }
  }

  if (check("name")) {
    if (!has("name")) {
      errors.push("name is required");
    } else if (typeof data.name !== "string") {
      errors.push("name must be a string");
    } else {
      const len = data.name.trim().length;
      if (len < 2 || len > 100) {
        errors.push("name must be between 2 and 100 characters");
      }
    }
  }

  if (check("email")) {
    if (!has("email")) {
      errors.push("email is required");
    } else if (typeof data.email !== "string" || !EMAIL_REGEX.test(data.email)) {
      errors.push("email is invalid");
    }
  }

  if (has("phone") && !/^\d{10}$/.test(String(data.phone))) {
    errors.push("phone must be exactly 10 digits");
  }

  if (has("course")) {
    if (typeof data.course !== "string" || data.course.length > 100) {
      errors.push("course must be a string of at most 100 characters");
    }
  }

  return errors;
}

module.exports = { validateStudent };
