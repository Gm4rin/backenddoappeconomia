import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

export const getExpensesByCategory = async () => {
  const expenses = await prisma.transaction.groupBy({
    by: ['category'],
      _sum: {
        amount: true,
  },
where: {
  amount: {
    lt: 0
 }
    }
 });

 return expenses;
}