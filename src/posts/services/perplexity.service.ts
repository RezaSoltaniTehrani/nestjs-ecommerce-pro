import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PostsService } from './posts.service';
import {
  PERPLEXITY_MODEL,
  PERPLEXITY_PROVIDER,
  PerplexityProvider,
} from '../models/perplexity';
import { APICallError, generateObject, generateText } from 'ai';
import { z } from 'zod';
import { groq } from '@ai-sdk/groq';

const GROQ_MODEL = 'llama-3.3-70b-versatile';
@Injectable()
export class PerplexityTaskService {
  private readonly logger = new Logger(PerplexityTaskService.name);
  constructor(
    @Inject(PERPLEXITY_PROVIDER) private perplexity: PerplexityProvider,
    @Inject(forwardRef(() => PostsService))
    private postService: PostsService,
  ) {}

  async getLastPostSlugs() {
    const lastPosts = await this.postService.findMany({
      take: 3,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        slug: true,
        title: true,
      },
    });
    return lastPosts.map((post) => {
      return { title: post.title, slug: post.slug };
    });
  }

  async generatePost() {
    const posts = await this.getLastPostSlugs();
    const titleStrings = posts.map((post) => post.title).join('\n');
    try {
      const response = await generateText({
        model: this.perplexity(PERPLEXITY_MODEL),
        presencePenalty: 0.3,
        maxTokens: 2048,
        temperature: 0.7,
        topP: 0.9,
        prompt: `
        Você é um jornalista profissional encarregado de escrever resumos de notícias concisos e envolventes. 
        Escreva um artigo sobre os últimos acontecimentos em domínio específico como por exemplo, noticias do mercado financeiro e economia.
        
        Não escreva sobre os seguintes assuntos com título: 
        ${titleStrings}
        
        O artigo deve:
        - Ter um título (até 10 palavras) que chame a atenção e seja relevante.
        - Incluir uma introdução resumindo os pontos principais (2-4 frases).
        - Fornecer conteúdo detalhado em um tom neutro e profissional (300-600 palavras).
        - Terminar com uma breve declaração conclusiva ou contexto para desenvolvimentos futuros.
        - Incluir uma lista de links de onde foi extraído o conteúdo como referências.
        
        Certifique-se de que as informações sejam baseadas em fatos, atuais e adequadamente referenciadas.
        
        [Opcional: Incluir instruções adicionais de formatação, por exemplo, marcadores para pontos principais.]
        
        Utilizar as seguintes fontes de noticias:
        - InfoMoney
        - Valor Econômico
        - Money Times Br
        - Cnn Dinheiro
        - Istoé Dinheiro
        - E-Investidor
        - Uol economia
        - Jovem Pan 
        - G1
        - R7
        - O Globo
        - Bloomberg Linea Brasil
        - Forbes
        - Economia & Negocios Estadão
        `,
      });
      return response.text;
    } catch (error) {
      console.log(error);
    }
  }

  async generateBrief(postContent: string) {
    const response = await generateText({
      model: this.perplexity(PERPLEXITY_MODEL),
      prompt: `
        Gere um resumo do artigo em 2-3 frases.
        ${postContent}
      `,
    });
    return response.text;
  }

  async createPostObject(postContent: string) {
    const posts = await this.getLastPostSlugs();
    const slugStrings = posts.map((post) => post.slug).join(' ');
    const response = await generateObject({
      model: groq(GROQ_MODEL),
      schema: z.object({
        slug: z
          .string()
          .describe(
            `The slug of the post based on the title and not in the format of the existing slugs: ${slugStrings}`,
          ),
        category: z
          .enum([
            'Fundos Investimentos',
            'Investimentos Bolsa de Valores',
            'Investimentos Genérico',
            'Carteiras de Ações e Investimentos Futuros',
          ])
          .describe(
            'Attribute the category of the post based on the provided options',
          ),
        title: z.string().describe('The title of the post'),
        readTime: z.number().describe('Minutes estimated to read the post'),
        content: z.string().describe('The content of the post, in HTML format'),
      }),
      prompt: `
        Format the following content into a valid HTML post:
        ${postContent}
      `,
    });
    return response.object;
  }

  @Cron('0 0 8-18 * * *', {
    disabled: process.env.NODE_ENV !== 'production',
    name: 'Creating day posts',
  })
  async handleDayPosts() {
    await this.createPost();
  }

  @Cron('0 0 21,0,3,6 * * *', {
    disabled: process.env.NODE_ENV !== 'production',
    name: 'Creating night posts',
  })
  async handleNightPosts() {
    await this.createPost();
  }

  async createPost() {
    try {
      this.logger.log('Generating post...');
      const postContent = await this.generatePost();

      const [brief, { title, slug, category, content, readTime }] =
        await Promise.all([
          this.generateBrief(postContent),
          this.createPostObject(postContent),
        ]);

      await this.postService.create({
        slug,
        title,
        brief,
        content,
        readTime,
        categories: [category],
      });
      this.logger.log(`Post created: ${title}`);
    } catch (error) {
      if (APICallError.isInstance(error)) console.log(error);
      else console.log(error);
    }
  }
}
