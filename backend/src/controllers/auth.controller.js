const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const prisma = new PrismaClient();

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, niu, role, mentionId } =
      req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !niu || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }

    //Normalized email
    const normalizedEmail = email.trim().toLowerCase()

    // Validate first and last name (no numbers)
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'-]+$/;
    if (!nameRegex.test(firstName) || !nameRegex.test(lastName)) {
      return res
        .status(400)
        .json({ error: "Names cannot contain numbers or special characters" });
    }

    // Validate institutional email -- only for students
    const validDomains = process.env.STUDENT_EMAIL_DOMAINS.split(',')
    if (role === "STUDENT" && !validDomains.some(domain => normalizedEmail.endsWith('@' + domain)) ) {
    return res.status(400).json({ error: `Must use a UAB institutional email (${validDomains.join(" or ")})` });
    }

    // Validate NIU (7 digits)
    if (!/^\d{7}$/.test(niu)) {
      return res.status(400).json({ error: "NIU must be exactly 7 digits" });
    }

    // Validate password strength (min 8 chars, 1 uppercase, 1 number)
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/\d/.test(password)
    ) {
      return res
        .status(400)
        .json({
          error:
            "Password must be at least 8 characters with 1 uppercase letter and 1 number",
        });
    }

    // Validate role
    const validRoles = ["STUDENT", "PROFESSOR", "COORDINATOR"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check if email or NIU already exist
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { niu }],
      },
    });

    if (existingUser) {
      return res.status(409).json({ error: "Email or NIU already registered" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email: normalizedEmail,
        passwordHash,
        niu,
        role,
        mentionId: role === "STUDENT" ? mentionId : null,
      },
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const normalizedEmail = email.trim().toLowerCase()
    // Find user by email
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Compare password
    const validPassword = await bcrypt.compare(password, user.passwordHash);

    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

// GET /api/mentions
const getAllMentions = async (req, res) => {
  try {
    const mentions = await prisma.mention.findMany();
    res.json(mentions)

  } catch (error) {
    console.error("Get mentions error:", error);
    res.status(500).json({ error: "Internal server error" });
  }

}

module.exports = { register, login, getAllMentions };
