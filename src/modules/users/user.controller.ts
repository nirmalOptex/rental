import { Response } from "express";
import { AppDataSource } from "../../config/data-source";
import { User } from "./user.entity";
import { AuthRequest } from "../../common/middlewares/auth.middleware";

export class UserController {
  static async me(req: AuthRequest, res: Response) {
    const user = await AppDataSource.getRepository(User).findOneBy({
      id: req.userId,
    });

    res.json({
      success: true,
      data: user,
    });
  }
}

export class ItemController {
  static async create(req: Request, res: Response) {
    res.json({
      success: true,
      message: "Owner-only route reached! Item creation placeholder.",
    });
  }
}
