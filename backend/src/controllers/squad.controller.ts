import { Request, Response } from 'express';
import { squadService } from '../services/squad.service';
import { sendSuccess, sendError } from '../utils/response';

export class SquadController {
  async getMySquad(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return sendError(res, 'Unauthorized', 401);

      const squad = await squadService.getMySquad(userId);
      return sendSuccess(res, squad, 200);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to load squad', err.statusCode || 500);
    }
  }

  async joinByCode(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return sendError(res, 'Unauthorized', 401);

      const result = await squadService.joinByCode(userId, String(req.body?.inviteCode || ''));
      return sendSuccess(res, result, 200);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to join squad', err.statusCode || 400);
    }
  }

  async leaveSquad(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return sendError(res, 'Unauthorized', 401);

      const squad = await squadService.leaveSquad(userId);
      return sendSuccess(res, squad, 200);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to leave squad', err.statusCode || 400);
    }
  }

  async renameSquad(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return sendError(res, 'Unauthorized', 401);

      const squad = await squadService.renameSquad(userId, String(req.body?.name || ''));
      return sendSuccess(res, squad, 200);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to rename squad', err.statusCode || 400);
    }
  }

  async regenerateCode(req: Request, res: Response) {
    try {
      const userId = req.user?.userId;
      if (!userId) return sendError(res, 'Unauthorized', 401);

      const squad = await squadService.regenerateCode(userId);
      return sendSuccess(res, squad, 200);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to regenerate invite code', err.statusCode || 400);
    }
  }
}

export const squadController = new SquadController();
