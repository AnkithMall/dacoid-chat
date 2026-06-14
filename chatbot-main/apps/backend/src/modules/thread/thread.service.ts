import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateThreadDto } from './dto/create-thread.dto';
import { UpdateThreadDto } from './dto/update-thread.dto';
import { Model } from 'mongoose';
import { Thread } from './entities/thread.entity';
import { OpenAI } from 'openai';
import { InjectModel } from '@nestjs/mongoose';
import { ChatGateway } from './chat.gateway';
// import { Bot } from './entities/bot.entity';
import { Bot } from '../bot/entities/bot.entity';
import { Action } from './entities/action.entity';
import { AccountSettings } from '../settings/entities/setting.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LogsService } from '../logs/logs.service';
import { FaqKnowledgeBaseService } from '../faq-knowledge-base/faq-knowledge-base.service';
import { Run } from 'openai/resources/beta/threads/runs/runs';
@Injectable()
export class ThreadService {
  private openai: OpenAI;

  constructor(
    @InjectModel(Thread.name) private threadModel: Model<Thread>,
    private chatGateway: ChatGateway,
    private readonly logsService: LogsService,
    @InjectModel(Bot.name) private BotModel: Model<Bot>,
    @InjectModel('Action') private actionModel: Model<Action>,
    @InjectModel(AccountSettings.name)
    private accountSettingsModel: Model<AccountSettings>,
    private readonly faqKnowledgeBaseService: FaqKnowledgeBaseService
  ) {
    // Initialize OpenAI API with your key
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  // Helper method to get OpenAI instance with the bot's API key
  private async getOpenAIInstance(account_id?: string): Promise<OpenAI> {
    if (!account_id) {
      throw new BadRequestException('Account ID is required to fetch API key');
    }

    const bot = await this.accountSettingsModel.findOne({ account_id }).exec();
    if (!bot || !bot.openai_api_key) {
      throw new NotFoundException(`Bot with Account Id ${account_id} not found or API key missing`);
    }
    // if(!bot.openai_api_key || bot.openai_api_key === ""){
    //   return this.openai ;
    // }

    return new OpenAI({
      apiKey: bot.openai_api_key, // Fetch API key from bot schema
    });
  }



  async getLastMsg(thread_id: string) {
    
    const messages = await this.openai.beta.threads.messages.list(thread_id);
    const lastMessage = messages.data[0];

    return lastMessage.content[0];
  }

  // async create(
  //   createThreadDto: CreateThreadDto,
  //   firstMessage: string = ''
  // ): Promise<Thread> {
  //   const newThread = new this.threadModel(createThreadDto);
  //   let conversationId: string;
  //   try {
  //     // Create a new conversation in OpenAI (example)
  //     const conversation = await this.openai.beta.threads.create({
  //       messages: [
  //         {
  //           role: 'user',
  //           content: `Personal Informations of lead : ${JSON.stringify(
  //             createThreadDto.params
  //           )}`,
  //         },
  //         {
  //           role: 'user',
  //           content: `Client Information : ${JSON.stringify(
  //             createThreadDto.client_details
  //           )}`,
  //         },
  //         { role: 'user', content: `hi` },
  //       ],
  //     });
  //     conversationId = conversation.id;

  //     // Log successful conversation creation
  //     await this.logsService.create({
  //       message: 'OpenAI conversation created',
  //       src: 'backend',
  //       thread_id: conversationId,
  //       asst_id: createThreadDto.asst_id,
  //       level: 'info',
  //     });

  //     // Set the thread ID in the thread
  //     newThread.thread_id = conversation.id;
  //     newThread.creation_date = new Date();
  //     newThread.last_updated = new Date();

  //     await newThread.save();
  //     this.chatGateway.emitThreadCreation(newThread);
  //     // Log successful thread creation
  //     await this.logsService.create({
  //       message: 'Thread created successfully',
  //       src: 'backend',
  //       thread_id: conversationId,
  //       asst_id: createThreadDto.asst_id,
  //       level: 'info',
  //     });

  //     console.log('SENDING NEWTHREAD: ', newThread);

  //     // in newThread.messages add the customized message by refining
  //     // firstMessage as it will contain {{ name }} like params
  //     // so from the createThreadDto, fetch the params and enter in its place
  //     // and then add the message
  //     return newThread;
  //   } catch (error) {
  //     // Log top-level error
  //     await this.logsService.create({
  //       message: `Failed to create thread: ${error.message}`,
  //       src: 'backend',
  //       thread_id: conversationId || 'unknown', // Use 'unknown' if not yet set
  //       asst_id: createThreadDto.asst_id,
  //       level: 'error',
  //       stack: error.stack,
  //     });
  //     throw error; // Re-throw to let the controller handle it
  //   }
  // }

  async create(
    createThreadDto: CreateThreadDto,
    firstMessage: string = ''
  ): Promise<Thread> {
    const newThread = new this.threadModel(createThreadDto);
    let conversationId: string;

    const faqs = await this.faqKnowledgeBaseService.getFaqKnowledgeBase(
      createThreadDto.asst_id
    );
    const formattedFaqs = faqs
      .map((faq, index) => `Q${index + 1}. ${faq.question}\nA. ${faq.answer}`)
      .join('\n\n');

    const faq = `Here are some common Knowledge Base entries. Use these during the chat session:\n\n${formattedFaqs}`;

    const bot = await this.BotModel.findOne({
      asst_id: createThreadDto.asst_id,
    }).exec();

    // fetch all params of the bot
    const params = bot.params;
    // check if the bot's default value is a param?
    const isDefaultParam = params.some(
      (param) => param.name === bot.default_values.name
    );
    if (isDefaultParam) {
      // get the name from params of bot
      const leadName = createThreadDto.params[bot.default_values.name];
      console.log('leadName => ', leadName);
      newThread.lead_name = leadName;
    } else {
      newThread.lead_name = bot.default_values.name;
    }

    console.log("we are creating the thread at the wrong place")

    const timeZone = createThreadDto.client_details.timezone;
    const currentDateTime = createThreadDto.client_details.currentDateTime;

    try {
      const openAI = await this.getOpenAIInstance(createThreadDto.account)
      // Create a new conversation in OpenAI (example)
      const conversation = await openAI.beta.threads.create({
        messages: [
          {
            role: 'user',
            content: `Personal Informations of lead : ${JSON.stringify(
              createThreadDto.params
            )}`,
          },
          {
            role: 'user',
            content: `Client's current Date and Time in ${timeZone} is ${currentDateTime}`,
          },
          // {
          //   role: 'user',
          //   content: `Client Information : ${JSON.stringify(
          //     createThreadDto.client_details
          //   )}`,
          // },
          {
            role: 'user',
            content: faq,
          },
          { role: 'user', content: `hi` },
        ],
      });
      conversationId = conversation.id;

      // Log successful conversation creation
      await this.logsService.queueLog({
        message: 'OpenAI conversation created',
        src: 'backend',
        thread_id: conversationId,
        asst_id: createThreadDto.asst_id,
        level: 'info',
      });

      // Set the thread ID in the thread
      newThread.thread_id = conversation.id;
      newThread.creation_date = new Date();
      newThread.last_updated = new Date();

      // Replace placeholders in firstMessage with values from params
      if (firstMessage !== '') {
        const formattedMessage = firstMessage.replace(
          /{{\s*(\w+)\s*}}/g,
          (_, key) => {
            return createThreadDto.params[key] || `{{ ${key} }}`; // Fallback to placeholder if key is missing
          }
        );
        newThread.messages.push({
          content: formattedMessage,
          role: 'assistant',
          created_at: new Date().toISOString(),
        });
      }
      // console.log('SAVIN.G AND RUNNING THIS THREAD: ', newThread);
      await newThread.save();
      this.chatGateway.emitThreadCreation(newThread);

      // Log successful thread creation
      await this.logsService.create({
        message: 'Thread created successfully',
        src: 'backend',
        thread_id: conversationId,
        asst_id: createThreadDto.asst_id,
        level: 'info',
      });

      console.log('SENDING NEWTHREAD: ', newThread);

      return newThread;
    } catch (error) {
      // Log top-level error
      await this.logsService.create({
        message: `Failed to create thread: ${error.message}`,
        src: 'backend',
        thread_id: conversationId || 'unknown', // Use 'unknown' if not yet set
        asst_id: createThreadDto.asst_id,
        level: 'error',
        stack: error.stack,
      });
      throw error; // Re-throw to let the controller handle it
    }
  }

  async createAndRun(createThreadDto: CreateThreadDto): Promise<Thread> {
    let newThread: Thread;
    try {
      // Reuse create function to get the new thread
      newThread = await this.create(createThreadDto);
      const conversationId = newThread.thread_id;
      const openAI = await this.getOpenAIInstance(createThreadDto.account)
      
      const run = await openAI.beta.threads.runs.create(conversationId, {
        assistant_id: createThreadDto.asst_id,
        additional_instructions: '',
      });
      // Wait for run completion
      let response;
      let usage;
      while (true) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const runStatus = await openAI.beta.threads.runs.retrieve(
          conversationId,
          run.id
        );
        if (runStatus.status == 'completed') {
          const messages = await openAI.beta.threads.messages.list(
            conversationId
          );
          response = messages.data[0].content[0];
          usage = runStatus.usage;
          break;
        } else if (runStatus.status == 'requires_action') {
          const toolsOutput = [];
          for (const toolCall of runStatus.required_action.submit_tool_outputs
            .tool_calls) {
            const funcName = toolCall.function.name;
            const argument = JSON.parse(toolCall.function.arguments);
            let outputMsg = '';

            const toolData = await this.BotModel.findOne({
              asst_id: createThreadDto.asst_id,
            }).exec();
            if (!toolData) continue;

            // Process function call (Example for Calendly)
            if (funcName.startsWith('calendly')) {
              const calendly_link = toolData.functions.find(
                (tool) => `${tool.function_type}_${tool.name}` === funcName
              ).fields.book_url;
              let book_link = `${calendly_link}?`;
              for (const [key, value] of Object.entries(argument)) {
                book_link += `${key}=${value}&`;
              }
              outputMsg =
                'Form will be embedded. Ask the lead to book an appointment.';
              this.chatGateway.emitToolResult(conversationId, funcName, {
                book_link: book_link,
              });
            }
            if (funcName.startsWith('custom')) {
              console.log('started');

              const url = toolData.functions.find(
                (tool) => tool.function_type + '_' + tool.name === funcName
              ).fields.url;
              if (toolData && url) {
                console.log('url =>', url);

                try {
                  // Make the tool call (POST request)
                  const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(argument),
                  });
                  console.log('done => ', response);

                  if (response.ok) {
                    const contentType = response.headers.get('content-type');
                    let output;
                    if (
                      contentType &&
                      contentType.includes('application/json')
                    ) {
                      output = await response.json();
                      console.log(`Output (JSON) =>`, output);
                      outputMsg = output.message || 'No message found in JSON';
                    } else {
                      output = await response.text();
                      console.log(`Output (Text) =>`, output);
                      outputMsg = output; // Assuming the text response is meaningful
                    }
                  } else {
                    outputMsg = 'Error Request Failed';
                    console.log('Error output => ', outputMsg);

                    console.error(
                      'Error in tool call! Status:',
                      response.status
                    );
                  }
                } catch (error) {
                  console.error('Error tool call!', error);
                }
              }
            } else if (funcName.startsWith('updateLeadName')) {
              newThread.lead_name = argument.lead_name;
            }

            // Log successful tool execution
            await this.logsService.queueLog({
              message: `Tool ${funcName} executed successfully: ${outputMsg}`,
              src: 'backend',
              thread_id: conversationId,
              asst_id: createThreadDto.asst_id,
              level: 'info',
            });

            // Store tool output
            toolsOutput.push({ tool_call_id: toolCall.id, output: outputMsg });
          }
          // Submit tool outputs
          await openAI.beta.threads.runs.submitToolOutputs(
            conversationId,
            run.id,
            { tool_outputs: toolsOutput }
          );
        }
      }

      console.log('newThreadMessage before pushing: ', newThread.messages);
      console.log(
        'CACHED TOKENS => ',
        usage.prompt_token_details.cached_tokens
      );
      newThread.messages.push({
        content: response.text.value,
        role: 'assistant',
        input_tokens: usage.prompt_tokens,
        output_tokens: usage.completion_tokens,
        total_tokens: usage.total_tokens,
        cached_tokens: usage.prompt_token_details.cached_tokens,
        created_at: new Date().toISOString(),
      });

      newThread.last_updated = new Date(); // can comment if not working

      await newThread.save();
      this.chatGateway.emitThreadCreation(newThread);
      // Log successful thread creation
      await this.logsService.queueLog({
        message: 'Thread created and run completed successfully',
        src: 'backend',
        thread_id: conversationId,
        asst_id: createThreadDto.asst_id,
        level: 'info',
      });
      return newThread;
    } catch (error) {
      // Log top-level error
      await this.logsService.queueLog({
        message: `Failed to create and run thread: ${error.message}`,
        src: 'backend',
        thread_id: newThread?.thread_id || 'unknown', // Use 'unknown' if not yet set
        asst_id: createThreadDto.asst_id,
        level: 'error',
        stack: error.stack,
      });
      throw error; // Re-throw to let the controller handle it
    }

    //const res = await this.waitForRunCompletion(conversation.id, run.id);
    // if (run.status == 'completed') {
    //   const lastMessage = await this.getLastMsg(conversation.id)
    //   console.log("Last Msg => ",lastMessage)
    //   if(lastMessage.type === "text"){
    //     const res = lastMessage[lastMessage.type].value ;
    //     console.log("Message Generated => ",res);
    //     newThread.messages.push({ content: res , role: 'assistant', created_at: new Date().toISOString() })
    //   }else{
    //     console.log("MEssage Content Type => ",lastMessage.type);

    //   }

    // }

    // Save the thread in the database
  }

  async findByThreadId(thread_id: string): Promise<Thread> {
    const thread = await this.threadModel.findOne({ thread_id }).exec();
    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }
    return thread;
  }

  async getThreadsByAccount(
    account: string,
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: 'asc' | 'desc'
  ): Promise<{ threads: Thread[]; totalCount: Number }> {
    const skip = (page - 1) * limit; // Calculate how many records to skip
    const sortField =
      sortBy === 'creation_time' ? 'creation_date' : 'last_updated';

    // const threads = await this.threadModel.find({ account }).exec();
    const threads = await this.threadModel
      .find({ account })
      .sort({ [sortField]: sortOrder === 'asc' ? 1 : -1 }) // Sort based on the field and order
      .skip(skip)
      .limit(limit)
      .exec();

    if (!threads || threads.length === 0) {
      throw new NotFoundException(`No threads found for account: ${account}`);
    }
    const totalCount = await this.threadModel.countDocuments({ account });
    return { threads, totalCount };
  }

  async searchThreadsByAccount(
    account: string,
    search: string,
    sortBy: string,
    sortOrder: 'asc' | 'desc',
    filters: Record<string, any>, // Filters object
    dateRange?: string, // Date range filter
    star: boolean = false,
    page: number = 1,
    limit: number = 10
  ): Promise<{ threads: Thread[]; total: number }> {
    const sortField =
      sortBy === 'creation_time' ? 'creation_date' : 'last_updated';
    const sortByName = sortBy === 'name' ? 'lead_name' : 'last_updated';

    // Base query
    const query: any = { account, $and: [] };

    // Apply Search Logic
    if (search) {
      query.$and.push({
        $expr: {
          $gt: [
            {
              $size: {
                $filter: {
                  input: { $objectToArray: '$params' }, // Convert params (Map) into an array
                  as: 'param',
                  cond: {
                    $regexMatch: {
                      input: '$$param.v',
                      regex: search,
                      options: 'i',
                    },
                  }, // Search in values
                },
              },
            },
            0,
          ],
        },
      });
    }

    // Apply Filters dynamically
    if (filters) {
      for (const key of Object.keys(filters)) {
        if (filters[key]) {
          // Special handling for 'status' to ensure it's a valid value
          if (key === 'status') {
            const validStatuses = [
              'created',
              'ongoing',
              'closed',
              'timeout',
              'tab_closed',
            ];
            if (!validStatuses.includes(filters[key].toLowerCase())) {
              throw new Error(`Invalid status value: ${filters[key]}`);
            }
          }

          if (key === 'asst_id') {
            query.$and.push({ asst_id: filters[key] });
            continue; // Skip adding the original agent filter
          }

          if (key === 'star') continue;
          // Add other filters normally
          query.$and.push({ [key]: filters[key] });
        }
      }
    }

    // Apply Date Range Filter
    if (dateRange) {
      const dateFilter = this.getDateRange(dateRange);
      if (Object.keys(dateFilter).length) {
        query.$and.push({ creation_date: dateFilter });
      }
    }

    // Remove 'star' from filters to avoid duplication
    // if ('star' in filters) {
    //   delete filters['star'];
    // }

    // Apply Starred Filter if `star` is true
    const starParam = String(star).toLowerCase() === 'true'; // Ensure it's a boolean
    if (starParam) {
      console.log('STAR IS TRUE');
      query.$and.push({ starred: true });
    }

    // Handle empty `$and` array
    if (query.$and.length === 0) {
      delete query.$and;
    }

    console.log('Final Query:', JSON.stringify(query, null, 2));

    // Fetch threads with sorting, pagination, and filters
    const threads = await this.threadModel
      .find(query)
      .sort({
        [sortField]: sortOrder === 'asc' ? 1 : -1,
        [sortByName]: sortOrder === 'asc' ? 1 : -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    // Get total count (for pagination)
    const total = await this.threadModel.countDocuments(query);

    return { threads, total };
  }

  getDateRange(dateRange: string): { $gte?: Date; $lte?: Date } {
    const today = new Date();
    let fromDate: Date;

    switch (dateRange) {
      case 'today':
        fromDate = new Date(today.setHours(0, 0, 0, 0));
        return { $gte: fromDate };

      case 'yesterday':
        fromDate = new Date(today);
        fromDate.setDate(today.getDate() - 1);
        fromDate.setHours(0, 0, 0, 0);
        return {
          $gte: fromDate,
          $lte: new Date(today.setHours(23, 59, 59, 999)),
        };

      case 'last_7_days':
        fromDate = new Date(today);
        fromDate.setDate(today.getDate() - 7);
        return { $gte: fromDate };

      case 'last_30_days':
        fromDate = new Date(today);
        fromDate.setDate(today.getDate() - 30);
        return { $gte: fromDate };

      case 'this_month':
        fromDate = new Date(today.getFullYear(), today.getMonth(), 1);
        return { $gte: fromDate };

      case 'last_month':
        fromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const toDate = new Date(today.getFullYear(), today.getMonth(), 0);
        return { $gte: fromDate, $lte: toDate };

      default:
        return {}; // No date filter if undefined
    }
  }

  async sendMessageToLead(thread_id: string, message: string): Promise<any> {
    // Step 1: Create the message object with role='agent'
    const newMessage = {
      content: message,
      role: 'agent',
      created_at: new Date().toISOString(), // Add timestamp if needed
    };
    // Step 2: Store the message object in the DB (add to the thread's message list)
    const thread = await this.threadModel
      .findOneAndUpdate(
        { thread_id }, // Find the thread by thread_id
        { $push: { messages: newMessage }, $set: { last_updated: new Date() } }, // Push the new message into the messages array
        { new: true } // Return the updated document
      )
      .exec();

    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    // Step 3: Emit the message to the WebSocket room "thread-<thread_id>"
    this.chatGateway.emitAgentMessage(thread_id, newMessage);

    return { message: newMessage, thread_id };
  }
  async sendMessageToThread(thread_id: string, message: string): Promise<any> {
    try {
      // Log method entry
      // await this.logsService.queueLog({
      //   message: `Sending message to thread: ${thread_id}`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id: 'unknown', // Replace with actual asst_id if available
      //   level: 'info',
      // });

      // Find the thread
      const thread = await this.threadModel.findOne({ thread_id }).exec();
      if (!thread) {
        const errorMsg = `Thread with id ${thread_id} not found`;
        // await this.logsService.queueLog({
        //   message: errorMsg,
        //   src: 'backend',
        //   thread_id,
        //   asst_id: 'unknown', // Replace if available
        //   level: 'error',
        // });
        throw new NotFoundException(errorMsg);
      }

      // Log thread status
      // await this.logsService.queueLog({
      //   message: `Thread ${thread_id} found with status: ${thread.status}`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id: thread.asst_id || 'unknown', // Use thread.asst_id if available
      //   level: 'info',
      // });

      // Process based on thread status
      let result;
      if (thread.status === 'created' || thread.status === 'ongoing') {
        console.log("Passed thorugh ChatWithAssistant")
        result = await this.chatWithAssistant(thread_id, message, thread);
      } else if (thread.status === 'agent_takeover') {
        result = await this.chatWithAgent(thread_id, message);
      } else {
        result = { thread_id, status: 'closed' };
      }

      console.log('OPEN AI RESULT: ', result);

      // Log successful message sending
      // await this.logsService.queueLog({
      //   message: `Message sent to thread ${thread_id} successfully`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id: thread.asst_id || 'unknown', // Use thread.asst_id if available
      //   level: 'info',
      // });

      return result;
    } catch (error: any) {
      // Log error
      // await this.logsService.queueLog({
      //   message: `Failed to send message to thread ${thread_id}: ${error.message}`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id: 'unknown', // Replace with actual asst_id if available
      //   level: 'error',
      //   stack: error.stack,
      // });
      throw error; // Re-throw the error for the controller to handle
    }
  }

  async preDefinedMsg(thread_id: string, message: string): Promise<any> {
    const newMessage = {
      content: message,
      role: 'assistant',
      created_at: new Date().toISOString(),
    };

    const thread = await this.threadModel
      .findOneAndUpdate(
        { thread_id }, // Find the thread by thread_id
        { $push: { messages: newMessage }, $set: { last_updated: new Date() } }, // Push the new message into the messages array
        { new: true } // Return the updated document
      )
      .exec();

    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    this.chatGateway.emitPreDefinedMsg(thread_id, newMessage);

    // Return the updated thread or message object if needed
    return { message: newMessage, thread_id, status: 'ongoing' };
  }
  async chatWithAgent(thread_id: string, message: string): Promise<any> {
    // Step 1: Create a message object
    const newMessage = {
      content: message,
      role: 'user',
      created_at: new Date().toISOString(), // Add timestamp if needed
    };

    // Step 2: Add the message object to the DB (add to the thread's message list)
    const thread = await this.threadModel
      .findOneAndUpdate(
        { thread_id }, // Find the thread by thread_id
        { $push: { messages: newMessage }, $set: { last_updated: new Date() } }, // Push the new message into the messages array
        { new: true } // Return the updated document
      )
      .exec();

    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    // Step 3: Emit the message to the WebSocket room using ChatGateway
    this.chatGateway.emitLeadMessage(thread_id, newMessage);

    // Return the updated thread or message object if needed
    return { message: newMessage, thread_id, status: 'agent_takeover' };
  }
  async handleAgentTakover(
    thread_id: string,
    agent_id: string,
    account_id: string,
    asst_id: string
  ): Promise<any> {
    //change thread status
    const thread = await this.threadModel.findOne({ thread_id }).exec();
    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }
    thread.status = 'agent_takeover';
    const setting = await this.accountSettingsModel
      .findOne({ account_id })
      .exec();
    if (!setting) {
      throw new NotFoundException(
        `Settings for account_id ${account_id} not found`
      );
    }
    //console.log(setting.agents);

    thread.agent = setting.agents.find((agent) => agent.id === agent_id);
    console.log('========== Agent ', thread.agent);
    console.log('========== Settings agents ', setting.agents);
    console.log(
      '========== Settings agent index ',
      setting.agents.findIndex((agent) => agent.id === agent_id)
    );
    console.log('========== Agent id ', agent_id);

    const current_date = new Date().toISOString();
    thread.messages.push({
      content: `Agent ${agent_id} TookOver the Chat`,
      role: 'system',
      created_at: current_date,
    });
    const sysMsg = {
      content: `Agent ${agent_id} TookOver the Chat`,
      role: 'system',
      created_at: current_date,
    };
    this.chatGateway.emitSystemMessage(thread_id, sysMsg, { agent: agent_id });

    thread.last_updated = new Date();
    const response = await thread.save();
    return { response };
  }

  async chatWithAssistant(
    thread_id: string,
    message: string,
    thread: Thread
  ): Promise<any> {
    // Log method entry
    // await this.logsService.queueLog({
    //   message: `Starting chatWithAssistant for thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id: 'unknown', // Updated after thread fetch
    //   level: 'info',
    // });

    // 1. Create a message in OpenAI
    // await this.openai.beta.threads.messages.create(thread_id, {
    //   role: 'user',
    //   content: message,
    // });
    const newMsg = { role: 'user', content: message };
    this.chatGateway.emitThreadMessage(thread_id, newMsg);

    // Log message creation
    // await this.logsService.queueLog({
    //   message: `User message created in OpenAI thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id: 'unknown', // Updated after thread fetch
    //   level: 'info',
    // });

    // 2. Fetch thread document from MongoDB
    // const thread = await this.threadModel.findOne({ thread_id }).exec();
    // if (!thread) {
    //   throw new NotFoundException('Thread not found');
    // }
    const { asst_id } = thread;

    // Log thread fetch
    // await this.logsService.queueLog({
    //   message: `Thread ${thread_id} fetched with asst_id: ${asst_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    // 3. Use thread_id and asst_id to create a run
    const openAI = await this.getOpenAIInstance(thread.account)
    console.log('Open AI Clinet created')
    const run = await openAI.beta.threads.runs.create(thread_id, {
      assistant_id: asst_id,
      additional_messages: [
        {
          role: 'user',
          content: message,
        },
      ],
    });

    // Polling to check run completion

    // let updatedRun;
    // while (true) {
    //   updatedRun = await this.openai.beta.threads.runs.retrieve(
    //     thread_id,
    //     run.id
    //   );
    //   console.log('updatedRun status ',updatedRun.status)
    //   if (updatedRun.status === 'completed') {
    //     break;
    //   } else if (
    //     updatedRun.status === 'failed' ||
    //     updatedRun.status === 'cancelled'
    //   ) {
    //     console.error('Run failed or was cancelled:', updatedRun);
    //     return;
    //   }

    //   await new Promise((resolve) => setTimeout(resolve, 100)); // Wait for 2 seconds before checking again
    // }

    // console.log('RUN COMPLETED:', updatedRun);
    //console.log('RUN USAGE:', updatedRun.usage);

    // Log run creation
    // await this.logsService.queueLog({
    //   message: `Run created for thread ${thread_id} with status: ${run.status}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    // 4. Push the user message into MongoDB thread document
    const current_date = new Date().toISOString();
    thread.messages.push({
      content: message,
      role: 'user',
      created_at: current_date,
    });
    thread.last_updated = new Date();
    if (thread.status === 'created') {
      thread.status = 'ongoing';
    }
    //await thread.save();

    // Log MongoDB update
    // await this.logsService.queueLog({
    //   message: `User message saved to thread ${thread_id} in MongoDB`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    // 5. Wait for run completion

    console.log('generating Response ');
    const {response: genResp, run: updatedRun} = await this.waitForRunCompletion(thread_id, run.id,openAI);
    console.log('generated Response : ', genResp.text.value);


    // 6. Push assistant response into MongoDB thread document
    thread.messages.push({
      content: genResp.text.value,
      role: 'assistant',
      input_tokens: updatedRun.usage.prompt_tokens,
      output_tokens: updatedRun.usage.completion_tokens,
      total_tokens: updatedRun.usage.total_tokens,
      cached_tokens: updatedRun.usage.prompt_token_details.cached_tokens,
      created_at: new Date().toISOString(),
    });
    thread.last_updated = new Date();
    await thread.save();

    console.log('Updated Thread: ', thread);
    // Log assistant response
    // await this.logsService.queueLog({
    //   message: `Assistant response saved to thread ${thread_id}: ${genResp.text.value}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    const response = genResp.text.value;
    const Res = {
      content: response,
      role: 'assistant',
      input_tokens: updatedRun.usage.prompt_tokens,
      output_tokens: updatedRun.usage.completion_tokens,
      total_tokens: updatedRun.usage.total_tokens,
      cached_tokens: updatedRun.usage.prompt_token_details.cached_tokens,
    };
    this.chatGateway.emitThreadMessage(thread_id, Res);

    const usage = {
      input_tokens: updatedRun.usage.prompt_tokens,
      output_tokens: updatedRun.usage.completion_tokens,
      total_tokens: updatedRun.usage.total_tokens,
      cached_tokens: updatedRun.usage.prompt_token_details.cached_tokens,
    };

    // Log completion
    // await this.logsService.queueLog({
    //   message: `chatWithAssistant completed for thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    return { response, usage };
  }

  async waitForRunCompletion(thread_id: string, run_id: string,openAI:OpenAI) {
    // Log method entry
    // await this.logsService.queueLog({
    //   message: `Waiting for run ${run_id} completion in thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id: 'unknown', // asst_id not available here
    //   level: 'info',
    // });

    let run ;


    let response;
    while (true) {
      await new Promise((resolve) => setTimeout(resolve, 500));


      run = await openAI.beta.threads.runs.retrieve(

        thread_id,
        run_id
      );

      // Log run status
      // await this.logsService.queueLog({
      //   message: `Run ${run_id} status: ${run.status}`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id: 'unknown', // asst_id not available here
      //   level: 'info',
      // });
      console.log("======== Run Status ==>> ",run.status)
      if (run.status === 'completed') {
        const messages = await openAI.beta.threads.messages.list(
          thread_id
        );
        response = messages.data[0].content[0];
        break;
      } else if (run.status === 'requires_action') {
        console.log('Run requires action');
        await this.handleRequiredActions(run,openAI);
      }
    }

    // Log completion
    // await this.logsService.queueLog({
    //   message: `Run ${run_id} completed in thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id: 'unknown', // asst_id not available here
    //   level: 'info',
    // });

    return {response,run};
  }

  async handleRequiredActions(run: any,openAI:OpenAI) {
    const thread_id = run.thread_id;
    const asst_id = run.assistant_id;

    // Log method entry
    // await this.logsService.queueLog({
    //   message: `Handling required actions for run ${run.id} in thread: ${thread_id}`,
    //   src: 'backend',
    //   thread_id,
    //   asst_id,
    //   level: 'info',
    // });

    const toolsOutput = [];
    const requiredActions = run.required_action;
    console.log('actions = ', requiredActions);

    if (requiredActions.submit_tool_outputs) {
      const action = requiredActions.submit_tool_outputs;

      for (const toolCall of action.tool_calls) {
        const funcName = toolCall.function.name;
        const argument = JSON.parse(toolCall.function.arguments);
        console.log(`function_name = ${funcName}\narguments =`, argument);
        let outputMsg = '';

        // Log tool call
        // await this.logsService.queueLog({
        //   message: `Processing tool call: ${funcName} in thread: ${thread_id}`,
        //   src: 'backend',
        //   thread_id,
        //   asst_id,
        //   level: 'info',
        // });

        const thread = await this.threadModel.findOne({ thread_id }).exec();
        if (!thread) {
          throw new NotFoundException(`Thread with id ${thread_id} not found`);
        }

        Object.entries(argument).map(([key, value]) =>
          thread.variables.push({ name: key, value: value as string })
        );
        await thread.save();

        // Log variables update
        // await this.logsService.queueLog({
        //   message: `Variables updated for thread: ${thread_id}`,
        //   src: 'backend',
        //   thread_id,
        //   asst_id,
        //   level: 'info',
        // });

        const toolData = await this.BotModel.findOne({ asst_id }).exec();
        const function_type = funcName.split('_')[0];
        console.log('function_type =>', function_type);

        if (function_type === 'calendly') {
          const calendly_link = toolData.functions.find(
            (tool) => `${tool.function_type}_${tool.name}` === funcName
          ).fields.book_url;
          let book_link = `${calendly_link}?`;
          thread.variables.map((variable) => {
            book_link += `${variable.name}=${variable.value}&`;
          });
          console.log('book link ', book_link);

          this.chatGateway.emitToolResult(thread_id, funcName, { book_link });
          outputMsg =
            'form will be embedded. ask the lead to book an appointment through the calendly form';
          const calendly = `
            <div class="calendly-inline-widget" data-url="${book_link}" style="min-width:320px;height:700px;"></div>
          `;
          thread.messages.push({
            role: 'embed-calendly',
            content: calendly,
            created_at: new Date().toISOString(),
          });
          thread.save();

          // Log calendly action
          // await this.logsService.queueLog({
          //   message: `Calendly form embedded for thread: ${thread_id}`,
          //   src: 'backend',
          //   thread_id,
          //   asst_id,
          //   level: 'info',
          // });
        } else if (function_type === 'custom') {
          console.log('started');
          const functionData = toolData.functions.find(
            (tool) => `${tool.function_type}_${tool.name}` === funcName
          );

          const url = functionData.fields.url;
          const predefinedMsg = functionData.fields.predefined_msg;

          console.log(functionData.fields);
          if (toolData && url) {
            console.log('url =>', url);
            // check the predefined msg and send it
            console.log('preDefinedMsg: ', predefinedMsg);
            await this.chatGateway.emitPreDefinedMsg(thread_id, {
              content: predefinedMsg,
              role: 'assistant',
            });

            const response = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(argument),
            });
            console.log('done => ', response);

            if (response.ok) {
              const contentType = response.headers.get('content-type');
              let output;
              if (contentType && contentType.includes('application/json')) {
                output = await response.json();
                console.log(`Output (JSON) =>`, output);
                outputMsg = output.message || 'No message found in JSON';
              } else {
                output = await response.text();
                console.log(`Output (Text) =>`, output);
                outputMsg = output;
              }
            } else {
              outputMsg = 'Error Request Failed';
              console.log('Error output => ', outputMsg);
            }

            // Log custom tool result
            // await this.logsService.queueLog({
            //   message: `Custom tool ${funcName} executed with output: ${outputMsg}`,
            //   src: 'backend',
            //   thread_id,
            //   asst_id,
            //   level: 'info',
            // });
          }
        } else if (function_type === 'updateLeadName') {
          thread.lead_name = argument.lead_name;
          thread.save();
          this.chatGateway.emitThreadCreation(thread);
          console.log('Thread after the lead name update ', thread);

          // Log lead name update
          // await this.logsService.queueLog({
          //   message: `Lead name updated to ${argument.lead_name} in thread: ${thread_id}`,
          //   src: 'backend',
          //   thread_id,
          //   asst_id,
          //   level: 'info',
          // });
        } else if (function_type === 'action') {
          console.log('action tool = ', funcName);
          const actionType = funcName.split('_')[1];
          if (
            actionType === 'insert-message' ||
            actionType === 'send-message'
          ) {
            const action = await this.actionModel
              .findOne({ toolId: funcName })
              .exec();
            if (!action) {
              throw new NotFoundException(
                `Action with toolId ${funcName} not found`
              );
            }
            const msg = action.fields.find(
              (field) => field.name === 'message'
            ).value;
            this.chatGateway.emitActions(thread_id, actionType, {
              msg,
              label: action.label,
            });

            // Log action
            // await this.logsService.queueLog({
            //   message: `Action ${actionType} executed with message: ${msg} in thread: ${thread_id}`,
            //   src: 'backend',
            //   thread_id,
            //   asst_id,
            //   level: 'info',
            // });
          } else if (actionType === 'api-call') {
            console.log('action tool = ', funcName);
            // Log placeholder for api-call
            // await this.logsService.queueLog({
            //   message: `Action api-call triggered for thread: ${thread_id}`,
            //   src: 'backend',
            //   thread_id,
            //   asst_id,
            //   level: 'info',
            // });
          }
        }

        toolsOutput.push({
          tool_call_id: toolCall.id,
          output: outputMsg || '',
        });
      }

      await openAI.beta.threads.runs.submitToolOutputs(
        run.thread_id,
        run.id,
        {
          tool_outputs: toolsOutput,
        }
      );

      // Log tool outputs submission
      // await this.logsService.queueLog({
      //   message: `Tool outputs submitted for run ${run.id} in thread: ${thread_id}`,
      //   src: 'backend',
      //   thread_id,
      //   asst_id,
      //   level: 'info',
      // });
    }
  }

  async closeThread(thread_id: string): Promise<Thread> {
    const thread = await this.threadModel
      .findOneAndUpdate(
        { thread_id },
        { status: 'closed', last_updated: new Date() },
        { new: true }
      )
      .exec();

    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    // Emit a WebSocket event if needed (optional)
    this.chatGateway.emitSystemMessage(
      thread_id,
      { content: 'Thread has been closed', role: 'system' },
      {}
    );

    return thread;
  }

  async handleTabClosed(thread_id: string): Promise<Thread> {
    const thread = await this.threadModel
      .findOneAndUpdate(
        { thread_id },
        { status: 'tab_closed', last_updated: new Date() },
        { new: true }
      )
      .exec();

    if (!thread) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    // Optionally log this event or emit a websocket message
    this.chatGateway.emitSystemMessage(
      thread_id,
      { content: 'User has closed the chat tab', role: 'system' },
      {}
    );
    console.log('Thread after the tab closed ', thread);
    return thread;
  }

  async deleteThread(thread_id: string): Promise<{ deleted: boolean }> {
    const result = await this.threadModel.deleteOne({ thread_id }).exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException(`Thread with id ${thread_id} not found`);
    }

    // Emit a WebSocket event to notify clients about thread deletion
    this.chatGateway.emitSystemMessage(
      thread_id,
      { content: 'Thread has been deleted', role: 'system' },
      {}
    );

    return { deleted: true };
  }

  async getThreadCount(account_id: string): Promise<number> {
    const count = await this.threadModel
      .countDocuments({
        account: account_id,
        $expr: { $gt: [{ $size: '$messages' }, 2] },
      })
      .exec();
    return count;
  }

  async toggleStarConvo(threadId: string) {
    const thread = await this.threadModel
      .findOne({ thread_id: threadId })
      .exec();

    if (!thread) {
      throw new BadRequestException(`No thread found with id ${threadId}`);
    }

    thread.starred = !thread.starred;
    await thread.save();

    return { thread: thread, starred: thread.starred };
  }

  async findAllStarConvo(account: string) {
    return this.threadModel.find({ account: account }).lean().exec();
  }

  async findStarConvo(threadId: string) {
    return this.threadModel
      .findOne({ thread_id: threadId }, 'starred')
      .lean()
      .exec();
  }
  async findAllConvoByAsstId(asst_id: string) {
    return this.threadModel.find({ asst_id }).lean().exec();
  }
}
