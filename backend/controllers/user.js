import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  ConflictError,
  UnauthorizedError,
} from "../middlewares/errorHandler.js";

export const signup = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      throw new ConflictError("User already exists", [
        { field: "email", issue: "This email is already registered" },
      ]);
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      role: req.body.role,
      password: hashedPassword,
    });
    await newUser.save();
    const newUserObject = newUser.toObject();
    delete newUserObject.password;

    res
      .status(201)
      .json({ model: newUserObject, message: "User created successfully" });
  } catch (err) {
    next(err);
  }
};
export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      throw new UnauthorizedError("Invalid credentials", [
        { field: "email", issue: "Email or password is incorrect" },
      ]);
    }

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) {
      throw new UnauthorizedError("Invalid credentials", [
        { field: "password", issue: "Email or password is incorrect" },
      ]);
    }

    res.status(200).json({
      token: jwt.sign({ userId: user._id }, "RANDOM_TOKEN_SECRET", {
        expiresIn: "24h",
      }),
    });
  } catch (e) {
    next(e);
  }
};

// Récupérer tous les utilisateurs avec pagination et filtres
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;

    // Construire le filtre
    const filter = {};
    
    if (role) {
      filter.role = role;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Options de pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      select: '-password', // Exclure le mot de passe
      sort: { createdAt: -1 }
    };

    // Exécuter la requête avec pagination
    const users = await User.find(filter)
      .select('-password') // Ne pas renvoyer les mots de passe
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Compter le total des documents
    const total = await User.countDocuments(filter);

    res.json({
      model: users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la récupération des utilisateurs", 
      error: error.message 
    });
  }
};
