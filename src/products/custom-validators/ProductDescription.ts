// src/products/custom-validators/ProductDescription.ts
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
import { Groq } from 'groq-sdk/client.mjs';

@ValidatorConstraint({
  name: 'ProductDescription',
  async: true
})
export class ProductDescription implements ValidatorConstraintInterface
{
  message: string = '';
  async validate(description: string) {
  dotenv.config();

  // const apiKey = process.env.GEMINI_API_KEY;
  // if (!apiKey) {
  //   throw new Error('GEMINI_API_KEY is not defined');
  // }
  // const genAI = new GoogleGenerativeAI(apiKey);
  // const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const prompt = `Given the description provided below,
    check if it means something to a user perspective and
    that it doesn't contain any offensive content or
    vague informations
    \\n \\n the description: "${description}"
    \\n if you think the description is
    valid, please return "valid" otherwise type "invalid"
    + the reason why you think it's invalid
    \\n the response should be sent in a human-readable
    format, since it will be used to send feedback to the
    client`;
    
  // const result = await model.generateContent(prompt);
  const result = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
  });
// <  const response = result.response;
//   const isValid = !response.text().toLowerCase().includes('invalid');>

  const text = result.choices[0]?.message?.content || '';
  const isValid = !text.toLowerCase().includes('invalid');
  
  if (!isValid) this.message = text;
  return isValid;
  }
  defaultMessage() {
    return this.message;
  }
}