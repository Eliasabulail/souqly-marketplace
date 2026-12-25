import {
  BadRequestException,
  Body,
  CanActivate,
  Controller,
  createParamDecorator,
  ExecutionContext,
  ForbiddenException,
  Get,
  Injectable,
  Logger,
  Module,
  Post,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { LoginSchema, SignupSchema, type AuthUser, type Role } from "@ai-store/shared";
import { DataService } from "../data/data.service";
import { env, features } from "../config/env";

/**
 * Auth: Supabase Auth when SUPABASE_URL + SUPABASE_ANON_KEY are set
 * (bearer token verified against Supabase /auth/v1/user), otherwise demo
 * auth with seeded accounts so everything runs with zero keys. Demo
 * passwords are plain text in memory ONLY for local demo.
 *
 * Production safety gate: demo auth defaults OFF when
 * NODE_ENV=production (see config/env.ts). With it off, demo
 * login/signup and demo tokens are refused — set ALLOW_DEMO_AUTH=true
 * only for a private test deploy (demo1234 is public knowledge).
 * Roles: buyer / seller / admin (a user can hold several).
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(private readonly data: DataService) {
    if (features.demoAuth)
      this.logger.warn(
        "Auth: DEMO AUTH ENABLED (seeded accounts, password demo1234). Set ALLOW_DEMO_AUTH=false for a public deploy.",
      );
    else if (!this.supabaseConfigured)
      this.logger.warn(
        "Auth: demo auth disabled and Supabase not configured — login/signup will be refused.",
      );
  }
  get supabaseConfigured() {
    return Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY);
  }
  get mode() {
    return this.supabaseConfigured ? "supabase" : "demo";
  }

  /** Refuse local/demo credential flows when the safety gate is off. */
  private assertDemoAuthAllowed(): void {
    if (!features.demoAuth)
      throw new ForbiddenException(
        "Demo auth is disabled on this deployment. Configure Supabase Auth, " +
          "or set ALLOW_DEMO_AUTH=true for a private test deploy only.",
      );
  }

  signup(input: unknown) {
    this.assertDemoAuthAllowed();
    const parsed = SignupSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    if (this.data.userByEmail(parsed.data.email))
      throw new BadRequestException("An account with this email already exists. Try logging in.");
    const roles: Role[] = parsed.data.accountType === "seller" ? ["buyer", "seller"] : ["buyer"];
    const user = this.data.createUser(
      parsed.data.email,
      parsed.data.password,
      parsed.data.displayName,
      roles,
    );
    return { token: this.data.issueToken(user.id), user: this.data.publicUser(user), mode: this.mode };
  }
  login(input: unknown) {
    this.assertDemoAuthAllowed();
    const parsed = LoginSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException(parsed.error.flatten());
    const user = this.data.userByEmail(parsed.data.email);
    if (!user || user.password !== parsed.data.password)
      throw new UnauthorizedException("Invalid email or password.");
    return { token: this.data.issueToken(user.id), user: this.data.publicUser(user), mode: this.mode };
  }

  async userFromRequest(req: {
    headers: Record<string, string | string[] | undefined>;
  }): Promise<AuthUser | undefined> {
    const header = req.headers["authorization"];
    const token = typeof header === "string" && header.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token) return undefined;
    // Demo tokens only authenticate while demo auth is enabled.
    if (features.demoAuth) {
      const demo = this.data.userForToken(token);
      if (demo) return this.data.publicUser(demo);
    }
    if (this.supabaseConfigured) {
      try {
        const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
          headers: { Authorization: `Bearer ${token}`, apikey: env.SUPABASE_ANON_KEY! },
          signal: AbortSignal.timeout(5_000),
        });
        if (!res.ok) return undefined;
        const sb = (await res.json()) as {
          id: string;
          email?: string;
          user_metadata?: { display_name?: string };
        };
        if (!sb.email) return undefined;
        let user = this.data.userByEmail(sb.email);
        // Never let a Supabase identity inherit a seeded/local account
        // (admin/seller) just by registering with the same email. Only
        // accounts provisioned by Supabase itself (no local password)
        // are reused; local accounts must be migrated explicitly.
        if (user && user.password) {
          this.logger.warn("Supabase sign-in matched a local/demo account email; refusing to link roles.");
          return undefined;
        }
        if (!user)
          user = this.data.createUser(
            sb.email,
            "",
            sb.user_metadata?.display_name ?? sb.email.split("@")[0] ?? sb.email,
          );
        return this.data.publicUser(user);
      } catch {
        return undefined;
      }
    }
    return undefined;
  }
}

export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);
export const CurrentUser = createParamDecorator(
  (_d: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user as AuthUser,
);

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}
  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const user = await this.auth.userFromRequest(req);
    if (user) req.user = user;
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])) return true;
    if (!user) throw new UnauthorizedException("Login required.");
    return true;
  }
}

export function requireRole(user: AuthUser, role: Role) {
  if (!user.roles.includes(role)) throw new ForbiddenException(`This area requires the ${role} role.`);
}

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Public() @Post("signup") signup(@Body() body: unknown) {
    return this.auth.signup(body);
  }
  @Public() @Post("login") login(@Body() body: unknown) {
    return this.auth.login(body);
  }
  @Get("me") me(@CurrentUser() user: AuthUser) {
    return { user, mode: this.auth.mode };
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
