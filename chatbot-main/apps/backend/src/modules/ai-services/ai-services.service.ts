import { HttpException, Injectable } from '@nestjs/common';
import OpenAIClient from './providers/openai';
import { OpenAI } from 'openai';
import * as fs from 'fs';
import AzureOpenAIClient from './providers/azure';
import GeminiClient from './providers/gemini';
import { Model } from 'mongoose';
import { Bot } from '../bot/entities/bot.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Thread } from '../thread/entities/thread.entity';
import { v4 as uuidv4 } from 'uuid';
import axios from "axios";
import { LiteLLMService } from './providers/litellm.service';
import { ChatCompletionDto } from './dto/chat-completion.dto';
import { createClient } from '@supabase/supabase-js';
import { OpenAIEmbeddings } from "@langchain/openai";
import { ToolCallIntegrationKeyService } from '../tool_call_integration/services/tool-call-integration-key.service';
import { format, parse } from 'path';
import { start } from 'repl';
import { DateTime } from "luxon";

const pdfParse = require('pdf-parse');

interface UploadVectorStoreDTO {
  provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat';
  assistantId: string;
  files: Express.Multer.File[];
  account?: string;
}

interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

interface ChatResponse {
  content: string;
  role: 'system' | 'user' | 'assistant';
  tool_calls?: ToolCall[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
    prompt_token_details?: {
      cached_tokens?: number;
    };
  };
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
export class AiServicesService {
  private openai: OpenAIClient;
  private gemini: GeminiClient;
  private azure: AzureOpenAIClient;
  private openAi: OpenAI;

  constructor(
    @InjectModel(Bot.name) private botModel: Model<Bot>,
    @InjectModel(Thread.name) private threadModel: Model<Thread>,
    private readonly liteLLMService: LiteLLMService,
    private readonly toolCallIntegrationKeyService: ToolCallIntegrationKeyService
  ) {
    this.openai = new OpenAIClient();
    this.gemini = new GeminiClient();
    this.azure = new AzureOpenAIClient();
    this.openAi = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  private async generateAIMessage(description?: string, account?: string, assistantId?:string): Promise<string> {
    if (!description) {
      return "Hello, how may I assist you today?";
    }

    try {
      const response = await this.liteLLMService.chat({
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that generates very concise first messages for chatbots. Follow these rules strictly:\n1. Keep the message under 15 words\n2. Make it welcoming and professional\n3. Focus on the main purpose of the bot\n4. Avoid unnecessary details or explanations\n5. Start with a greeting"
          },
          {
            role: "user",
            content: `Generate a very short and welcoming first message for a chatbot with this description: ${description}`
          }
        ],
        model: "azure/o3-mini",
        provider: "DacoidChat",
        apiKey: process.env.OPENAI_API_KEY,
        account_id: account || 'default'
      });

      const generatedMessage = response.content || "Hello, how may I assist you today?";
      
      // Save the generated message in the bot's AIMessage field

      await this.botModel.updateOne(
        { asst_id: assistantId },
        { $set: { AIMessage: generatedMessage } }
      );

      return generatedMessage;
    } catch (error) {
      console.error("Error generating AI message:", error);
      return "Hello, how may I assist you today?";
    }
  }

  async createAssistant(data: {
    name: string;
    description?: string; 
    model: string;        
    botModel: string;
    provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat';
    instructions?: string;
    functions?: any[];
    account?: string;
    firstMessage?: string;
    default_values?: any;
    AIMessage?: any;
    previewTitle?: any;
    previewDescription?: any;
  }) {
    const assistant = new this.botModel({
      asst_id: uuidv4(),
      name: data.name,
      description: data.description,
      botModel: data.botModel,
      provider: data.provider,
      firstMessage: data.firstMessage ,
      functions: data.functions,
      default_values:data.default_values,
      account: data.account || 'default',
      creation_date: new Date(),
      last_updated: new Date(),
    });
    if(data.AIMessage) assistant.AIMessage=data.AIMessage
    if(data.previewDescription) assistant.previewDescription=data.previewDescription;
    if(data.previewTitle) assistant.previewTitle

    console.log("Before finally saving assistant",assistant);
    await assistant.save();
    return assistant;
  }

  async listAssistants(account: string = 'default') {
    const assistants = await this.botModel.find({ account });
    return assistants;
  }

  async retrieveAssistant(assistantId: string) {
    const assistant = await this.botModel.findOne({ asst_id: assistantId });
    if (!assistant) {
      throw new Error('Assistant not found');
    }
    return assistant;
  }

 async updateAssistant(
  assistantId: string,
  data: {
    name?: string;
    description?: string;
    model?: string;
    botModel?: string;
    provider?: 'openai' | 'gemini' | 'azure' | 'DacoidChat';
    account?: string;
    instructions?: string;
      tools?: any[];
    functions?: any[];
    firstMessage?: string;
    suggestions?: any[];
    params?: any[];
    default_values?: any;
    isFormEnabled?: boolean;
  }
  ) {
    const assistant = await this.botModel.findOne({ asst_id: assistantId });
    if (!assistant) {
      throw new Error('Assistant not found');
    }

    console.log('Functions => ', data.functions);

    if (data.name) assistant.name = data.name;
    assistant.description = data.description;
    assistant.AIMessage=await this.generateAIMessage(data.description, data.account, assistantId);
    if (data.model || data.botModel) assistant.botModel = data.model || data.botModel;
    if (data.provider) assistant.provider = data.provider;
    if (data.account) assistant.account = data.account;
    if (data.functions) assistant.functions = data.functions;
    assistant.firstMessage = data.firstMessage;
    if (data.default_values) assistant.default_values = data.default_values;
    if (data.suggestions) assistant.suggestions = data.suggestions;
    if (data.params) assistant.params = data.params;
    if (typeof data.isFormEnabled === 'boolean') assistant.isFormEnabled = data.isFormEnabled;

    assistant.last_updated = new Date();

    await assistant.save();
    return assistant;
  }

  async deleteAssistant(assistantId: string) {
    const assistant = await this.botModel.findOne({ asst_id: assistantId });
    if (!assistant) {
      throw new Error('Assistant not found');
    }
    await assistant.deleteOne();
    return { success: true };
  }


  async createThread(
    asst_id: string,
    metadata?: Record<string, any>,
    account?: string
  ) {
    const assistant = await this.botModel.findOne({
      asst_id: asst_id,
    });
    if (!assistant) {
      throw new Error('Assistant not found');
    }

    let aiMessage = "";
    if(!assistant.firstMessage){
      // First try to use the saved AIMessage
      if(assistant.AIMessage) {
        aiMessage = assistant.AIMessage;
      } else {
        // If no saved AIMessage, generate a new one
        aiMessage = await this.generateAIMessage(assistant.description, account,asst_id);
      }
    }
    
    
    const thread = new this.threadModel({
      thread_id: uuidv4(),
      asst_id: asst_id,
      status: 'created',
      messages: [],
      firstMessage:assistant.firstMessage || aiMessage,
      variables: [],
      creation_date: new Date(),
      last_updated: new Date(),
      account: account || 'default',
      ...metadata,
    });

    console.log("Thread just before getting saved",thread);
    

    await thread.save();
    return thread;
  }

  async deleteThread(threadId: string) {
    const thread = await this.threadModel.findOne({ thread_id: threadId });
    if (!thread) {
      throw new Error('Thread not found');
    }
    await thread.deleteOne();
    return { success: true };
  }

  async addMessage(
    threadId: string,
    provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    content: string,
    role: 'user' | 'assistant',
    apiKey: string
  ) {
    const thread = await this.threadModel.findOne({ thread_id: threadId });
    if (!thread) {
      throw new Error('Thread not found');
    }
    
    
    

    const messages = thread.messages;
  
    const assistant = await this.botModel.findOne({
      asst_id: thread.asst_id,
    });
    if (!assistant) {
      throw new Error('Assistant not found');
    }

  
    const currentMessage = {
      content,
      role,
      created_at: new Date().toISOString(),
    };
    messages.push(currentMessage);
  
    if (role === 'user') {
      const formattedHistory = messages.map((msg) => ({
        role: msg.role as 'system' | 'user' | 'assistant',
        content: msg.content,
      }));
  
      console.log("Assistant Data",JSON.stringify(assistant,null,2));
      
      const model = assistant.botModel;
      const provider= assistant.provider;
      const description = assistant.description;
      const accountId= assistant.account;
      const functions =[];

      // let knowledgeContext = '';
      // const kbResults = await this.searchSupabaseKnowledgeBase(content, assistant.asst_id);
      // console.log("Vector Store result",kbResults);
      
      // if (kbResults && kbResults.length > 0) {
      //   knowledgeContext = kbResults.map((res) => res.content).join('\n\n');
      //   console.log("Knowledge Context",knowledgeContext);
      // }

      let knowledgeContext = '';

      // Existing file search
      const kbResults = await this.searchSupabaseKnowledgeBase(content, assistant.asst_id);
      console.log("Vector Store result", kbResults);

      // Add FAQ search
      const faqResults = await this.searchFaqKnowledgeBase(
        content, 
        assistant.asst_id
      );
      console.log("FAQ search results", faqResults);

      // Combine contexts
      const contexts = [];

      if (kbResults && kbResults.length > 0) {
        const fileContext = kbResults.map((res) => `[File] ${res.content}`).join('\n\n');
        contexts.push(fileContext);
      }

      if (faqResults && faqResults.length > 0) {
        const faqContext = faqResults.map((res) => `[FAQ] Q: ${res.question}\nA: ${res.answer}`).join('\n\n');
        contexts.push(faqContext);
      }

      knowledgeContext = contexts.join('\n\n---\n\n');
      console.log("Knowledge Context", knowledgeContext);

      // Support both Map and plain object for client_details
      let currentDateTime = undefined;
      let timezone = undefined;
      if (thread.client_details) {
        if (thread.client_details instanceof Map) {
          currentDateTime = thread.client_details.has('currentDateTime') ? thread.client_details.get('currentDateTime') : undefined;
          timezone = thread.client_details.has('timezone') ? thread.client_details.get('timezone') : undefined;
        } else {
          currentDateTime = thread.client_details.currentDateTime;
          timezone = thread.client_details.timezone;
        }
      }
      console.log("current timezone", timezone);
      console.log("Thread in add Message", thread.client_details);
      

      // Create a more focused system message that enforces the bot's specific purpose
      const systemPrompt = {
        role: 'system' as 'system' | 'user' | 'assistant',
        content: `You are a specialized chatbot assistant with a specific purpose: ${description}
        IMPORTANT GUIDELINES:
        1. Only respond to queries that are directly related to your purpose
        2. If a query is outside your domain, politely inform the user that it's outside your scope
        3. Stay focused on your specific purpose and avoid generic responses
        4. Use your knowledge base when available to provide accurate information
        5. When the user refers to dates like 'tomorrow', 'day after tomorrow', 'next Monday', or any other relative date, always resolve these to an exact date using the user's current date and timezone provided below. Return the resolved date in ISO 8601 format (YYYY-MM-DDTHH:mm:ss) in any function/tool call or response that requires a date.
        User's currentDateTime: ${currentDateTime || 'unknown'}
        User's timezone: ${timezone || 'unknown'}
        ${knowledgeContext ? `\nRelevant Knowledge Base Information:\n${knowledgeContext}\n\nUse this information to provide accurate and specific answers. If the information doesn't fully answer the question, say so and provide what you can from the available information.\n6. Keep all responses concise and to the point. Do not exceed 5 lines unless absolutely necessary.` : ''}`
      };

      const fullHistory = [systemPrompt, ...formattedHistory];

        const tools= (assistant.functions || []).map(func => {
            const properties = {};
            const required = [];
        
            func.variables.forEach(variable => {
              properties[variable.variableName] = {
                type: "string",
                description: variable.variableDescription
              };
              required.push(variable.variableName);
            });
        
            return {
              name: func.name,
              description: func.description,
              parameters: {
                type: "object",
                properties,
                required
              }
            };
          })

      // --- DEBUG LOGGING ---
      console.log('--- DEBUG: Functions/Tools sent to LLM ---');
      console.log(JSON.stringify(tools, null, 2));
      console.log('--- DEBUG: Payload sent to LLM ---');
      console.log(JSON.stringify({ messages: fullHistory, model, provider, apiKey, tools, account_id: accountId }, null, 2));
      // --- END DEBUG LOGGING ---

      try {
        let response;

        if(knowledgeContext.length>0){
          response = await this.liteLLMService.chat({
            messages: fullHistory,
            model: model,
            provider,
            apiKey,
            tools,
          account_id:accountId,
          });
        }
        else{
          response = await this.liteLLMService.chat({
            messages: fullHistory,
            model: model,
            provider,
            apiKey,
            tools,
          account_id:accountId,
          });
        }

        if (response.tool_calls && !Array.isArray(response.tool_calls)) {
          
            const toolCall=response.tool_calls;
            const obj={
              role:response.role,
              content:response.content,
              function_call: response.tool_calls
            }
            formattedHistory.push(obj);

            console.log("toolCall looks like this",JSON.stringify(toolCall,null,2));

            const functionName = toolCall.name;
            const functionArgs = toolCall.arguments;
  
            console.log(`Calling function: ${functionName}`, functionArgs);
  
            const functionResult = await this.executeTool(
              functionName,
              functionArgs,
              assistant.asst_id,
              timezone
            );

            const functionMessage = {
              role: 'function',
              name: functionName,
              content: functionResult
            };
  
            const followUpHistory = [...formattedHistory, functionMessage];

            console.log("followUpHistor 1:",JSON.stringify(followUpHistory,null,2));

            const validHistory = followUpHistory.filter(
              msg =>
                msg.role === 'user' ||
                msg.role === 'assistant' ||
                msg.role === 'system' ||
                msg.role === 'tool' ||
                msg.role === 'function'
            ) as ChatMessage[];
            

            response = await this.liteLLMService.chat({
              messages: validHistory,
              model: model,
            provider,
              apiKey,
              tools,
              account_id:accountId
            });

        }
        
        const assistantMessage = {
          content: response.content,
          role: 'assistant',
          created_at: new Date().toISOString(),
          input_tokens: response.usage?.prompt_tokens,
          output_tokens: response.usage?.completion_tokens,
          total_tokens: response.usage?.total_tokens,
          cached_tokens: response.usage?.prompt_token_details?.cached_tokens
        };
        messages.push(assistantMessage);
  
        thread.messages = messages;
        thread.last_updated = new Date();
        await thread.save();
  
        return {
          userMessage: currentMessage,
          assistantResponse: assistantMessage,
          usage: {
            input_tokens: response.usage?.prompt_tokens,
            output_tokens: response.usage?.completion_tokens,
            total_tokens: response.usage?.total_tokens,
            cached_tokens: response.usage?.prompt_token_details?.cached_tokens
          }
        };
      } catch (error) {
        console.error(`Error during AI response generation: ${error.message}`);
        thread.last_updated = new Date();
        await thread.save();
        throw error;
      }
    } else {
      thread.messages = messages;
      thread.last_updated = new Date();
      await thread.save();
      return currentMessage;
    }
  }

  getFunctionUrlByName(assistant: any, functionName: string): string | undefined {
    const match = assistant.functions.find((fn: any) => fn.name === functionName);
    return match?.fields?.url;
  }

  async executeTool(name: string, args: any, assistantId: string, timezone: any): Promise<string> {
    const assistant = await this.botModel.findOne({
      asst_id: assistantId,
    });
    if (!assistant) {
      throw new Error('Assistant not found');
    }


    // Special handling for Cal.com integration
    if (name === 'book_meeting') {
      // Fetch Cal.com API key and eventTypeId for this account
      console.log("Account + asst_id", assistant.account, assistant.asst_id);
      const integrationKey = await this.toolCallIntegrationKeyService.getKey(
        assistant.account,
        'calcom',
        assistant.asst_id
      );
      if (!integrationKey) {
        throw new Error('No Cal.com API key found for this account.');
      }
      let parsedArgs;
      try {
        parsedArgs = typeof args === 'string' ? JSON.parse(args) : args;
      } catch (e) {
        console.warn('Failed to parse args as JSON:', args, e);
        parsedArgs = args;
      }
      console.log("arguments",JSON.stringify(parsedArgs,null,2));
      // Use eventTypeId from integrationKey
      const eventTypeId = integrationKey.eventTypeId;
      if (!eventTypeId) {
        return "No event type ID found for this Cal.com integration. Please set it in the integration settings.";
      }

      // Fetch event type details to get duration
      try {
        const eventTypesResponse = await axios.get(`https://api.cal.com/v1/event-types?apiKey=${integrationKey.key}`);
        const eventType = eventTypesResponse.data.event_types.find(et => et.id === Number(eventTypeId));
        if (!eventType) {
          return "Could not find the specified event type. Please check your Cal.com settings.";
        }

        // Calculate end time by directly manipulating the time string
        let startTime = parsedArgs.start; // e.g., "2025-06-24T10:30:00"
        // Remove time zone offset if present (e.g., '+05:30' or '-05:00')
        // Only strip if offset appears after the seconds (after 19th char)
        if (startTime.length > 19 && (startTime[19] === '+' || startTime[19] === '-')) {
          startTime = startTime.substring(0, 19);
        }
        // Remove milliseconds if present (e.g., '2025-06-28T09:30:00.000')
        if (startTime.includes('.')) {
          startTime = startTime.split('.')[0];
        }
        // Ensure format is always 'YYYY-MM-DDTHH:mm:ss'
        // If only 'YYYY-MM-DDTHH:mm' is present, add ':00'
        const tParts = startTime.split('T');
        if (tParts.length === 2 && tParts[1].length === 5) {
          startTime = `${tParts[0]}T${tParts[1]}:00`;
        }
        // If still longer than 19 chars, trim to 19
        if (startTime.length > 19) {
          startTime = startTime.substring(0, 19);
        }
        
        const [datePart, timePart] = startTime.split('T');
        const [hours, minutes] = timePart.split(':');
        
        // Add event duration to minutes
        let newMinutes = parseInt(minutes) + eventType.length;
        let newHours = parseInt(hours);
        
        // Handle minute overflow
        if (newMinutes >= 60) {
          newHours += Math.floor(newMinutes / 60);
          newMinutes = newMinutes % 60;
        }
        
        // Format back with leading zeros
        const endTime = `${datePart}T${String(newHours).padStart(2, '0')}:${String(newMinutes).padStart(2, '0')}:00`;

        // Robustly parse metadata
        let metadataObj = {};
        if (parsedArgs.metadata) {
          try {
            metadataObj = typeof parsedArgs.metadata === 'string' ? JSON.parse(parsedArgs.metadata) : parsedArgs.metadata;
          } catch (e) {
            console.warn('Failed to parse metadata as JSON:', parsedArgs.metadata, e);
            metadataObj = {};
          }
        }


// const changeTime = async (startTime: string, timezone: string): Promise<string> => {
//   try {
//     const Trequest = await this.liteLLMService.chat({
//       messages: [
//         {
//           role: "system",
//           content: "You are a helpful assistant that converts a user's time in their timezone to UTC in ISO 8601 format. Only return the UTC ISO string.",
//         },
//         {
//           role: "user",
//           content: `Convert this time: ${startTime} in this timezone: ${timezone} to UTC`,
//         },
//       ],
//       model: "azure/o3-mini",
//       provider: "DacoidChat",
//       apiKey: process.env.OPENAI_API_KEY,
//       account_id: assistant.account||"default",
//     });

//     const rawOutput = Trequest.content;

//     // Extract only ISO 8601 UTC string, like 2025-06-27T04:30:00Z
//     const match = rawOutput.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/);

//     const utcTime = match ? match[0] : "";

//     return utcTime;
//   } catch (error) {
//     console.error("Error generating AI message:", error);
//     return "";
//   }
// };

const changeTime = (startTime: string, timezone: string): string => {
  const utcTime = DateTime.fromISO(startTime, { zone: timezone })
    .toUTC()
    .toISO();

  return utcTime;
};


const startTimeinUTC=  changeTime(startTime,timezone);
const endTimeinUTC=  changeTime(endTime,timezone);

console.log("start time in UTC:",startTimeinUTC);
console.log("end time in UTC:",endTimeinUTC);

        

        const rawPayload = {
          responses: {
            email: parsedArgs.email,
            name: parsedArgs.name,
            notes: parsedArgs.notes,
            guests: parsedArgs.guests || [],
            phone: parsedArgs.phone,
            location: {
              value: "",
              optionValue: ""
            },
          },
          start: startTimeinUTC,
          end: endTimeinUTC,
          eventTypeId: Number(eventTypeId),
          timeZone: parsedArgs.timeZone|| timezone,
          language: parsedArgs.language && parsedArgs.language !== '' ? parsedArgs.language : 'en',
          metadata: metadataObj,
          hasHashedBookingLink: typeof parsedArgs.hasHashedBookingLink === 'boolean' ? parsedArgs.hasHashedBookingLink : parsedArgs.hasHashedBookingLink === 'true' || false,
          hashedLink: parsedArgs.hashedLink || null,
        };
        // Helper to remove empty string, null, or undefined fields (except language)
        function cleanPayload(obj: any) {
          return Object.fromEntries(
            Object.entries(obj)
              .filter(([k, v]) => (k === 'language' ? true : v !== '' && v !== null && v !== undefined))
          );
        }
        // Clean top-level and nested responses
        const payload = cleanPayload({
          ...rawPayload,
          responses: cleanPayload(rawPayload.responses)
        });
        const url = this.getFunctionUrlByName(assistant, name);
        if (!url) {
          throw new Error(`URL not found for tool "${name}"`);
        }
        console.log('Payload:', JSON.stringify(payload, null, 2));
        try {
          const calComUrlWithKey = `${url}?apiKey=${integrationKey.key}`;
          const response = await axios.post(calComUrlWithKey, JSON.stringify(payload), {
            headers: {
              "Content-Type": "application/json"
            }
          });
          if (response.status === 200 || response.status === 201) {
            return "Meeting has been successfully booked on Cal.com.";
          } else {
            return `Failed to book meeting: ${response.statusText}`;
          }
        } catch (error) {
          console.log('--- Cal.com API Error ---');
          if (error.response) {
            console.log(error.response.data);
          } else {
            console.log(error.message);
          }
          if (error.response) {
            if (error.response.data?.message === 'no_available_users_found_error') {
              return "The meeting could not be booked because the requested time slot is unavailable. Please choose a different time.";
            }
            return `Error occurred: ${error.response.data?.message || error.response.statusText}`;
          }
          return `Error occurred: ${error.message}`;
        }
      } catch (error) {
        console.error('Error fetching event type details:', error);
        return "Error occurred while fetching event type details. Please try again later.";
      }
    }

    // Handle custom tools
    try {
      const url = this.getFunctionUrlByName(assistant, name);
      if (!url) {
        throw new Error(`URL not found for tool "${name}"`);
        }

      let parsedArgs;
      try {
        parsedArgs = typeof args === 'string' ? JSON.parse(args) : args;
      } catch (e) {
        console.warn('Failed to parse args as JSON:', args, e);
        parsedArgs = args;
      }

      // Standardize payload structure
      const payload = {
          Name: parsedArgs.Name,
          Email: parsedArgs.Email,
        Message: parsedArgs.Message,
        ...parsedArgs // Include any additional fields
        };
        
    
          const response = await axios.post(url, payload, {
            headers: {
              "Content-Type": "application/json"
            }
            });
    
            if (response.status === 200) {
              return "Data has been successfully added";
          } else {
            return `Failed to add data: ${response.statusText}`;
          }
        } catch (error: any) {
      if (error.response) {
        return `Error occurred: ${error.response.data?.message || error.response.statusText}`;
      }
          return `Error occurred: ${error.message}`;
    }
  }

  async searchFaqKnowledgeBase(query: string, assistantId: string, limit: number = 3) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  
    const embedder = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY });
    try {
      const [queryEmbedding] = await embedder.embedDocuments([query]);
      
      const { data, error } = await supabase.rpc('search_faq_vector_knowledge_base', {
        query_embedding: queryEmbedding,
        match_threshold: 0.7,
        match_count: limit,
        assistant_id: assistantId, // Add this if you want to filter by assistant
      });

      if (error) {
        console.error('Error from Supabase FAQ search:', error);
        return [];
      }

      return data;
    } catch (error) {
      console.error('FAQ search failed:', error);
      return [];
    }
  }

  async searchSupabaseKnowledgeBase(query: string, assistantId: string) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  
    const embedder = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY });
    const [queryEmbedding] = await embedder.embedDocuments([query]);
  
    const { data, error } = await supabase.rpc('match_knowledge', {
      query_embedding: queryEmbedding,
      match_count: 5, 
      assistant_id: assistantId,
    });
  
    if (error) {
      console.error('Error from Supabase match_knowledge RPC:', error);
      return [];
    }
  
    return data; 
  }

async uploadFilesToVectorStore(data: UploadVectorStoreDTO) {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  const { provider, assistantId, files } = data;

  const allChunks: { content: string, original_file_name: string, original_file_id: string }[] = [];

  for (const file of files) {
    let rawText = '';

    if (file.mimetype === 'application/pdf') {
      const parsed = await pdfParse(file.buffer);
      rawText = parsed.text;
    } else if (file.mimetype === 'text/plain') {
      rawText = file.buffer.toString('utf-8');
    } else {
      throw new HttpException(`Unsupported file type: ${file.mimetype}`, 400);
    }

    const chunks = this.splitIntoChunks(rawText, 500);
    const originalFileId = uuidv4(); // Generate unique ID for the original file

    chunks.forEach(chunk => {
      allChunks.push({
        content: chunk,
        original_file_name: file.originalname,
        original_file_id: originalFileId,
      });
    });
  }

  let embeddings: number[][];

  if (provider === 'openai') {
    const embedder = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY });
    embeddings = await embedder.embedDocuments(allChunks.map(chunk => chunk.content));
  } else {
    throw new HttpException(`${provider} embeddings not supported yet`, 400);
  }

  const vectorStoreId = uuidv4(); // Keep vector_store_id for grouping by upload session if needed

  const records = allChunks.map((chunk, index) => ({
    id: uuidv4(), // Keep unique ID for each chunk
    vector_store_id: vectorStoreId,
    assistant_id: assistantId,
    provider,
    content: chunk.content,
    embedding: embeddings[index],
    original_file_id: chunk.original_file_id, // Store the original file ID
    original_file_name: chunk.original_file_name, // Store the original file name
  }));

  console.log("Records", records);

  const { error } = await supabase.from('knowledge_base').insert(records);

  // Optionally update the bot with the new vector_store_id if needed for this grouping approach
  // await this.botModel.updateOne(
  //   { asst_id: assistantId },
  //   { $set: { vector_store_id: vectorStoreId } }
  // );

  if (error) {
    throw new HttpException(`Supabase Error: ${error.message}`, 500);
  }

  // Return the original file IDs and names for frontend display
  const uploadedFilesInfo = files.map(file => ({
      id: records.find(rec => rec.original_file_name === file.originalname)?.original_file_id, // Find one chunk's original_file_id
      file_name: file.originalname
  })).filter(fileInfo => fileInfo.id);

  return {
      message: `${records.length} chunks uploaded to vector store`,
      uploadedFiles: uploadedFilesInfo // Return file info for UI update
  };
}

private splitIntoChunks(text: string, maxLength: number): string[] {
  const sentences = text.match(/[^\.!\?]+[\.!\?]+/g) || [text];
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if ((current + sentence).length > maxLength) {
      chunks.push(current);
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

  async createRun(
    threadId: string,
    provider: 'openai' | 'gemini' | 'azure'| 'DacoidChat',
    asst_id: string,
    apiKey: string,
    account?: string
  ) {
    const thread = await this.threadModel.findOne({ thread_id: threadId });
    if (!thread) {
      throw new Error('Thread not found');
    }

    const assistant = await this.botModel.findOne({ asst_id: asst_id }).lean();
    if (!assistant) {
      throw new Error('Assistant not found');
    }

    const runId = uuidv4();
    const run = {
      id: runId,
      thread_id: threadId,
      assistant_id: asst_id,
      status: 'in_progress',
      created_at: new Date().toISOString(),
      last_updated: new Date().toISOString(),
    };

    const userMessages = thread.messages
      .filter((m) => m.role === 'user')
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

    const lastUserMessage = userMessages[0];

    if (lastUserMessage) {
      try {
        await this.addMessage(
          threadId,
          provider,
          lastUserMessage.content,
          'user',
          apiKey
        );
        run.status = 'completed';
      } catch (error) {
        run.status = 'failed';
        console.error('Run failed:', error);
      }
    } else {
      run.status = 'completed';
    }

    run.last_updated = new Date().toISOString();
    return run;
  }

  async getRunStatus(threadId: string, runId: string) {
    const thread = await this.threadModel.findOne({ thread_id: threadId });
    if (!thread) {
      throw new Error('Thread not found');
    }

    return {
      id: runId,
      thread_id: threadId,
      status: 'completed',
      created_at: new Date().toISOString(),
      last_updated: new Date().toISOString(),
    };
  }

  async createChatCompletion(
    provider: 'openai' | 'gemini' | 'azure' | 'DacoidChat',
    chatCompletionDto: ChatCompletionDto,
    account: string
  ): Promise<ChatResponse> {
    try {
      const apiKey = process.env.OPENAI_API_KEY;

      const response = await this.liteLLMService.chat({
        messages: chatCompletionDto.messages,
        model: chatCompletionDto.model,
        provider,
        apiKey,
        tools: chatCompletionDto.tools || [],
        account_id: account
      });

      return response;
    } catch (error) {
      console.error('Error in createChatCompletion:', error);
      throw new Error(`Failed to create chat completion: ${error.message}`);
    }
  }

  async getAssistantFiles(provider: string, assistantId: string) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    
    // Select distinct original_file_id and get one example of file_name and created_at for each
    const { data, error } = await supabase
      .from('knowledge_base')
      .select('original_file_id, original_file_name, created_at') // Select relevant columns
      .eq('assistant_id', assistantId)
      .eq('provider', provider)
      .order('created_at', { ascending: false }); // Order by creation date

    if (error) {
      throw new Error(`Error fetching files: ${error.message}`);
    }

    // Process data to get unique files
    const uniqueFiles = data.reduce((acc, current) => {
        if (!acc.find(file => file.id === current.original_file_id)) {
            acc.push({
                id: current.original_file_id,
                file_name: current.original_file_name,
                created_at: current.created_at // Use created_at from one of the chunks
            });
        }
        return acc;
    }, []);

    return uniqueFiles;
  }

  async deleteAssistantFile(provider: string, assistantId: string, fileId: string) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    
    // Delete all records with the matching original_file_id
    const { error } = await supabase
      .from('knowledge_base')
      .delete()
      .eq('original_file_id', fileId) // Use original_file_id for deletion
      .eq('assistant_id', assistantId)
      .eq('provider', provider);

    if (error) {
      throw new Error(`Error deleting file: ${error.message}`);
    }

    return { message: 'File and associated chunks deleted successfully' };
  }
}
