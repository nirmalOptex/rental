import { Request, Response } from "express";
import { AuthService } from "./auth.services";
import { AppDataSource } from "../../config/data-source";
import { User } from "../users/user.entity";
import { HttpError } from "../../common/utils/http-error";


export class AuthController {
  static async register(req: Request, res: Response) {
    const result = await AuthService.register(req.body);
    res.status(201).json({
      success: true,
      message: "User registered",
      data: result,
    });
  }

  static async login(req: Request, res: Response) {
    const result = await AuthService.login(req.body);
    res.json({
      success: true,
      message: "Login successful",
      data: result,
    });
  }
  static async verifyEmail(req: Request, res: Response) {
    const { token } = req.query;
    if (!token) {
      throw new HttpError(400, "Invalid verification link");
    }

    const user = await AppDataSource.getRepository(User).findOne({
      where: {
        emailVerificationToken: token as string,
      },
    });

    if (
      !user ||
      !user.emailVerificationExpires ||
      user.emailVerificationExpires < new Date()
    ) {
      throw new HttpError(400, "Verification link expired or invalid");
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpires = null;

    await AppDataSource.getRepository(User).save(user);

    res.json({
      success: true,
      message: "Email verified successfully",
    });
  }
}
