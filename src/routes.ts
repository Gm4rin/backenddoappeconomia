import { Router } from 'express';
import { TransactionController } from './controllers/TransactionController.js';

const routes = Router();
const transactionController = new TransactionController();

routes.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Backend de Finanças Rodando!' });
});

routes.post('/transactions', (req, res) =>  transactionController.create(req, res));
routes.get('/transactions', (req, res) => transactionController.list(req, res));
routes.get('/transactions/summary', (req, res) => transactionController.summary(req, res));
routes.delete('/transactions/:id', (req, res) => transactionController.delete(req, res));

export { routes };
