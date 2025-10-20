import jwt from "jsonwebtoken";
import HttpError from "../utils/httpError.js";

export const requireAuth = (req, _res, next) => {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
    if (!token) throw new HttpError(401, "Missing token");
    req.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    next();
  } catch {
    next(new HttpError(401, "Unauthorized"));
  }
};

export default requireAuth;