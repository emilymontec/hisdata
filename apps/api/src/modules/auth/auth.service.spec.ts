import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuditService } from '../audit/audit.service';
import { MailService } from '../../common/mail/mail.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuthService } from './auth.service';

jest.mock('bcrypt', () => ({
  compare: jest.fn().mockResolvedValue(true),
  hash: jest.fn().mockResolvedValue('hashed-value'),
}));

describe('AuthService login challenge', () => {
  function createService(nodeEnv: string) {
    const password = 'test-password';
    const user = {
      id: 'user-1',
      email: 'admin@hisdata.local',
      status: 'ACTIVE',
      failedLoginAttempts: 0,
      passwordHash: 'hashed-password',
      firstName: 'Admin',
      lastName: 'HISDATA',
      mustChangePassword: true,
      role: { code: 'ADMIN' },
    };
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue(user),
        update: jest.fn().mockResolvedValue(user),
      },
      loginChallenge: {
        create: jest.fn().mockResolvedValue({ id: 'challenge-1' }),
        delete: jest.fn().mockResolvedValue({ id: 'challenge-1' }),
      },
    };
    const configService = {
      get: jest.fn().mockReturnValue(nodeEnv),
    };
    const auditService = { record: jest.fn().mockResolvedValue(undefined) };
    const mailService = {
      send: jest.fn().mockResolvedValue({ delivered: true, skipped: false, statusCode: 200 }),
    };
    const service = new AuthService(
      prisma as unknown as PrismaService,
      {} as JwtService,
      configService as unknown as ConfigService,
      auditService as unknown as AuditService,
      mailService as unknown as MailService,
    );

    return { service, mailService, prisma, auditService, password, user };
  }

  it('returns the verification code in development', async () => {
    const { service, password, user } = createService('development');

    const result = await service.login({
      email: user.email,
      password,
    });

    expect(result).toMatchObject({
      requiresTwoFactor: true,
      challengeId: 'challenge-1',
    });
    if (!('debugCode' in result)) {
      throw new Error('Expected a development verification code');
    }
    expect(result.debugCode).toMatch(/^\d{6}$/);
  });

  it.each(['test', 'production'])('does not return the verification code in %s', async (nodeEnv) => {
    const { service, password, user } = createService(nodeEnv);

    const result = await service.login({
      email: user.email,
      password,
    });

    expect(result).not.toHaveProperty('debugCode');
  });

  it('keeps the development code available when mail delivery fails', async () => {
    const { service, mailService, password, user } = createService('development');
    mailService.send.mockResolvedValue({
      delivered: false,
      skipped: false,
      statusCode: 400,
      error: 'Sender not validated',
    });

    const result = await service.login({ email: user.email, password });

    expect(result).toMatchObject({ requiresTwoFactor: true });
    expect(result).toHaveProperty('debugCode');
  });

  it('reports a clear error in production when the code cannot be delivered', async () => {
    const { service, mailService, prisma, auditService, password, user } = createService('production');
    mailService.send.mockResolvedValue({
      delivered: false,
      skipped: false,
      statusCode: 400,
      error: 'Sender not validated',
    });

    await expect(service.login({ email: user.email, password })).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );

    expect(prisma.loginChallenge.delete).toHaveBeenCalledWith({ where: { id: 'challenge-1' } });
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'LOGIN_CHALLENGE_DELIVERY_FAILED' }),
    );
  });
});
