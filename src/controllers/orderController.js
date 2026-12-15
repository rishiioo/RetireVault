// orderController.js
import { orderService } from '../services/orderService.js';

export const createQuote = async (req, res) => {
  const result = await orderService.createQuote(req.body);
  res.json({ code: 'QUOTE_CREATED', data: result });
};

export const placeOrder = async (req, res) => {
  const result = await orderService.placeOrder(req.body);
  res.json({ code: 'ORDER_PLACED', data: result });
};

export const executeOrder = async (req, res) => {
  const result = await orderService.executeOrder(req.params.id, req.user.id);
  res.json({ code: 'ORDER_EXECUTED', data: result });
};

export const cancelOrder = async (req, res) => {
  const result = await orderService.cancelOrder(req.params.id, req.user.id);
  res.json({ code: 'ORDER_CANCELLED', data: result });
};

export const listOrders = async (req, res) => {
  res.json({ code: 'ORDERS_LIST', data: [] });
};
