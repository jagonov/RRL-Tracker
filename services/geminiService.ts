import { GoogleGenAI, Type } from "@google/genai";
import { ReceiptData } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseReceiptImage = async (base64Image: string): Promise<ReceiptData> => {
  try {
    // Remove header if present (e.g., "data:image/jpeg;base64,")
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: "Analyze this receipt image and extract: OR NUMBER (Official Receipt Number), TIN (Tax Identification Number), SUPPLIER NAME, SUPPLIER ADDRESS, and RECEIPT AMOUNT. Rules: 1. If the OR Number or TIN is uninterpretable, blurred, obscured, or not present, you MUST return the string 'N/A'. 2. Do not guess or hallucinate numbers that are not visible. 3. Also extract date, currency and items.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            orNumber: { type: Type.STRING, description: "The Official Receipt number. Return 'N/A' if unreadable." },
            tin: { type: Type.STRING, description: "Tax Identification Number. Return 'N/A' if unreadable." },
            supplierName: { type: Type.STRING, description: "Name of the merchant/supplier" },
            supplierAddress: { type: Type.STRING, description: "Full address of the supplier" },
            receiptAmount: { type: Type.NUMBER, description: "Total amount paid" },
            currency: { type: Type.STRING, description: "Symbol like $, P, etc." },
            date: { type: Type.STRING, description: "YYYY-MM-DD format" },
            category: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  amount: { type: Type.NUMBER },
                },
              },
            },
          },
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as ReceiptData;
  } catch (error) {
    console.error("Error parsing receipt with Gemini:", error);
    throw error;
  }
};