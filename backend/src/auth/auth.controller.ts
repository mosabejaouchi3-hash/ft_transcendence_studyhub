import { Body, Controller, Cookies, Get, HttpException, Post, Query, Redirect, Res, UnauthorizedException } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { Public } from "./decorator/public.decorator.js";
import { RegisterDto, LoginDto } from "./dtos/auth.dto.js";
import { ConfigService } from "@nestjs/config";
import type { Response } from "express";
import { ApiResponse } from "@nestjs/swagger";
import { AuthResDto } from "./dtos/response.dto.js";
import { HttpAdapterHost } from "@nestjs/core";
import { ErrorCode } from "../common/types.js";

@Public()
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly adapterHost: HttpAdapterHost
  ) { }

  @Post("register")
  @ApiResponse({ type: AuthResDto })
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post("login")
  @ApiResponse({ type: AuthResDto })
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Get("google")
  @Redirect()
  google(@Res({ passthrough: true }) res: Response) {
    const { url, state } = this.authService.getGoogleUrl();

    this.adapterHost.httpAdapter.setCookie(res, "state", state, {
      httpOnly: true,
      secure: this.configService.get("NODE_ENV") === "production",
      sameSite: "lax",
      maxAge: 5 * 60,
      path: "/"
    })

    return { url };
  }

  @Get("google/callback")
  @Redirect()
  async googleCallBack(
    @Query("code") code: string,
    @Query("state") queryState: string,
    @Cookies("state") cookieState: string,
    @Res({ passthrough: true }) res: Response,
  ) {

    this.adapterHost.httpAdapter.clearCookie(res, "state");

    if (!cookieState || !queryState || cookieState !== queryState) throw new UnauthorizedException("Invalid OAuth state");

    let data;

    try {
      data = await this.authService.googleLogin(code);
    } catch (error) {
      const body = error instanceof HttpException ? (error.getResponse() as { code?: string }) : undefined;
      const errorCode = body?.code ?? ErrorCode.GOOGLE_LOGIN_FAILED;

      const url = new URL(this.configService.getOrThrow<string>("FALSE_REDIRECT_URL"));
      url.searchParams.set("error", errorCode);

      return { url: url.toString() }
    }

    this.adapterHost.httpAdapter.setCookie(res, "token", data.token, {
      httpOnly: true,
      secure: this.configService.get("NODE_ENV") === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/"
    })

    const url = new URL(this.configService.getOrThrow<string>("TRUE_REDIRECT_URL"));
    if (data.created)
      url.searchParams.set("toast", "registered");

    return { url: url.toString() }
  }
}
