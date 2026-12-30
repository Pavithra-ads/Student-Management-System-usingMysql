function validateAuth(body, isRegister) {
  const errors = [];
  const data = body && typeof body === "object" && !Array.isArray(body) ? body : {};

  if (data.username === undefined || data.username === null || data.username === "") {
    errors.push("username is required");
  } else if (typeof data.username !== "string") {
    errors.push("username must be a string");
  } else {
    const len = data.username.trim().length;
    if (len < 3 || len > 50) {
      errors.push("username must be between 3 and 50 characters");
    }
  }

  if (data.password === undefined || data.password === null || data.password === "") {
    errors.push("password is required");
  } else if (typeof data.password !== "string") {
    errors.push("password must be a string");
  } else if (data.password.length < 6) {
    errors.push("password must be at least 6 characters");
  }

  if (isRegister && data.role !== undefined && data.role !== null) {
    if (data.role !== "admin" && data.role !== "staff") {
      errors.push("role must be admin or staff");
    }
  }

  return errors;
}

module.exports = { validateAuth };
