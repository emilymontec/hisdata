import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomBytes, randomInt, createHash } from 'crypto';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MailService } from '../../common/mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { LoginDto } from './dto/login.dto';
import { VerifyLoginChallengeDto } from './dto/verify-login-challenge.dto';

const MAX_FAILED_ATTEMPTS = 5;
const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_DAYS = 7;
const RESET_TOKEN_TTL_MINUTES = 30;
const LOGIN_CHALLENGE_TTL_MINUTES = 10;
const MAX_CHALLENGE_ATTEMPTS = 5;

// Roles considerados sensibles: además de usuario/contraseña, requieren un código de
// verificación enviado por correo antes de emitir la sesión (segundo factor, MVP "opcional
// para roles sensibles"). Ampliar esta lista es una decisión de seguridad, no solo técnica.
const SENSITIVE_ROLES = ['ADMIN', 'AUDITOR'];

function hashToken(token: string): string {
  // Los refresh/reset tokens y los códigos de verificación se almacenan solo como hash
  // (nunca en texto plano), igual que la contraseña.
  return createHash('sha256').update(token).digest('hex');
}

function generateVerificationCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    private readonly mailService: MailService,
  ) {}

  async login(dto: LoginDto, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { role: true },
    });

    // Mensaje genérico en ambos casos (usuario inexistente o contraseña incorrecta)
    // para no revelar si un correo existe en el sistema.
    const genericError = new UnauthorizedException('Credenciales inválidas.');

    if (!user || user.status !== 'ACTIVE') {
      await this.auditService.record({
        action: 'LOGIN_FAILED',
        metadata: { email: dto.email, reason: 'usuario_no_encontrado_o_inactivo' },
        ipAddress,
      });
      throw genericError;
    }

    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      await this.auditService.record({
        actorUserId: user.id,
        action: 'LOGIN_BLOCKED',
        ipAddress,
      });
      throw new ForbiddenException(
        'Cuenta bloqueada por intentos fallidos. Contacte al administrador.',
      );
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: { increment: 1 } },
      });
      await this.auditService.record({
        actorUserId: user.id,
        action: 'LOGIN_FAILED',
        ipAddress,
      });
      throw genericError;
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0 },
    });

    if (SENSITIVE_ROLES.includes(user.role.code)) {
      const { challenge, code } = await this.createLoginChallenge(
        user.id,
        user.email,
        user.firstName,
      );
      await this.auditService.record({
        actorUserId: user.id,
        action: 'LOGIN_CHALLENGE_SENT',
        ipAddress,
      });
      return {
        requiresTwoFactor: true,
        challengeId: challenge.id,
        ...(this.configService.get('NODE_ENV') === 'development' ? { debugCode: code } : {}),
      };
    }

    return this.completeLogin(user, ipAddress);
  }

  async verifyLoginChallenge(dto: VerifyLoginChallengeDto, ipAddress?: string) {
    const challenge = await this.prisma.loginChallenge.findUnique({
      where: { id: dto.challengeId },
      include: { user: { include: { role: true } } },
    });

    const invalidError = new UnauthorizedException('Código de verificación inválido o expirado.');

    if (!challenge || challenge.usedAt || challenge.expiresAt < new Date()) {
      throw invalidError;
    }

    if (challenge.attempts >= MAX_CHALLENGE_ATTEMPTS) {
      throw new ForbiddenException('Se superó el número máximo de intentos. Solicite un nuevo inicio de sesión.');
    }

    const codeMatches = await bcrypt.compare(dto.code, challenge.codeHash);
    if (!codeMatches) {
      await this.prisma.loginChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw invalidError;
    }

    await this.prisma.loginChallenge.update({
      where: { id: challenge.id },
      data: { usedAt: new Date() },
    });

    return this.completeLogin(challenge.user, ipAddress);
  }

  private async createLoginChallenge(userId: string, email: string, firstName: string) {
    const code = generateVerificationCode();
    const codeHash = await bcrypt.hash(code, 10);

    const challenge = await this.prisma.loginChallenge.create({
      data: {
        userId,
        codeHash,
        expiresAt: new Date(Date.now() + LOGIN_CHALLENGE_TTL_MINUTES * 60 * 1000),
      },
    });

    const delivery = await this.mailService.send({
      to: email,
      toName: firstName,
      subject: 'Tu código de verificación de HISDATA',
      textPart:
        `Hola ${firstName},\n\n` +
        `Tu código de verificación para ingresar a HISDATA es: ${code}\n` +
        `Este código expira en ${LOGIN_CHALLENGE_TTL_MINUTES} minutos.\n\n` +
        'Si no intentaste iniciar sesión, ignora este mensaje y contacta al administrador.',
    });

    // En producción, un código que no pudo enviarse deja al usuario sin forma de completar
    // el segundo factor. Se informa el fallo en lugar de mostrar un formulario inutilizable.
    // En desarrollo se continúa y el código viaja en la respuesta (debugCode) para poder probar.
    if (!delivery.delivered && this.configService.get('NODE_ENV') === 'production') {
      await this.prisma.loginChallenge.delete({ where: { id: challenge.id } }).catch(() => undefined);
      await this.auditService.record({
        actorUserId: userId,
        action: 'LOGIN_CHALLENGE_DELIVERY_FAILED',
        metadata: {
          reason: delivery.skipped ? 'mail_not_configured' : 'provider_error',
          statusCode: delivery.statusCode ?? null,
        },
      });

      throw new ServiceUnavailableException(
        'No pudimos enviar el código de verificación por correo. Contacta al administrador del sistema.',
      );
    }

    return { challenge, code };
  }

  private async completeLogin(
    user: { id: string; email: string; firstName: string; lastName: string; mustChangePassword: boolean; role: { code: string } },
    ipAddress?: string,
  ) {
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.issueTokens(user.id, user.email, user.role.code);

    await this.auditService.record({
      actorUserId: user.id,
      action: 'LOGIN_SUCCESS',
      ipAddress,
    });

    return {
      ...tokens,
      mustChangePassword: user.mustChangePassword,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.code,
      },
    };
  }

  async refresh(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { include: { role: true } } },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Sesión inválida o expirada. Inicie sesión nuevamente.');
    }

    // Rotación: el refresh token usado se revoca y se emite uno nuevo.
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(stored.user.id, stored.user.email, stored.user.role.code);
  }

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim() } });
    // Respuesta idéntica exista o no el usuario, para no filtrar qué correos están registrados.
    if (!user) return;

    const rawToken = randomBytes(32).toString('hex');
    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000),
      },
    });

    await this.auditService.record({ actorUserId: user.id, action: 'PASSWORD_RESET_REQUESTED' });

    const appUrl = this.configService.get<string>('APP_PUBLIC_URL') ?? 'http://localhost:5173';
    const resetLink = `${appUrl}/recuperar-contrasena?token=${rawToken}`;

    const delivery = await this.mailService.send({
      to: user.email,
      toName: user.firstName,
      subject: 'Restablece tu contraseña de HISDATA',
      textPart:
        `Hola ${user.firstName},\n\n` +
        `Recibimos una solicitud para restablecer tu contraseña. Usa este enlace (válido por ` +
        `${RESET_TOKEN_TTL_MINUTES} minutos):\n${resetLink}\n\n` +
        'Si no solicitaste este cambio, ignora este mensaje.',
    });

    // Se mantiene la respuesta genérica exista o no el usuario, pero el fallo de entrega
    // queda auditado para que operaciones detecte credenciales SMTP inválidas o un servidor
    // de correo no configurado.
    if (!delivery.delivered) {
      await this.auditService.record({
        actorUserId: user.id,
        action: 'PASSWORD_RESET_DELIVERY_FAILED',
        metadata: {
          reason: delivery.skipped ? 'mail_not_configured' : 'provider_error',
          statusCode: delivery.statusCode ?? null,
        },
      });
    }

    // Además del envío real por SMTP, se devuelve el token aquí mismo SOLO en entornos no
    // productivos, para poder probar el flujo completo sin depender de una bandeja de correo real.
    if (this.configService.get('NODE_ENV') !== 'production') {
      return { debugToken: rawToken };
    }
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const stored = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('El enlace de recuperación es inválido o expiró.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: stored.userId },
        data: { passwordHash, failedLoginAttempts: 0, mustChangePassword: false },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: stored.id },
        data: { usedAt: new Date() },
      }),
      // Revoca todas las sesiones activas al cambiar la contraseña.
      this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    await this.auditService.record({ actorUserId: stored.userId, action: 'PASSWORD_RESET_COMPLETED' });
  }

  private async issueTokens(userId: string, email: string, roleCode: string) {
    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, roleCode },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: ACCESS_TOKEN_TTL,
      },
    );

    const rawRefreshToken = randomBytes(40).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: hashToken(rawRefreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken: rawRefreshToken };
  }
}
