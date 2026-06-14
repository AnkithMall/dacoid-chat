import axios, { AxiosRequestConfig } from 'axios';
import { HttpException } from '@nestjs/common';

interface ChatResponse {
  content: string;
  role: 'system' | 'user' | 'assistant';
}

class GeminiClient {
  private baseUrl: string;

  constructor(baseUrl = 'https://generativelanguage.googleapis.com/v1') {
    this.baseUrl = baseUrl;
  }

  /**
   * Helper method for sending requests to the Gemini API
   */
  private async send<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    apiKey: string,
    payload?: Record<string, any>
  ): Promise<T> {
    try {
      const url = `${this.baseUrl}${path}?key=${apiKey}`;
      const config: AxiosRequestConfig = {
        method,
        url,
        headers: {
          'Content-Type': 'application/json',
        },
        data: payload,
      };

      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error('Gemini API Error:', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.error?.message || 'Gemini API Error',
        error.response?.status || 500
      );
    }
  }

  /**
   * Generate a chat completion using the Gemini API
   */
  async chat(
    message: { role: 'system' | 'user' | 'assistant'; content: string },
    model: string = 'gemini-pro',
    apiKey: string,
    tools?: any[],
    functions?: any[],
    history?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  ): Promise<ChatResponse> {
    // Format messages for Gemini API
    const formatMessage = (msg: { role: string; content: string }) => {
      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      };
    };

    // Format history if available
    let formattedMessages = [];
    if (history && history.length > 0) {
      formattedMessages = history.map(formatMessage);
    }

    // Add current message
    formattedMessages.push(formatMessage(message));

    const payload = {
      contents: formattedMessages,
      generationConfig: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40,
        maxOutputTokens: 2048,
      },
    };

    const response = await this.send<{
      candidates: { content: { parts: { text: string }[] } }[];
    }>('POST', `/models/${model}:generateContent`, apiKey, payload);

    return {
      content:
        response.candidates?.[0]?.content?.parts?.[0]?.text ||
        'No response from Gemini.',
      role: 'assistant',
    };
  }
}

export default GeminiClient;
