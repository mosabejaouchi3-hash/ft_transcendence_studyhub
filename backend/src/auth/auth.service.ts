import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { UsersService } from "../users/users.service.js";
import * as argon2 from "argon2";
import { JwtService } from "@nestjs/jwt";
import { ErrorCode, JwtPayload } from "../common/types.js";
import { LoginDto, RegisterDto } from "./dtos/auth.dto.js";
import { AuthResDto } from "./dtos/response.dto.js";
import { OAuth2Client } from "google-auth-library";
import { ConfigService } from "@nestjs/config";
import { randomBytes } from "node:crypto";

@Injectable()
export class AuthService {
  private readonly google: OAuth2Client;

  constructor(
    private readonly configService: ConfigService,
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {
    this.google = new OAuth2Client(
      this.configService.get<string>("GOOGLE_CLIENT_ID"),
      this.configService.get<string>("GOOGLE_CLIENT_SECRET"),
      this.configService.get<string>("GOOGLE_CALLBACK_URL"),
    );
  }

  async register(registerDto: RegisterDto): Promise<AuthResDto> {
    const dbUser = await this.users.findByUsernameOrEmail(registerDto.username, registerDto.email);
    if (dbUser) {
      if (registerDto.username === dbUser.username)
        throw new ConflictException({ code: ErrorCode.USERNAME_EXISTS, message: "Username already exists" });

      throw new ConflictException({ code: ErrorCode.EMAIL_EXISTS, message: "Email already exists" });
    }

    const hashedPassword = await argon2.hash(registerDto.password, { type: argon2.argon2id });

    const newUser = await this.users.create({
      fullname: registerDto.fullname,
      username: registerDto.username,
      email: registerDto.email,
      password: hashedPassword,
    });

    const payload: JwtPayload = { id: newUser.id };
    const token = await this.jwt.signAsync(payload);

    return { token };
  }

  async login(loginDto: LoginDto): Promise<AuthResDto> {
    const user = await this.users.findByEmailWithPassword(loginDto.email);

    let valid = false;
    if (user) {
      if (!user.password)
        throw new UnauthorizedException({ code: ErrorCode.OAUTH_LOGIN, message: "use google account to login" });

      valid = await argon2.verify(user.password, loginDto.password);
    }

    if (!user || !valid)
      throw new UnauthorizedException({ code: ErrorCode.INVALID_CREDENTIALS, message: "Invalid email or password" });

    if (user.isBlocked)
      throw new ForbiddenException({ code: ErrorCode.LOGIN_BLOCKED, message: "Your account has been blocked" });

    const payload: JwtPayload = { id: user.id };
    const token = await this.jwt.signAsync(payload);

    return { token };
  }

  getGoogleUrl() {
    const state = randomBytes(32).toString("hex");
    const url = this.google.generateAuthUrl({
      scope: ["openid", "email", "profile"],
      state
    });

    return {url, state}
  }

  async googleLogin(code: string) {
    const { tokens } = await this.google.getToken(code);

    if (!tokens.id_token) throw new UnauthorizedException({code: ErrorCode.GOOGLE_LOGIN_FAILED, message: "Google did not return an ID token"});

    const ticket = await this.google.verifyIdToken({
      idToken: tokens.id_token,
      audience: this.configService.get<string>("GOOGLE_CLIENT_ID"),
    });

    const profile = ticket.getPayload();

    if (!profile?.sub || !profile.email || !profile.email_verified)
      throw new UnauthorizedException({code: ErrorCode.GOOGLE_LOGIN_FAILED, message: "Google account is not verified"});

    let created = false;
    let user = await this.users.findByGoogleId(profile.sub);

    if (!user) {
      const dbUser = await this.users.findByEmail(profile.email);
      if (dbUser) {
        if (dbUser.isBlocked)
          throw new ForbiddenException({ code: ErrorCode.LOGIN_BLOCKED, message: "Your account has been blocked" });

        throw new ConflictException({code: ErrorCode.GOOGLE_EMAIL_EXISTS, message: "An account with this email exists"});
      } else {
        const baseUsername = (profile.given_name ?? "user").toLowerCase().replace(/[^a-z0-9]/g, "");
        const username = `${baseUsername}_${crypto.randomUUID().slice(0, 8)}`;

        user = await this.users.create({
          fullname: profile.name?.trim() || username,
          username,
          email: profile.email,
          googleId: profile.sub,
        });
        created = true;
      }
    } else {
      if (user.isBlocked)
        throw new ForbiddenException({ code: ErrorCode.LOGIN_BLOCKED, message: "Your account has been blocked" });
    }

    const payload: JwtPayload = { id: user.id };
    const token = await this.jwt.signAsync(payload);

    return { token, created };
  }
}
