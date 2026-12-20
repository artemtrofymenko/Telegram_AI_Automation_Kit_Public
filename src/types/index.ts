export type RequestType = 'Lead intake' | 'Product inquiry' | 'Support question' | 'Booking request' | 'Internal task';
export type RequestStatus = 'New' | 'In progress' | 'Waiting for customer' | 'Resolved';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Request {
  id: string;
  telegramUsername: string;
  originalMessage: string;
  type: RequestType;
  priority: Priority;
  status: RequestStatus;
  createdAt: Date;
  updatedAt: Date;
  assignedTo: string;
  summary: string;
  classification: string;
  suggestedReply: string;
  internalNotes: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  eventType: 'request_saved' | 'status_updated' | 'notes_updated';
  requestId: string;
  message: string;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[];
  startingAt?: boolean;
}

export interface CaseStudy {
  id: string;
  title: string;
  icon: string;
  exampleMessage: string;
}
