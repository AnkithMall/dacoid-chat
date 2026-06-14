import { HttpException } from '@nestjs/common';
import axios, { AxiosRequestConfig } from 'axios';

interface ChatResponse {
  content: string;
  role: 'system' | 'user' | 'assistant';
}
type BaseMessage = {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
};

type AssistantWithToolCalls = BaseMessage & {
  role: 'assistant';
  tool_calls: Array<{
    id: string;
    type: 'function';
    function: {
      name: string;
      arguments: string;
    };
  }>;
};

type ToolResponseMessage = BaseMessage & {
  role: 'tool';
  tool_call_id: string;
  created_at?: string;
};

type ChatMessage = BaseMessage | AssistantWithToolCalls | ToolResponseMessage;

class OpenAIClient {
  private baseUrl: string;

  constructor(baseUrl = 'https://api.openai.com/v1') {
    this.baseUrl = baseUrl;
  }

  /**
   * Helper method for sending requests to the OpenAI API
   * @param method - HTTP method
   * @param path - API path
   * @param apiKey - API key for OpenAI
   * @param payload - Request payload
   * @returns OpenAI API response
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
        Authorization: `Bearer ${apiKey}`,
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
      console.error('OpenAI API Error:', error.response?.data || error.message);
      throw new HttpException(
        error.response?.data?.error?.message || 'OpenAI API Error',
        error.response?.status || 500
      );
    }
  }

  /**
   * Generate a completion using the OpenAI API
   * @param prompt - Input prompt
   * @param model - Model ID (default: gpt-4-turbo)
   * @param apiKey - API key for OpenAI
   * @returns Response from OpenAI API
   */
  async generateCompletion(
    prompt: string,
    model = 'gpt-4-turbo',
    apiKey: string
  ): Promise<string> {
    const payload = { model, prompt };
    const response = await this.send<{ choices: { text: string }[] }>(
      'POST',
      '/completions',
      apiKey,
      payload
    );

    return response.choices[0]?.text || 'No response from OpenAI.';
  }

  /**
   * Generate a chat completion using the OpenAI API
   * @param message - Input message
   * @param model - Model ID (default: gpt-4-turbo)
   * @param apiKey - API key for OpenAI
   * @returns Response from OpenAI API
   */

  async chat(
    message: { role: 'system' | 'user' | 'assistant'; content: string },
    model: string = 'gpt-4-turbo',
    apiKey: string,
    tools: any[] = [],
    functions: any[] = [],
    history?: ChatMessage[],
  ): Promise<ChatResponse> {

    // Create messages array from history if provided
    const messages = history ? [...history] : [];

    // Add the current message
    messages.push(message);

    // check for any null values in message history and remove them
    // messages.forEach((msg, index) => {
    //   if (!msg.content) {
    //     messages.splice(index, 1);
    //   }
    // });

    const payload = { 
      model, 
      messages, 
      tools, 
    };
    const response = await this.send<{
      choices: {
        message: {
          content: string | null;
          tool_calls?: {
            id: string;
            type: 'function';
            function: {
              name: string;
              arguments: string;
            };
          }[];
        };
      }[];
    }>('POST', '/chat/completions', apiKey, payload);
    
    const tool_calls = response.choices[0]?.message?.tool_calls;

    const obj={
      role: 'assistant',
      content:response.choices[0]?.message?.content || null,
      tool_calls,
    } as ChatResponse;

    return obj;
  }
}

export default OpenAIClient;
