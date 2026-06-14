import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { SettingsService } from '../../settings/settings.service';
import { createClient } from '@supabase/supabase-js';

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
  private supabase;

  constructor(private readonly settingsService: SettingsService) {
    this.supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );
  }

  private async updateTokenCount(accountId: string, totalTokens: number) {
    try {
      // Get current account data
      const { data: account, error: getError } = await this.supabase.rpc(
        'get_user_account',
        { p_user_id: accountId },
      );

      if (getError) {
        console.error('Error getting user account:', getError);
        return;
      }

      if (!account) {
        console.error('User account not found:', accountId);
        return;
      }

      // Calculate new total token count
      const currentTotalTokens = account.token_count || 0;
      const newTotalTokenCount = currentTotalTokens + totalTokens;

      // Get current token_deduct and credit_count
      let currentTokenDeduct = account.token_deduct || 0; // Assuming token_deduct is available
      let currentCreditCount = account.credit_count || 0; // Assuming credit_count is available

      // Add current tokens to token_deduct pool
      currentTokenDeduct += totalTokens;

      // Deduct credits based on 10000 token threshold
      const tokensPerCredit = 10000;
      let creditsDeducted = 0;

      while (currentTokenDeduct >= tokensPerCredit) {
        if (currentCreditCount <= 0) {
          break;
        }
        currentTokenDeduct -= tokensPerCredit;
        currentCreditCount--;
        creditsDeducted++;
      }

      console.log('Initial Total Tokens:', currentTotalTokens);
      console.log('Tokens from request:', totalTokens);
      console.log('New Total Tokens:', newTotalTokenCount);
      console.log('Initial Token Deduct:', account.token_deduct);
      console.log('New Token Deduct:', currentTokenDeduct);
      console.log('Initial Credits:', account.credit_count);
      console.log('New Credits:', currentCreditCount);
      console.log('Credits Deducted:', creditsDeducted);

      // Update token_count, token_deduct, and credit_count in the database
      // Note: Ideally, this would be a single RPC/database transaction for atomicity.
      // Using separate RPCs for now based on provided functions.

      // Update total token count
      const { data: updatedTokenAccount, error: updateTokenError } =
        await this.supabase.rpc('update_account_tokens', {
          p_user_id: accountId,
          p_new_token_count: newTotalTokenCount,
        });

      if (updateTokenError) {
        console.error('Error updating total token count:', updateTokenError);
        // Continue to try updating deduct and credits, but log the error
      } else {
        console.log(
          'Updated Total Token count:',
          updatedTokenAccount?.token_count,
        );
      }

      // Update token_deduct
      const { data: updatedDeductAccount, error: updateDeductError } =
        await this.supabase.rpc('update_token_deduct', {
          // Using your new RPC
          p_user_id: accountId,
          p_new_token_deduct: currentTokenDeduct,
        });

      if (updateDeductError) {
        console.error('Error updating token deduct:', updateDeductError);
        // Continue to try updating credits, but log the error
      } else {
        console.log(
          'Updated Token Deduct count:',
          updatedDeductAccount?.token_deduct,
        );
      }

      // Update credit count if credits were deducted
      if (
        creditsDeducted > 0 ||
        currentCreditCount !== (account.credit_count || 0)
      ) {
        // Also update if credit count explicitly becomes 0
        const { data: updatedCreditAccount, error: updateCreditError } =
          await this.supabase.rpc('update_account_credits', {
            // Using your existing RPC
            p_user_id: accountId,
            p_new_credit_count: Math.max(0, currentCreditCount),
          });

        if (updateCreditError) {
          console.error('Error updating credit count:', updateCreditError);
        } else {
          console.log(
            'Updated Credit count:',
            updatedCreditAccount?.credit_count,
          );
        }
      }
    } catch (error) {
      console.error('Error in updateTokenCount:', error);
    }
  }

  async chat({
    messages,
    model,
    provider,
    apiKey,
    tools = [],
    account_id,
  }: {
    messages: ChatMessage[];
    model: string;
    provider: string;
    apiKey: string;
    tools?: any[];
    account_id: string;
  }) {
    let response;
    try {
      // --- Credit Limit Check ---
      const { data: account, error: getAccountError } = await this.supabase.rpc(
        'get_user_account',
        { p_user_id: account_id },
      );

      if (getAccountError) {
        console.error(
          'Error fetching account for credit check:',
          getAccountError,
        );
        // Depending on desired behavior, could throw error or proceed cautiously.
        // Throwing error to strictly enforce limit.
        throw new Error('Failed to retrieve account data for credit check.');
      }

      if (!account || (account.credit_count || 0) <= 0) {
        console.warn(
          `Credit limit reached for account: ${account_id}. Credit count: ${account?.credit_count}`,
        );
        throw new Error('Credit limit reached. Please top up your credits.');
      }
      // --- End Credit Limit Check ---

      if (provider === 'DacoidChat') {
        const url =
          process.env.LITELLM_BASE_URL ||
          'http://localhost:4000/v1/chat/completions';
        const llapikey = process.env.LITELLM_API_KEY;
        const check = model.slice(0, 5);
        const modelProvider = check === 'azure' ? `${model}-dacoid` : model;

        if (tools.length === 0) {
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

          // Update token count after successful response
          if (response.data?.usage?.total_tokens) {
            console.log(response.data?.usage, 'Token count');

            await this.updateTokenCount(
              account_id,
              response.data.usage.total_tokens,
            );
          }

          return {
            content: response.data.choices[0]?.message?.content || null,
            role: 'assistant' as const,
            usage: {
              prompt_tokens: response.data.usage?.prompt_tokens,
              completion_tokens: response.data.usage?.completion_tokens,
              total_tokens: response.data.usage?.total_tokens,
              prompt_token_details: {
                cached_tokens:
                  response.data.usage?.prompt_token_details?.cached_tokens,
              },
            },
          };
        } else {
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

          // Update token count after successful response
          if (response.data?.usage?.total_tokens) {
            await this.updateTokenCount(
              account_id,
              response.data.usage.total_tokens,
            );
          }

          return {
            content: response.data.choices[0]?.message?.content || null,
            role: 'assistant' as const,
            tool_calls: response.data.choices[0]?.message?.function_call,
            usage: {
              prompt_tokens: response.data.usage?.prompt_tokens,
              completion_tokens: response.data.usage?.completion_tokens,
              total_tokens: response.data.usage?.total_tokens,
              prompt_token_details: {
                cached_tokens:
                  response.data.usage?.prompt_token_details?.cached_tokens,
              },
            },
          };
        }
      } else if (provider === 'azure') {
        const { apiKey: azureApiKey } =
          await this.settingsService.getApiKeyByAcctID(account_id, 'azure');
        if (!azureApiKey) {
          throw new Error('Azure API key not found in settings');
        }

        const url = `https://${model}.openai.azure.com/openai/deployments/${model}/chat/completions?api-version=2024-02-15-preview`;
        if (tools.length === 0) {
          response = await axios.post(
            url,
            {
              messages: messages,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'api-key': azureApiKey,
              },
            },
          );
        } else {
          response = await axios.post(
            url,
            {
              messages: messages,
              functions: tools,
              function_call: 'auto',
            },
            {
              headers: {
                'Content-Type': 'application/json',
                'api-key': azureApiKey,
              },
            },
          );
        }
      } else if (provider === 'openai') {
        const { apiKey: openaiApiKey } =
          await this.settingsService.getApiKeyByAcctID(account_id, 'openai');
        if (!openaiApiKey) {
          throw new Error('OpenAI API key not found in settings');
        }

        const url = 'https://api.openai.com/v1/chat/completions';
        if (tools.length === 0) {
          response = await axios.post(
            url,
            {
              model: model,
              messages: messages,
            },
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${openaiApiKey}`,
              },
            },
          );
        } else {
          response = await axios.post(
            url,
            {
              model: model,
              messages: messages,
              functions: tools,
              function_call: 'auto',
            },
            {
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${openaiApiKey}`,
              },
            },
          );
        }
      }

      const choice = response.data.choices?.[0]?.message;

      return {
        role: 'assistant' as const,
        content: choice?.content || '',
        tool_calls: choice?.function_call || [],
      };
    } catch (error) {
      console.error('Chat API Error:', error?.response?.data || error.message);
      throw new Error(`Failed to connect to ${provider} API.`);
    }
  }
}
