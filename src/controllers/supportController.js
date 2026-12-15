// supportController.js
export const createTicket = async (req, res) => {
  res.json({ code: 'TICKET_CREATED', data: {} });
};

export const listTickets = async (req, res) => {
  res.json({ code: 'TICKETS_LIST', data: [] });
};

export const getTicket = async (req, res) => {
  res.json({ code: 'TICKET_FOUND', data: {} });
};

export const addMessage = async (req, res) => {
  res.json({ code: 'MESSAGE_ADDED', data: {} });
};
