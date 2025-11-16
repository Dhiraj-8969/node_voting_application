import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET

const authUser = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }
    const decoded = await jwt.verify(token, JWT_SECRET);
    console.log("Decoded JWT:", decoded);
    req.user = {
      userId: decoded.id,
      userRole: decoded.role
    };
    next();
  } catch (error) {
    console.error("Error in authUser middleware:", error);
    res.status(500).json({ success: false, message: error.message });
  }
}

export default authUser;