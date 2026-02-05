import { IsEmail, IsNotEmpty, MinLength } from "class-validator"

export class RegisterDto {
  @IsEmail()
  declare email: string

  @MinLength(6)
  declare password: string

  @IsNotEmpty()
  declare fullName: string
}
