function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }

    return res.status(401).json({
        message: 'Please log in to continue'
    });
}

module.exports = ensureAuthenticated;