// This is a simplified verification for demonstration.
// In a real app, you would update the user's status in a persistent database.
module.exports = (req, res) => {
    const { token } = req.query;

    if (!token) {
        return res.status(400).send('<h1>Verification failed: Token is missing.</h1>');
    }

    // In a real app, you would find the user with this token in your database and set isVerified = true.
    // Since we don't have a database here, we'll just redirect successfully.
    
    res.setHeader('Location', `${process.env.FRONTEND_URL}?verified=true`);
    res.status(302).end();
};