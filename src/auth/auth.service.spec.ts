import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

/** Minimal in-memory stand-in for the TypeORM User repository. */
function createMockUserRepository(): Partial<Repository<User>> {
  const rows: User[] = [];
  let nextId = 1;
  return {
    create: (data) => data as User,
    save: (user) => {
      const saved = { ...(user as User), id: nextId++ };
      rows.push(saved);
      return Promise.resolve(saved);
    },
    findOne: (options) => {
      const username = (options?.where as { username?: string })?.username;
      return Promise.resolve(rows.find((r) => r.username === username) ?? null);
    },
  };
}

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: UsersService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: createMockUserRepository(),
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('signed.jwt.token'),
          },
        },
      ],
    }).compile();

    authService = moduleRef.get(AuthService);
    usersService = moduleRef.get(UsersService);
    await usersService.create('alice', 'password123');
  });

  it('returns an access token for valid credentials', async () => {
    const result = await authService.login('alice', 'password123');
    expect(result).toEqual({ access_token: 'signed.jwt.token' });
  });

  it('rejects an unknown username', async () => {
    await expect(authService.login('nobody', 'password123')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects a wrong password', async () => {
    await expect(authService.login('alice', 'wrongpass')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
