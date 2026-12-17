import { Router, Request, Response, NextFunction } from 'express';
import { arcadeController } from '../controllers/arcade.controller';
import { authGuard } from '../middlewares/authGuard';
import { verifyAccessToken } from '../utils/jwt';

const router = Router();

// Middleware to populate req.user if Bearer token present for public/optional endpoints
const flexibleAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyAccessToken(token);
      req.user = decoded;
    }
  } catch {
    // Continue as anonymous guest for public read endpoints
  }
  next();
};

// Public / optional-auth read endpoints
router.get('/escape-room/today', flexibleAuth, (req, res) => arcadeController.getTodayDungeon(req, res));
router.get('/escape-room/practice/:date', (req, res) => arcadeController.getPracticeDungeon(req, res));
router.get('/escape-room/leaderboard', (req, res) => arcadeController.getDailyLeaderboard(req, res));

// Strict authenticated user endpoints (prevents IDOR / score spoofing)
router.post('/escape-room/submit', authGuard, (req, res) => arcadeController.submitEscapeRun(req, res));
router.get('/escape-room/streak', authGuard, (req, res) => arcadeController.getUserStreakInfo(req, res));
router.get('/escape-room/calendar', authGuard, (req, res) => arcadeController.getUserCalendar(req, res));

export default router;
