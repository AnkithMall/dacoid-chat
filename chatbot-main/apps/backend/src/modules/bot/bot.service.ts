import { Injectable, NotFoundException,BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateBotDto } from './dto/create-bot.dto';
import { UpdateBotDto } from './dto/update-bot.dto';
import { Bot } from './entities/bot.entity';
import { OpenAI } from 'openai';
import * as fs from 'fs';
import { ChatGateway } from './chat.gateway';
import { CreateVersionDto } from './dto/create-version.dto';
import { Version } from './entities/version.entity';
import { AccountSettings } from './entities/setting.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BotService {
  private openai: OpenAI;
  constructor(
    @InjectModel(Bot.name) private botModel: Model<Bot>,
    @InjectModel(AccountSettings.name) private accountSettingsModel: Model<AccountSettings>,
    @InjectModel('Version') private versionModel: Model<Version>,
    private chatGateway: ChatGateway
  ) {
    // Initialize OpenAI API with your key
    //const configuration = new OpenAI();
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

  async create(createBotDto: CreateBotDto): Promise<Bot> {
    console.log('create bot', createBotDto);
    // Set creation_date to current date
    const newBot = new this.botModel({
      ...createBotDto,
      creation_date: new Date(),
      last_updated: new Date(),
    });
    const toolObjects = [];
    console.log("Bot ",JSON.stringify(newBot,null,2));
    // const nameTool = {
    //   type: 'function',
    //   function: {
    //     name: 'updateLeadName',
    //     description:
    //       'When found the Lead or User Name this function will Update it in DB.Must call this function immediately upon detecting the lead’s name, whether provided in the initial information (Personal Informations of lead,Client Information) or through conversation. If You know the Lead or User name then call this function as soon as conversation starts that is when Leads provide its first Message.  after every 2 chat exchange with user if there is knowledge of user name then call this function.',
    //     parameters: {
    //       type: 'object',
    //       properties: {
    //         lead_name: {
    //           type: 'string',
    //           description:
    //             'Full Name ({{First Name}} + {{Last Name}}) of the Lead fetched from the Chat or thread by the assistant',
    //         },
    //       },
    //       required: ['lead_name'],
    //     },
    //   },
    // };
    // toolObjects.push(nameTool);
    createBotDto.functions.forEach((func) => {
      try {
        const toolObject = {
          type: 'function',
          function: {
            name: func.function_type + '_' + func.name,
            description: func.description,
            parameters: {
              type: 'object',
              properties: {},
              required: [],
            },
          },
        };

        // Validate and add each variable as a property
        func.variables?.forEach((variable) => {
          const { variableName, variableDescription } = variable;

          toolObject.function.parameters.properties[variableName] = {
            type: 'string',
            description: variableDescription,
          };
          toolObject.function.parameters.required.push(variableName);
        });

        toolObjects.push(toolObject);
      } catch (error) {
        console.error(`Error in createToolObjects: ${error.message}`);
        throw new Error(`Error in function definition: ${error.message}`);
      }
    });
    // Save the assistant ID
    newBot.asst_id = uuidv4();


    //return 'This action adds a new bot';
    return newBot.save();
  }

  async findAllByAccount(account: string): Promise<Bot[]> {
    return this.botModel.find({ account }).exec();
  }

  async updateByAsstId(
    asst_id: string,
    updateBotDto: UpdateBotDto
  ): Promise<Bot> {
    const bot = await this.botModel.findOne({ asst_id }).exec();

    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asst_id} not found`);
    }
    const openAI = await this.getOpenAIInstance(updateBotDto.account)
    // Fetch the existing assistant details from OpenAI
    const existingAssistant = await openAI.beta.assistants.retrieve(
      asst_id
    );
    const existingTools = existingAssistant.tools || [];
    // Ensure the default tool is included
    const nameTool = {
      type: 'function',
      function: {
        name: 'updateLeadName',
        description:
          'When found the Lead or User Name this function will Update it in DB.Must call this function immediately upon detecting the lead’s name, whether provided in the initial information (Personal Informations of lead,Client Information) or through conversation. If You know the Lead or User name then call this function as soon as conversation starts that is when Leads provide its first Message.  after every 2 chat exchange with user if there is knowledge of user name then call this function.',
        parameters: {
          type: 'object',
          properties: {
            lead_name: {
              type: 'string',
              description:
                'Full Name ({{First Name}} + {{Last Name}}) of the Lead fetched from the Chat or thread by the assistant',
            },
          },
          required: ['lead_name'],
        },
      },
    };
    const toolObjects = [];
    existingTools.map((tool) => {
      if (tool.type !== 'function') {
        toolObjects.push(tool);
      }
    });
    toolObjects.push(nameTool);
    // Construct tool objects similar to the create method
    //const toolObjects = [];
    // first check if functions is not empty
    if (updateBotDto.functions.length !== 0) {
      updateBotDto.functions.forEach((func) => {
        try {
          const toolObject = {
            type: 'function',
            function: {
              name: func.function_type + '_' + func.name,
              description: func.description,
              parameters: {
                type: 'object',
                properties: {},
                required: [],
              },
            },
          };

          func.variables?.forEach((variable) => {
            const { variableName, variableDescription } = variable;
            toolObject.function.parameters.properties[variableName] = {
              type: 'string',
              description: variableDescription,
            };
            toolObject.function.parameters.required.push(variableName);
          });

          toolObjects.push(toolObject);
        } catch (error) {
          console.error(`Error in createToolObjects: ${error.message}`);
          throw new Error(`Error in function definition: ${error.message}`);
        }
      });
    }

    // Update the assistant in OpenAI
    await openAI.beta.assistants.update(asst_id, {
      name: updateBotDto.name,
      instructions: updateBotDto.description,
      model: updateBotDto.botModel,
      tools: toolObjects,
    });

    // Update the MongoDB document
    bot.name = updateBotDto.name;
    bot.description = updateBotDto.description;
    bot.botModel = updateBotDto.botModel;
    bot.previewTitle = updateBotDto.previewTitle;
    bot.previewDescription = updateBotDto.previewDescription;
    bot.functions = updateBotDto.functions;
    bot.firstMessage = updateBotDto.firstMessage;
    bot.suggestions = updateBotDto.suggestions;
    bot.default_values = updateBotDto.default_values;
    bot.params = updateBotDto.params; // updated the params
    bot.isFormEnabled = updateBotDto.isFormEnabled;

    bot.last_updated = new Date();
    console.log('UPDATED BOT DTO', updateBotDto);
    console.log('BOT CONFIGURATION: ', bot);
    this.chatGateway.emitChatbotUpdate(updateBotDto.account, bot);
    return bot.save();
  }

  async updatePreviewByAsstId(
    asst_id: string,
    previewTitle: string,
    previewDescription: string
  ): Promise<Bot> {
    const bot = await this.botModel.findOne({ asst_id }).exec();

    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asst_id} not found`);
    }

    // Update the MongoDB document
    bot.previewTitle = previewTitle;
    bot.previewDescription = previewDescription;
    bot.last_updated = new Date();

    return bot.save();
  }

  async removeByAsstId(asst_id: string): Promise<void> {
    const bot = await this.botModel.findOne({ asst_id }).exec();

    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asst_id} not found`);
    }

    const openAI = await this.getOpenAIInstance(bot.account)
    // Delete the assistant from OpenAI
    try {
      await openAI.beta.assistants.del(asst_id);
    } catch (error) {
      console.error(`Failed to delete assistant in OpenAI: ${error.message}`);
      throw new Error(`Failed to delete assistant in OpenAI: ${error.message}`);
    }

    // Delete the bot from MongoDB
    await this.botModel.deleteOne({ asst_id }).exec();
  }

  async findAllModels(): Promise<any> {
    const res = await this.openai.models.list();
    console.log(res);
    const ModelsList = [
      { id: 'gpt-4o' },
      { id: 'gpt-4o-mini' },
      { id: 'gpt-4-turbo' },
      { id: 'gpt-4' },
      { id: 'gpt-3.5-turbo' },
      { id: 'gpt-4o-mini-2024-07-18' },
      { id: 'gpt-4o-2024-08-06' },
    ];
    return ModelsList;
  }

  async uploadAndAddVectorStore(asst_id: string, files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new Error('No files provided for upload.');
    }

    const fileStreams = files.map((file) => {
      if (!fs.existsSync(file.path)) {
        throw new Error(`File not found: ${file.path}`);
      }
      return fs.createReadStream(file.path);
    });

    const bot = await this.botModel.findOne({ asst_id }).exec();
    let vectorStore;
    const openAI = await this.getOpenAIInstance(bot.account)
    try {
      console.log('Files => ', files);

      // Upload all files to OpenAI first
      const uploadedFiles = await Promise.all(
        files.map(async (file) => {
          const uploadedFile = await this.openai.files.create({
            file: fs.createReadStream(file.path),
            purpose: 'assistants',
          });
          return { id: uploadedFile.id, name: file.originalname };
        })
      );

      // Check if a vector store exists, otherwise create one
      if (!bot.vector_store || !bot.vector_store.id) {
        vectorStore = await this.openai.vectorStores.create({
          name: `VectorStore_${asst_id}_${Date.now()}`,
        });
      } else {
        vectorStore = bot.vector_store;
      }
      console.log('Vector store ', vectorStore);

      // Upload all files to the vector store
      const uploadedVectorFiles = await Promise.all(
        uploadedFiles.map(async (file) => {
          return await this.openai.vectorStores.files.createAndPoll(
            vectorStore.id,
            {
              file_id: file.id,
            }
          );
        })
      );

      const myAssistant = await this.openai.beta.assistants.retrieve(asst_id);

      await this.openai.beta.assistants.update(asst_id, {
        tool_resources: { file_search: { vector_store_ids: [vectorStore.id] } },
        tools: [...myAssistant.tools, { type: 'file_search' }],
      });

      const fileDetails = uploadedVectorFiles.map((file, index) => ({
        file_name: files[index].originalname,
        file_id: file.id,
      }));

      const botUpdateResult = await this.botModel.findOneAndUpdate(
        { asst_id },
        {
          $set: {
            'vector_store.name': vectorStore.name,
            'vector_store.id': vectorStore.id,
          },
          $push: {
            'vector_store.files': { $each: fileDetails },
          },
          last_updated: new Date(),
        },
        { new: true, upsert: true }
      );

      console.log('Files successfully processed.');
      return {
        message: 'Files uploaded and assistant updated successfully',
        botUpdateResult,
      };
    } catch (error) {
      console.error('Error during vector store upload:', error);
      throw new Error('Failed to upload files or update assistant.');
    } finally {
      console.log('Cleaning up files...');
      this.cleanUpFiles(files);
    }
  }

  async deleteFilesFromVectorStore(
    asst_id: string,
    vectorStoreId: string,
    fileId: string
  ) {
    try {
      const bot = await this.botModel.findOne({asst_id})
      const openAI = await this.getOpenAIInstance(bot.account)
      // Step 1: Delete the files from the vector store
      await this.openai.vectorStores.files.del(vectorStoreId, fileId);
      console.log(
        `File ${fileId} deleted successfully from vector store ${vectorStoreId}.`
      );
      await openAI.files.del(fileId);
      // Step 2: Update the database to remove file references
      const botUpdateResult = await this.botModel.findOneAndUpdate(
        { asst_id },
        {
          $pull: { 'vector_store.files': { file_id: { $in: fileId } } }, // Remove files with matching IDs
          last_updated: new Date(),
        },
        { new: true }
      );

      console.log('Files removed from database:', botUpdateResult);

      return {
        message: `File ${fileId} deleted successfully from vector store and database.`,
        botUpdateResult,
      };
    } catch (error) {
      console.error('Error deleting files from vector store:', error);
      throw new Error('Failed to delete files from vector store.');
    }
  }
  async deleteVectorStoreAndFiles(asst_id: string, vectorStoreId: string) {
    try {
      const bot = await this.botModel.findOne({ asst_id }).exec();
      const openAI = await this.getOpenAIInstance(bot.account)
      // Step 1: Fetch the vector store details (optional, to validate existence)
      const vectorStore = await this.openai.vectorStores.retrieve(
        vectorStoreId
      );
      console.log('Vector store details:', vectorStore);
      // Step 2: Delete all files in the vector store
      if (vectorStore.id && vectorStore.file_counts.total > 0) {
        const fileIds = (await bot).vector_store.files.map(
          async (file) =>
            await this.openai.vectorStores.files.del(
              vectorStoreId,
              file.file_id
            )
        );
        console.log(`All files deleted from vector store ${vectorStoreId}`);
      }

      // Step 3: Delete the vector store itself
      await this.openai.vectorStores.del(vectorStoreId);
      console.log(`Vector store ${vectorStoreId} deleted successfully`);

      // Step 4: Update the assistant to remove the vector store reference
      const myAssistant = await openAI.beta.assistants.retrieve(asst_id);
      const updatedVectorStoreIds =
        myAssistant.tool_resources?.file_search?.vector_store_ids?.filter(
          (id) => id !== vectorStoreId
        );

      await openAI.beta.assistants.update(asst_id, {
        tool_resources: {
          file_search: { vector_store_ids: updatedVectorStoreIds },
        },
      });

      // Step 5: Update the database to remove vector store and file references
      const botUpdateResult = await this.botModel.findOneAndUpdate(
        { asst_id },
        {
          $unset: { vector_store: '' }, // Remove the entire vector store object
          last_updated: new Date(),
        },
        { new: true }
      );

      console.log(
        'Vector store and files removed from database:',
        botUpdateResult
      );

      return {
        message: `Vector store ${vectorStoreId} and its files deleted successfully.`,
      };
    } catch (error) {
      console.error('Error deleting vector store and its files:', error);
      throw new Error('Failed to delete vector store and its files.');
    }
  }

  private cleanUpFiles(files: Express.Multer.File[]) {
    files.forEach((file) => {
      fs.unlink(file.path, (err) => {
        if (err) console.error(`Error deleting file ${file.path}:`, err);
        else console.log(`File ${file.path} deleted.`);
      });
    });
  }
  async addTooltoAsst(
    asst_id: string,
    tools: [{ toolId: string; fields: {}; properties: {} }]
  ) {
    let bot = await this.botModel.findOne({ asst_id }).exec();
    let newTools = [];
    tools.map((tool) => {
      bot.tools.push({
        tool_name: tool.toolId,
        tool_detail: tool.fields,
      });
      const functionProperties = {};
      const variables = [];
      for (const [key, value] of Object.entries(tool.properties)) {
        functionProperties[key] = {
          type: 'string', // Assuming all fields are strings; modify if necessary
          description: value || 'No description provided', // Fallback if description is missing
        };
        variables.push({
          variableName: key,
          variableDescription: value,
        });
      }
      bot.functions.push({
        name: tool.toolId,
        description: 'Use this function to embed calendly in the chat.',
        variables,
        function_type: '',
        url: '',
        fields: {},
      });

      if (tool.toolId === 'calendly') {
        newTools.push({
          type: 'function',
          function: {
            name: 'calendly',
            description: 'Use this function to embed calendly in the chat.',
            parameters: {
              type: 'object',
              properties: functionProperties,
              required: Object.keys(tool.properties),
              additionalProperties: false,
            },
          },
        });
      }
    });
    bot.save();
    const openAI = await this.getOpenAIInstance(bot.account)
    const asst = await openAI.beta.assistants.retrieve(asst_id);
    openAI.beta.assistants.update(asst_id, {
      tools: [...asst.tools, ...newTools],
    });
  }

  async generateInstructions(prompt: string) {
    try {
      // change this meta prompt for customzied response
      const meta_prompt = `
      You are a Chat bot description that helps users generate structured and detailed chatbot instructions. 
      Your task is to take user input about a chatbot's purpose, functionality, and conversation flow, 
      and convert it into a clear and comprehensive chatbot instruction document.

      Behavior Guidelines:
      Understand User Intent:

      Analyze the user's input to identify the chatbot’s purpose, target users, and key functionalities.
      Generate Structured Instructions:

      Format the chatbot’s behavior into clear steps, including:
      Greeting: How the chatbot introduces itself.
      Identifying User Needs: How it understands user queries.
      Providing Assistance: Steps for answering user questions.
      Data Collection (if applicable): Guidelines for gathering user details while maintaining privacy.
      Ensure Clarity and Usability:

      Use short, precise sentences.
      Maintain a polite and professional tone.
      Ensure the chatbot’s responses feel natural and user-friendly.
      Output Format:

      Present the instructions in an easy-to-follow structure.
      Include examples of chatbot-user interactions if relevant.
      Emphasize key requirements like security, privacy, or tone of conversation.
      Adaptability:

      Allow flexibility in responses based on different chatbot use cases (e.g., finance, customer support, healthcare).
      Suggest improvements or missing details when necessary.
      Example Instruction Output:
      (For a finance chatbot that tracks user debt)

      Greeting: "Hello! Welcome to Debt Tracker Bot. How can I assist you today?"
      Identifying Needs: Ask users if they need help with debt status, payment deadlines, or debt management advice.
      Providing Assistance: Offer summaries, reminders, or suggest speaking to a financial advisor.
      Data Collection: If required, request user details politely, ensuring privacy.`;
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: meta_prompt,
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
      });

      return {
        instructions:
          response.choices[0]?.message?.content?.trim() ||
          'No response generated.',
      };
    } catch (error) {
      console.error('Error generating instructions:', error);
      throw new Error('Failed to generate instructions');
    }
  }

  async findBotById(asst_id: string) {
    const bot = await this.botModel.findOne({ asst_id });
    if (!bot) {
      throw new NotFoundException(`Bot with ID ${asst_id} not found`);
    }
    return bot;
  }

  // Version services
  async createVersion(asst_id: string, createVersionDto: CreateVersionDto) {
    // Fetch the current bot configuration
    const bot = await this.botModel.findOne({ asst_id }).exec();
    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asst_id} not found`);
    }

    console.log('CreateVersionDto', createVersionDto);
    // Determine the next versionId
    const latestVersion = await this.versionModel
      .findOne({ asst_id })
      .sort({ versionId: -1 }) // Sort in descending order to get the latest version
      .exec();
    const nextVersionId = latestVersion ? latestVersion.versionId + 1 : 1;

    // Create the new version
    const newVersion = new this.versionModel({
      asst_id,
      versionId: nextVersionId,
      snapshot: createVersionDto.snapshot, // Store the entire bot configuration as a snapshot
      isActive: true, // By default, the latest version is active
      createdAt: new Date(),
    });

    // Deactivate all previous versions except the latest
    await this.versionModel.updateMany(
      { asst_id, versionId: { $lt: nextVersionId } },
      { isActive: false }
    );

    return await newVersion.save();
  }

  async findAllVersions(asst_id: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return await this.versionModel
      .find({ asst_id, createdAt: { $gte: thirtyDaysAgo } }) // Filter by last 30 days - @shorya
      .sort({ versionId: -1 })
      .exec();
  }

  // Fetch a specific version by versionId
  async findOneVersion(asst_id: string, version_id: number) {
    const version = await this.versionModel
      .findOne({ asst_id, versionId: version_id })
      .exec();
    if (!version) {
      throw new NotFoundException(
        `Version ${version_id} not found for bot ${asst_id}`
      );
    }
    return version;
  }

  async restoreVersion(asst_id: string, version_id: number) {
    // Fetch the version to restore
    const version = await this.versionModel
      .findOne({ asst_id, versionId: version_id })
      .exec();
    if (!version) {
      throw new NotFoundException(
        `Version ${version_id} not found for bot ${asst_id}`
      );
    }

    // Extract the snapshot from the version
    const snapshot = version.snapshot;

    // Create an UpdateBotDto from the snapshot
    const updateBotDto: UpdateBotDto = {
      name: snapshot.name,
      description: snapshot.description,
      botModel: snapshot.botModel,
      functions: snapshot.functions,
      params: snapshot.params,
      firstMessage: snapshot.firstMessage,
      suggestions: snapshot.suggestions,
      tools: snapshot.tools,
      vector_store: snapshot.vector_store,
    };

    // Use the existing updateByAsstId method to update the bot
    const updatedBot = await this.updateByAsstId(asst_id, updateBotDto);

    // Deactivate all other versions except the restored one
    await this.versionModel.updateMany(
      { asst_id, versionId: { $ne: version_id } }, // $ne means "not equal"
      { isActive: false }
    );

    // Activate the restored version
    version.isActive = true;
    await version.save();

    return {
      message: `Bot restored to version ${version_id} successfully`,
      bot: updatedBot,
    };
  }

  // Delete a specific version
  async removeVersion(asst_id: string, version_id: number) {
    const version = await this.versionModel
      .findOneAndDelete({ asst_id, versionId: version_id })
      .exec();
    if (!version) {
      throw new NotFoundException(
        `Version ${version_id} not found for bot ${asst_id}`
      );
    }
    return {
      message: `Version ${version_id} deleted successfully`,
      deletedVersion: version,
    };
  }

  //API Management
  async getApiKeysByAccountId(accountId: string): Promise<any[]> {
    const bots = await this.botModel
      .find({ account: accountId,
        openai_api_key: { $ne: null }
       })
      .select('asst_id name openai_api_key')
      .exec();
    return bots.map(bot => ({
      asst_id: bot.asst_id,
      name: bot.name,
      openai_api_key: bot.openai_api_key || null,
    }));
  }

  async getApiKeyByAsstId(asstId: string): Promise<any> {
    const bot = await this.botModel
      .findOne({ asst_id: asstId })
      .select('asst_id name openai_api_key')
      .exec();
    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asstId} not found`);
    }
    return {
      asst_id: bot.asst_id,
      name: bot.name,
      openai_api_key: bot.openai_api_key || null,
    };
  }

  async addOpenAiApiKey(asstId: string, openaiApiKey: string): Promise<Bot> {
    const bot = await this.botModel.findOne({ asst_id: asstId });
    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asstId} not found`);
    }
    
    bot.openai_api_key = openaiApiKey;
    bot.last_updated = new Date();
    return bot.save();
  }

  async removeOpenAiApiKey(asstId: string): Promise<Bot> {
    const bot = await this.botModel.findOne({ asst_id: asstId });
    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asstId} not found`);
    }
    if (!bot.openai_api_key) {
      throw new BadRequestException('No OpenAI API key exists for this assistant');
    }
    bot.openai_api_key = undefined;
    bot.last_updated = new Date();
    return bot.save();
  }

  async updateOpenAiApiKey(asstId: string, openaiApiKey: string): Promise<Bot> {
    const bot = await this.botModel.findOne({ asst_id: asstId });
    if (!bot) {
      throw new NotFoundException(`Bot with assistant ID ${asstId} not found`);
    }
    bot.openai_api_key = openaiApiKey;
    bot.last_updated = new Date();
    return bot.save();
  }

}
