import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FaqKnowledgeBase } from './entity/faq-knowledge-base.entity';
import { Model } from 'mongoose';
import { CreateFaqDto } from './dto/create-faq.dto';
import { createClient } from '@supabase/supabase-js';
import { OpenAIEmbeddings } from '@langchain/openai';

@Injectable()
export class FaqKnowledgeBaseService {
  constructor(
    @InjectModel('FaqKnowledgeBase') // Use `.name` for consistency
    private readonly faqKnowledgeBaseModel: Model<FaqKnowledgeBase>
  ) {}

  // Get all FAQs
  async getFaqKnowledgeBase(asst_id: string) {
    return await this.faqKnowledgeBaseModel.find({ asst_id }).exec();
  }

  // Get specific FAQ
  async getFaqKnowledgeBaseById(faqId: string) {
    const faq = await this.faqKnowledgeBaseModel.findById(faqId);
    if (!faq) {
      throw new NotFoundException(`FAQ with ID ${faqId} not found`);
    }
    return faq;
  }

  // Create Question (FAQ)
  async createFaqKnowledgeBase(createFaqDto: CreateFaqDto) {
    const newFaq = new this.faqKnowledgeBaseModel(createFaqDto);
    const savedFaq = await newFaq.save();
    // --- Supabase Vector Sync ---
    console.log('[FAQ] Creating FAQ:', savedFaq);
    await this.syncFaqToVectorStore(savedFaq);
    return savedFaq;
  }

  // Update Question (FAQ)
  async updateFaqKnowledgeBase(updateFaqDto: CreateFaqDto, faqId: string) {
    const updatedFaq = await this.faqKnowledgeBaseModel.findByIdAndUpdate(
      faqId,
      updateFaqDto,
      { new: true, runValidators: true } // Ensures validation rules apply
    );
    if (!updatedFaq) {
      throw new NotFoundException(`FAQ with ID ${faqId} not found`);
    }
    // --- Supabase Vector Sync ---
    console.log('[FAQ] Updating FAQ:', updatedFaq);
    await this.syncFaqToVectorStore(updatedFaq);
    return updatedFaq;
  }

  // Delete Question (FAQ)
  async deleteFaqKnowledgeBase(faqId: string) {
    const deletedFaq = await this.faqKnowledgeBaseModel.findByIdAndDelete(faqId);
    if (!deletedFaq) {
      throw new NotFoundException(`FAQ with ID ${faqId} not found`);
    }
    // --- Supabase Vector Delete ---
    console.log('[FAQ] Deleting FAQ:', deletedFaq);
    await this.deleteFaqFromVectorStore(faqId);
    return { message: `FAQ with ID ${faqId} deleted successfully` };
  }

  // --- Helper: Sync FAQ to Vector Store ---
  private async syncFaqToVectorStore(faq: FaqKnowledgeBase) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const embedder = new OpenAIEmbeddings({ apiKey: process.env.OPENAI_API_KEY });
    const content = `${faq.question} ${faq.answer}`;
    console.log('[FAQ] Generating embedding for content:', content);
    const [embedding] = await embedder.embedDocuments([content]);
    console.log('[FAQ] Generated embedding:', embedding);
    try {
      const { data, error } = // In your syncFaqToVectorStore method
      await supabase.rpc('upsert_faq_vector_knowledge_base', {
      p_faq_id: faq._id.toString(),
      p_question: faq.question,
      p_answer: faq.answer,
      p_embedding: embedding,
      p_asst_id: faq.asst_id, 
    });
      console.log('[FAQ] Supabase upsert RPC result:', { data, error });
    } catch (err) {
      console.error('[FAQ] Error calling Supabase upsert RPC:', err);
    }
  }

  // --- Helper: Delete FAQ from Vector Store ---
  private async deleteFaqFromVectorStore(faqId: string) {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
    try {
      const { data, error } = await supabase.rpc('delete_faq_vector_knowledge_base', {
        p_faq_id: faqId,
      });
      console.log('[FAQ] Supabase delete RPC result:', { data, error });
    } catch (err) {
      console.error('[FAQ] Error calling Supabase delete RPC:', err);
    }
  }
}
