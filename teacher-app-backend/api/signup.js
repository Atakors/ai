const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');

// NOTE: This is a placeholder for a real database.
// For simplicity, we'll store users in memory. This will reset if the server restarts.
// For a persistent solution, you would connect to a free database like Firestore or MongoDB Atlas.
const users = []; 

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_EMAIL,       // Your Gmail address
        pass: process.env.GMAIL_PASSWORD    // The 16-character App Password
    }
});

module.exports = async (req, res) => {
    // Allow requests from your frontend
    res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Only POST requests are allowed' });
    }

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Missing required fields.' });
    }
    
    const verificationToken = require('crypto').randomBytes(32).toString('hex');
    const passwordHash = await bcrypt.hash(password, 10);
    
    // In a real app, you would save this user to a database.
    users.push({ name, email, passwordHash, verificationToken, isVerified: false });
    
    const verifyUrl = `${process.env.VERCEL_URL}/api/verify?token=${verificationToken}`;

    const mailOptions = {
        from: `Teacher's AI Assistant <${process.env.GMAIL_EMAIL}>`,
        to: email,
        subject: 'Confirm Your Account',
        html: `<h2>Welcome, ${name}!</h2><p>Please click the link below to verify your email.</p><a href="${verifyUrl}" style="padding:10px; background-color:#4f46e5; color:white; text-decoration:none;">Confirm Email</a>`
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(201).json({ message: 'User created. Please check your email.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Could not send verification email.' });
    }
};