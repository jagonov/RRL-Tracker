export interface ReceiptItem {
  description: string;
  amount: number;
}

export interface ReceiptData {
  orNumber: string;
  tin: string;
  supplierName: string;
  supplierAddress: string;
  receiptAmount: number;
  currency: string;
  date: string;
  items: ReceiptItem[];
  category: string;
}

export enum MessageType {
  USER = 'USER',
  BOT = 'BOT',
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  text: string;
  image?: string; // Base64 string
  timestamp: Date;
  isThinking?: boolean;
}

export interface DriveFile {
  id: string;
  name: string;
  thumbnail: string;
  uploadDate: Date;
  size: string;
}

export interface SheetRow extends ReceiptData {
  id: string;
  fileReference: string; // ID of the drive file
}