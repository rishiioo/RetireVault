// accountsController.js
import { AppError } from '../middleware/error.js';
import { Account } from '../models/accounts.model.js';

export const createAccount = async (req, res) => {
  const { accountType, currency } = req.body;
  const account = new Account({ userId: req.user.id, accountType, currency });
  await account.save();
  res.json({ code: 'ACCOUNT_CREATED', data: account });
};

export const getAccount = async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, userId: req.user.id });
  if (!account) throw new AppError('NOT_FOUND', 404, 'Account not found');
  res.json({ code: 'ACCOUNT_FOUND', data: account });
};

export const closeAccount = async (req, res) => {
  const account = await Account.findOne({ _id: req.params.id, userId: req.user.id });
  if (!account) throw new AppError('NOT_FOUND', 404, 'Account not found');
  if (account.cashBalanceMinor !== 0 || account.reservedCashMinor !== 0) {
    throw new AppError('ACCOUNT_NOT_EMPTY', 400, 'Account has balance');
  }
  account.status = 'closed';
  await account.save();
  res.json({ code: 'ACCOUNT_CLOSED' });
};

export const listAccounts = async (req, res) => {
  const accounts = await Account.find({ userId: req.user.id });
  res.json({ code: 'ACCOUNTS_LIST', data: accounts });
};
