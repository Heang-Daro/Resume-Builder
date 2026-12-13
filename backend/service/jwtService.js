import jwt from 'jsonwebtoken';

export const genToken=(userId)=>{
    return jwt.sign({id:userId},process.env.JWT_SECRET_KEY,{expiresIn:'7d'})
}

export const extractToken = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("No token provided");
    }
    const token = authHeader.split(" ")[1];
    console.log(token);
    return jwt.verify(token, process.env.JWT_SECRET_KEY); // throws if invalid/expired
};
