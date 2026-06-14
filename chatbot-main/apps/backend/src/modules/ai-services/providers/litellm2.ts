// import { Injectable } from '@nestjs/common';
// import axios from 'axios';
// import { SettingsService } from '../../settings/settings.service';

// export type Role = 'system' | 'user' | 'assistant' | 'function';
// export interface Message {
//   role: Role;
//   content: string | null;
// }

// type BaseMessage = {
//   role: 'system' | 'user' | 'assistant' | 'tool';
//   content: string | null;
// };

// type AssistantWithToolCalls = BaseMessage & {
//   role: 'assistant';
//   tool_calls: Array<{
//     id: string;
//     type: 'function';
//     function: {
//       name: string;
//       arguments: string;
//     };
//   }>;
// };

// type ToolResponseMessage = BaseMessage & {
//   role: 'tool';
//   tool_call_id: string;
//   created_at?: string;
// };

// type ChatMessage = BaseMessage | AssistantWithToolCalls | ToolResponseMessage;

// @Injectable()
// export class LiteLLMService {
//   constructor(private readonly settingsService: SettingsService) {}

//   async chat({
//     messages,
//     model,
//     provider,
//     apiKey,
//     tools = [],
//     account_id,
//   }: {
//     messages: ChatMessage[];
//     model: string;
//     provider: string;
//     apiKey: string;
//     tools?: any[];
//     account_id: string;
//   }) {
//     let response;
//     try {
//       if (provider === 'DacoidChat') {
//         const url = 'http://k8so4wocssggo8ww8wgsgwgs.20.84.49.239.sslip.io/v1/chat/completions';
//         const llapikey = process.env.LITELLM_API_KEY;
//         const check = model.slice(0, 5);
//         const modelProvider = check === 'azure' ? `${model}-dacoid` : model;

//         if (tools.length === 0) {
//           response = await axios.post(
//             url,
//             {
//               model: modelProvider,
//               messages: messages,
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 Authorization: `Bearer ${llapikey || 'dummy-key'}`
//               },
//             },
//           );
//         } else {
//           response = await axios.post(
//             url,
//             {
//               model: modelProvider,
//               messages: messages,
//               functions: tools,
//               function_call: 'auto',
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 Authorization: `Bearer ${llapikey || 'dummy-key'}`,
//               },
//             },
//           );
//         }
//       } else if (provider === 'azure') {
//         const { apiKey: azureApiKey } = await this.settingsService.getApiKeyByAcctID(account_id, 'azure');
//         if (!azureApiKey) {
//           throw new Error('Azure API key not found in settings');
//         }

//         const url = `https://${model}.openai.azure.com/openai/deployments/${model}/chat/completions?api-version=2024-02-15-preview`;
//         if (tools.length === 0) {
//           response = await axios.post(
//             url,
//             {
//               messages: messages,
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 'api-key': azureApiKey
//               },
//             },
//           );
//         } else {
//           response = await axios.post(
//             url,
//             {
//               messages: messages,
//               functions: tools,
//               function_call: 'auto',
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 'api-key': azureApiKey
//               },
//             },
//           );
//         }
//       } else if (provider === 'openai') {
//         const { apiKey: openaiApiKey } = await this.settingsService.getApiKeyByAcctID(account_id, 'openai');
//         if (!openaiApiKey) {
//           throw new Error('OpenAI API key not found in settings');
//         }

//         const url = 'https://api.openai.com/v1/chat/completions';
//         if (tools.length === 0) {
//           response = await axios.post(
//             url,
//             {
//               model: model,
//               messages: messages,
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${openaiApiKey}`
//               },
//             },
//           );
//         } else {
//           response = await axios.post(
//             url,
//             {
//               model: model,
//               messages: messages,
//               functions: tools,
//               function_call: 'auto',
//             },
//             {
//               headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${openaiApiKey}`
//               },
//             },
//           );
//         }
//       }

//       const choice = response.data.choices?.[0]?.message;

//       return {
//         role: 'assistant' as const,
//         content: choice?.content || '',
//         tool_calls: choice?.function_call || [],
//       };

//     } catch (error) {
//       console.error('Chat API Error:', error?.response?.data || error.message);
//       throw new Error(`Failed to connect to ${provider} API.`);
//     }
//   }
// }

import { Injectable } from '@nestjs/common';
import axios from 'axios';

export type Role = 'system' | 'user' | 'assistant' | 'function';
export interface Message {
  role: Role;
  content: string | null;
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

@Injectable()
export class LiteLLMService {
  async chat({
    messages,
    model,
    provider,
    apiKey,
    tools = [],
  }: {
    messages: ChatMessage[];
    model: string;
    provider: string;
    apiKey: string;
    tools?: any[];
  }) {
    const url =
      process.env.LITELLM_BASE_URL ||
      'http://localhost:4000/v1/chat/completions';
    const llapikey = process.env.LITELLM_API_KEY;

    let modelProvider;
    let check;

    if (provider == 'DacoidChat') {
      check = model.slice(0, 5);
      if (check == 'azure') {
        modelProvider = model + '-dacoid';
      } else {
        modelProvider = model;
      }
    } else if (provider === 'azure') {
      modelProvider = provider + '/' + model + '-dacoid';
    } else if (provider === 'openai') {
      modelProvider = model;
    }
    console.log('This is the model and provider', modelProvider);

    let response;
    try {
      //When tool call is zero
      if (tools.length == 0) {
        response = await axios.post(
          url,
          {
            model: modelProvider,
            messages: messages,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${llapikey || 'dummy-key'}`,
            },
          },
        );
      }

      // When tool call is not empty
      else {
        response = await axios.post(
          url,
          {
            model: modelProvider,
            messages: messages,
            functions: tools,
            function_call: 'auto',
          },
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${llapikey || 'dummy-key'}`,
            },
          },
        );
      }

      const choice = response.data.choices?.[0]?.message;

      return {
        role: 'assistant' as const,
        content: choice?.content || '',
        tool_calls: choice?.function_call || [],
      };
    } catch (error) {
      console.error(
        'LiteLLM Proxy Error:',
        error?.response?.data || error.message,
      );
      throw new Error('Failed to connect to LiteLLM proxy.');
    }
  }
}
