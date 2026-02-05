import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";
import { UserRole } from "../../modules/users/user.entity";
import { AppDataSource } from "../../config/data-source";
import { User } from "../../modules/users/user.entity";
import { HttpError } from "../utils/http-error";

export const authorize =
  (...allowedRoles: UserRole[]) =>
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userId) throw new HttpError(401, "Unauthorized");

    const user = await AppDataSource.getRepository(User).findOneBy({
      id: req.userId,
    });

    if (!user) throw new HttpError(401, "Unauthorized");

    if (!allowedRoles.includes(user.role))
      throw new HttpError(403, "Forbidden: Insufficient role");

    next();
  };
