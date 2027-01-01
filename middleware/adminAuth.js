import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
    const rawAuth = req.headers.authorization;
    const token = req.headers.token || (rawAuth && rawAuth.startsWith("Bearer ") ? rawAuth.slice(7) : null);

    if (!token) {
        return res.status(401).json({ success: false, message: "Admin authorization required. Please login." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role !== "admin") {
            return res.status(403).json({ success: false, message: "Forbidden: Admin access only." });
        }
        req.admin = decoded;
        next();
    } catch (error) {
        console.log("Admin auth error:", error.message);
        res.status(401).json({ success: false, message: "Invalid or expired admin token. Please login again." });
    }
};

export default adminAuth;
