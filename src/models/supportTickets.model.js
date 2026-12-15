// supportTickets.model.js
import mongoose from 'mongoose';
const { Schema } = mongoose;

const supportTicketSchema = new Schema({
  ticketId: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  status: { type: String, enum: ['open', 'closed', 'in_progress'], default: 'open' },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  messages: [{
    message: String,
    senderId: { type: Schema.Types.ObjectId, ref: 'User' },
    internal: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

supportTicketSchema.index({ ticketId: 1 }, { unique: true });
supportTicketSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);
export default SupportTicket;
