import User from '../model/userModel.js';
import { extractToken } from '../service/jwtService.js';

export const protect = async (req, res, next) => {
    try {
        const decoded = extractToken(req);
        console.log(decoded.id);
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({
            message: "Unauthorized",
            error: err.message
        });
    }
};