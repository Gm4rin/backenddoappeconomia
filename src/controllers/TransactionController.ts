import { Request, Response } from "express";
import { z } from 'zod';
import { prisma } from '../lib/prisma.js'; // Removi o .js se estiver usando TS puro

interface TransactionSummary {
    incomes: number;
    expenses: number;
    total: number;
}

export class TransactionController {
    async create(req: Request, res: Response) {
        const createTransactionSchema = z.object({
            description: z.string().min(1),
            amount: z.number().refine(v => v !== 0),
            category: z.string().min(1) 
        });

        try {
            const { description, amount, category } = createTransactionSchema.parse(req.body);
            const transaction = await prisma.transaction.create({
                data: { description, amount, category }
            });
            return res.status(201).json(transaction);
        } catch (error) { 
            return res.status(400).json({ error: "Erro ao criar" });
        }
    }

    async list(req: Request, res: Response) {
        const  { month, year } = req.query;

        let where = {};

        if (month && year) {
            const startDate = new Date(Number(year), Number(month) -1, 1);
            const endDate = new Date(Number(year), Number(month), 0, 23, 59, 59);

            where = {
                date: {
                  gte: startDate,
                  lte: endDate
                }
            };
        }

        const all = await prisma.transaction.findMany({
            where,
            orderBy: { date: 'desc' }
        });
        return res.json(all);
    }

    async summary(req: Request, res: Response) {
        const { month, year } = req.query;

        let where = {};

        if (month && year) {
            const startDate = new Date(Number(year), Number(month) - 1, 1);
            const endDate = new Date(Number(year), Number(month), 0, 23, 59, 59);
            where = { date: { gte: startDate, lte: endDate } };
        }
        
        const transactions = await prisma.transaction.findMany({ where });

            const summary = transactions.reduce((acc, t) => {
               const amount = Number(t.amount);
               if (amount > 0) acc.incomes += amount;
               else acc.expenses += Math.abs(amount);
               acc.total = acc.incomes - acc.expenses;
               return acc;
            }, { incomes: 0, expenses: 0, total: 0 });

            return res.json(summary);
    }

    async delete(req: Request, res: Response) {
        try {
            await prisma.transaction.delete({ where: { id: Number(req.params.id) } });
            return res.status(204).send();
        } catch (error) {
            return res.status(400).json({ error: "Erro ao deletar" });
        }
    } 
}