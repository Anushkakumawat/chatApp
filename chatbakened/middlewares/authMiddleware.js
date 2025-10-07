import jwt from 'jsonwebtoken';

const secretKey = "arman";

console.log(secretKey)
if (!secretKey) {
  throw new Error("JWT_SECRET not defined in environment variables");
}

export const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // console.log(authHeader);
  const token = authHeader && authHeader.split(' ')[1];
  console.log(token);
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  jwt.verify(token, secretKey, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token', error: err.message });
    }
    req.user = decoded;
    next();
  });
};
