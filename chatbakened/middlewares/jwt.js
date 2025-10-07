import jwt from 'jsonwebtoken';

const secretKey = "arman";
console.log(secretKey);

export const generateToken = (user) => {
  console.log("heyuser",user);
  return jwt.sign({ id: user.id, email: user.email }, secretKey, { expiresIn: '10h' });
};  