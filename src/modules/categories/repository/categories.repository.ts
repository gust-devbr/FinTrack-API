import { PrismaService } from '@/database/prisma.service';
import { Injectable } from '@nestjs/common';

import { ICategoriesRepository } from './interface-categories.repository';

import { Category } from '../entities/category.entity';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { ResponseCategoriesData } from '../dto/response/response-categories.dto';

@Injectable()
export class CategoriesRepository implements ICategoriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getAllCategories(userId: string): Promise<ResponseCategoriesData[]> {
    const categories = await this.prisma.category.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        color: true,
        icon: true,
        goal: true,
        createdAt: true,
        _count: {
          select: {
            transaction: true,
          },
        },
      },
    });

    const totals = await this.prisma.transaction.groupBy({
      by: ['categoryId', 'type'],
      where: { userId },
      _sum: {
        amount: true,
      },
    });

    const totalsByCategory = new Map<
      string,
      { totalAmount: number; expenseAmount: number }
    >();

    for (const item of totals) {
      const amounts = totalsByCategory.get(item.categoryId) ?? {
        totalAmount: 0,
        expenseAmount: 0,
      };
      const amount = item._sum.amount ?? 0;
      amounts.totalAmount += amount;
      if (item.type === 'EXPENSE') amounts.expenseAmount += amount;
      totalsByCategory.set(item.categoryId, amounts);
    }

    return categories.map((category) => {
      const total = totalsByCategory.get(category.id);
      const spent = total?.expenseAmount ?? 0;
      const goal = category.goal;

      return {
        id: category.id,
        name: category.name,
        color: category.color,
        icon: category.icon,
        goal,
        createdAt: category.createdAt,
        transactionCount: category._count.transaction,
        totalAmount: total?.totalAmount ?? 0,
        progress: {
          percentage: goal > 0 ? (spent / goal) * 100 : 0,
          remaining: goal > 0 ? goal - spent : 0,
          exceeded: goal > 0 && spent > goal,
        },
      };
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return await this.prisma.category.findFirst({ where: { name } });
  }

  async findById(id: string): Promise<Category | null> {
    return await this.prisma.category.findFirst({ where: { id } });
  }

  async create(
    data: CreateCategoryDto & { userId: string },
  ): Promise<Category> {
    return await this.prisma.category.create({ data });
  }

  async update({
    id,
    ...data
  }: UpdateCategoryDto & { id: string }): Promise<Category> {
    return await this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }
}
