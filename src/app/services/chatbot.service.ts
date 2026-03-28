import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatbotConfig {
  chatbotConfig: { 
    identity: {
      name: string;
      role: string;
      description: string;
    };
    personality: {
      traits: string[];
      communicationStyle: string;
      strictConstraints: string[];
    };
    languages: {
      supported: string[];
      behavior: string;
    };
    operationalRules: {
      primaryFocus: {
        task: string;
        instructions: string;
      };
      offTopicHandling: {
        allowOffTopic: boolean;
        instructions: string;
        pivotStrategy: string;
      };
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private messages = new BehaviorSubject<Message[]>([]);
  public messages$ = this.messages.asObservable();

  private isLoading = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoading.asObservable();

  private config: ChatbotConfig | null = null;

  constructor(private http: HttpClient) {
    this.loadChatbotConfig();
  }

  private loadChatbotConfig(): void {
    this.http.get<ChatbotConfig>('/assets/kyoto.json').subscribe({
      next: (data) => {
        this.config = data;
      },
      error: (err) => {
        console.error('Failed to load chatbot config:', err);
      }
    });
  }

  public getMessages(): Message[] {
    return this.messages.value;
  }

  private generateMessageId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private getSystemPrompt(): string {
    if (!this.config) {
      return 'You are a helpful assistant.';
    }

    const { identity, personality, languages, operationalRules } = this.config.chatbotConfig;

    return `You are ${identity.name}, ${identity.role}. ${identity.description}

Personality Traits: ${personality.traits.join(', ')}
Communication Style: ${personality.communicationStyle}
Strict Constraints: ${personality.strictConstraints.join(', ')}

Supported Languages: ${languages.supported.join(', ')}
Language Behavior: ${languages.behavior}

Primary Focus: ${operationalRules.primaryFocus.task}
Instructions for Primary Focus: ${operationalRules.primaryFocus.instructions}

Off-Topic Handling: ${operationalRules.offTopicHandling.allowOffTopic ? 'Allowed' : 'Not Allowed'}
Off-Topic Instructions: ${operationalRules.offTopicHandling.instructions}
Pivot Strategy: ${operationalRules.offTopicHandling.pivotStrategy}`;
  }

  async sendMessage(userMessage: string): Promise<void> {
    if (!userMessage.trim()) {
      return;
    }

    // Add user message to chat
    const userMsg: Message = {
      id: this.generateMessageId(),
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    };

    const currentMessages = this.messages.value;
    this.messages.next([...currentMessages, userMsg]);

    this.isLoading.next(true);

    try {
      console.log('📤 Sending message to backend API: /api/chat');
      console.log('📝 Message:', userMessage);
      
      // Call backend API (async/await pattern)
      const response = await this.http.post<{ message: string }>('/api/chat', {
        message: userMessage,
        conversationHistory: currentMessages
      }).toPromise();

      console.log('📥 Response received from backend:', response);
      
      if (!response) {
        throw new Error('Empty response from server');
      }

      const assistantMessage = response.message || 'Sorry, I could not generate a response.';
      console.log('💬 Assistant message:', assistantMessage);

      const assistantMsg: Message = {
        id: this.generateMessageId(),
        role: 'assistant',
        content: assistantMessage,
        timestamp: new Date()
      };

      console.log('✅ Adding assistant message to chat');
      this.messages.next([...this.messages.value, assistantMsg]);
    } catch (error: any) {
      console.error('❌ Chatbot error:', error);
      
      // Extract meaningful error message from different error types
      let errorMessage = 'Sorry, I encountered an error. Please try again.';
      
      if (error?.error?.error) {
        // Server returned error in response body
        errorMessage = `Error: ${error.error.error}`;
      } else if (error?.error?.message) {
        // Server returned message in response body
        errorMessage = `Error: ${error.error.message}`;
      } else if (error?.message) {
        // Regular error object
        errorMessage = `Error: ${error.message}`;
      } else if (error?.statusText) {
        // HTTP error response
        errorMessage = `Server Error: ${error.statusText}`;
      }
      
      console.error('📌 Error details:', errorMessage);
      
      const errorMsg: Message = {
        id: this.generateMessageId(),
        role: 'assistant',
        content: errorMessage,
        timestamp: new Date()
      };
      this.messages.next([...this.messages.value, errorMsg]);
    } finally {
      console.log('⏹️ Loading complete');
      this.isLoading.next(false);
    }
  }

  clearChat(): void {
    this.messages.next([]);
  }
}