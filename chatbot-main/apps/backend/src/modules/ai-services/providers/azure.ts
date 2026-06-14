import { HttpException } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';

interface ChatResponse {
  content: string;
  role: 'system' | 'user' | 'assistant';
}

class AzureOpenAIClient {
  private baseUrl: string = process.env.AZURE_BASE_URL;
  private defaultModel: string = 'gpt-35-turbo';

  // constructor(baseUrl: string, defaultModel: string = 'gpt-4o') {
  //   this.baseUrl = baseUrl;
  //   this.defaultModel = defaultModel;
  // }
  constructor() {}

  /**
   * Helper method for sending requests to the Azure OpenAI API
   */
  private async send<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    apiKey: string,
    payload?: Record<string, any>
  ): Promise<T> {
    try {
      const headers = {
        'Content-Type': 'application/json',
        'api-key': apiKey,
      };

      const config: AxiosRequestConfig = {
        method,
        url: `${this.baseUrl}${path}`,
        headers,
        data: payload,
      };

      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error(
        'Azure OpenAI API Error:',
        error.response?.data || error.message
      );
      throw new HttpException(
        error.response?.data?.error?.message || 'Azure OpenAI API Error',
        error.response?.status || 500
      );
    }
  }

  /**
   * Generate a chat completion using the Azure OpenAI API
   */
  async chat(
    message: { role: 'system' | 'user' | 'assistant'; content: string },
    model: string = this.defaultModel,
    apiKey: string,
    // tools?: any[],
    // functions?: any[],
    history?: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  ): Promise<ChatResponse> {
    // Create messages array from history if provided
    const messages = history ? [...history] : [];

    // Add the current message
    messages.push(message);

    // check for any null values in message history and remove them
    messages.forEach((msg, index) => {
      if (!msg.content) {
        messages.splice(index, 1);
      }
    });

    const payload = {
      model,
      messages,
      // tools,
      // functions,
      temperature: 0.7,
      max_tokens: 2048,
    };

    const url = `/openai/deployments/${model}/chat/completions?api-version=2025-01-01-preview`;
    // const url = `${this.baseUrl}/openai/deployments/${model}/completions?api-version=2024-10-21`;
    try {
      const response = await this.send<{
        choices: { message: { content: string } }[];
      }>('POST', url, apiKey, payload);

      return {
        content:
          response.choices[0]?.message?.content ||
          'No response from Azure OpenAI.',
        role: 'assistant',
      };
    } catch (error) {
      console.error('Error in AzureOpenAIClient.chat:', error);
      throw error;
    }
  }
}

export default AzureOpenAIClient;
