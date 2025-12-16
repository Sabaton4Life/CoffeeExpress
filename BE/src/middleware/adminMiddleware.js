export const adminMiddleware = (req, res, next) => {
  // Verificăm dacă utilizatorul există (setat de authMiddleware) și dacă are rolul 'admin'
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: '⛔ Access denied. Admin privileges required.',
      timestamp: new Date().toISOString()
    });
  }
};