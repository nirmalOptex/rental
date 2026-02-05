import { AppDataSource } from "../../config/data-source";
import { User } from "../users/user.entity";
import { hashPassword, comparePassword } from "../../common/utils/password";
import { signToken } from "../../common/utils/jwt";
import { generateEmailToken } from "../../common/utils/token";
import { sendVerificationEmail } from "./email.services";
import { HttpError } from "../../common/utils/http-error";

const userRepo = AppDataSource.getRepository(User);

export class AuthService {
  static async register(data: any) {
    const existing = await userRepo.findOneBy({ email: data.email });
    if (existing) throw new HttpError(409, "Email already in use");
    await AppDataSource.transaction(async (manager) => {
      const { token, expires } = generateEmailToken();

      const user = manager.create(User, {
        email: data.email,
        password: await hashPassword(data.password),
        fullName: data.fullName,
        emailVerificationToken: token,
        emailVerificationExpires: expires,
        
      });

      await manager.save(user);

      await sendVerificationEmail(user.email, token);
    });
    return {
      message: "Registration successful. Please verify your email.",
    };
  }

  static async login(data: any) {
    const user = await userRepo.findOneBy({ email: data.email });
    if (!user) throw new HttpError(401, "Invalid credentials");

    const isMatch = await comparePassword(data.password, user.password);
    if (!isMatch) throw new HttpError(401, "Invalid credentials");

    return {
      token: signToken({ userId: user.id }),
      user,
    };
  }
}
