import User from '../config/db.js';
import bcrypt from 'bcryptjs';


export default async function saveInDb(user) {
  const existingUser = await User.findOne({ email: user.email });
  if (existingUser) {
    throw new Error("Email already exists");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(String(user.password), salt);

  const newUser = new User({
    ...user,
    password: hashedPassword
  });

  const result = await newUser.save();
  return result;
}


export const findDb = async (user) => {
  const existingUser = await User.findOne({ username: user.username });
  if (!existingUser) return null;

  const isMatch = await bcrypt.compare(String(user.password), existingUser.password);
  if (!isMatch) return null;

  return existingUser; 
};