import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/database/prisma.service';
import { CategoriesRepository } from './categories.repository';

describe('CategoriesRepository', () => {
  let repository: CategoriesRepository;
  let prisma: {
    category: { findMany: jest.Mock };
    transaction: { groupBy: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      category: { findMany: jest.fn() },
      transaction: { groupBy: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesRepository,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    repository = module.get<CategoriesRepository>(CategoriesRepository);
  });

  it('calculates progress from expenses while preserving total transaction amount', async () => {
    prisma.category.findMany.mockResolvedValue([
      {
        id: 'category-1',
        name: 'Food',
        color: '#ffffff',
        icon: 'food',
        goal: 100,
        createdAt: new Date(),
        _count: { transaction: 2 },
      },
    ]);
    prisma.transaction.groupBy.mockResolvedValue([
      { categoryId: 'category-1', type: 'EXPENSE', _sum: { amount: 120 } },
      { categoryId: 'category-1', type: 'INCOME', _sum: { amount: 50 } },
    ]);

    const categories = await repository.getAllCategories('user-1');

    expect(categories[0]).toMatchObject({
      goal: 100,
      totalAmount: 170,
      progress: {
        percentage: 120,
        remaining: -20,
        exceeded: true,
      },
    });
  });

  it('returns zero progress when the category has no goal', async () => {
    prisma.category.findMany.mockResolvedValue([
      {
        id: 'category-1',
        name: 'Food',
        color: '#ffffff',
        icon: 'food',
        goal: 0,
        createdAt: new Date(),
        _count: { transaction: 1 },
      },
    ]);
    prisma.transaction.groupBy.mockResolvedValue([
      { categoryId: 'category-1', type: 'EXPENSE', _sum: { amount: 30 } },
    ]);

    const categories = await repository.getAllCategories('user-1');

    expect(categories[0].progress).toEqual({
      percentage: 0,
      remaining: 0,
      exceeded: false,
    });
  });
});
