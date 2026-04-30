import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly client: AxiosInstance;
  private readonly apiKey: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('geminiApiKey') || '';
    this.client = axios.create({
      baseURL: 'https://generativelanguage.googleapis.com/v1beta',
      headers: { 'Content-Type': 'application/json' },
      timeout: 30000,
    });
  }

  async generate(systemPrompt: string, userPrompt: string, maxRetries = 3): Promise<string> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const res = await this.client.post(
          `/models/gemini-flash-latest:generateContent?key=${this.apiKey}`,
          {
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            generationConfig: { maxOutputTokens: 4000 },
          },
        );
        return res.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } catch (err) {
        this.logger.warn(`LLM attempt ${attempt}/${maxRetries} failed: ${(err as Error).message}`);
        if (attempt === maxRetries) {
          throw new ServiceUnavailableException('LLM service unavailable. Please try again.');
        }
        await new Promise(r => setTimeout(r, 1000 * attempt));
      }
    }
    throw new ServiceUnavailableException('LLM service unavailable.');
  }
}
