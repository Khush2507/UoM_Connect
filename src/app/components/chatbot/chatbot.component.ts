import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatbotService, Message } from '../../services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Chatbot Modal Overlay -->
    <div *ngIf="isOpen" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-end p-4 backdrop-blur-sm">
      <!-- Chatbot Window -->
      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700 overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-yellow-500 via-yellow-600 to-orange-600 text-white px-6 py-5 flex items-center justify-between shadow-lg">
          <div class="flex items-center gap-3">
            <img src="assets/Kyoto2.png" alt="Kyoto" class="w-10 h-10 object-contain animate-pulse">
            <div>
              <h3 class="font-bold text-xl">Kyoto Milli</h3>
              <p class="text-xs opacity-85 font-medium">Website Assistant</p>
            </div>
          </div>
          <button (click)="closeChat()" 
                  class="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-full transition transform hover:scale-110">
            ✕
          </button>
        </div>

        <!-- Messages Container -->
        <div class="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white dark:from-gray-800 dark:to-gray-850 p-6" #messagesContainer>
          <!-- Welcome Message -->
          <div *ngIf="messages.length === 0" class="flex flex-col items-center justify-center h-full text-center py-12">
            <div class="text-6xl mb-4 animate-bounce">👋</div>
            <p class="text-xl font-bold text-gray-800 dark:text-white mb-3">Welcome to Kyoto Milli</p>
            <p class="text-sm text-gray-600 dark:text-gray-300 leading-relaxed max-w-xs">
              I'm here to help you navigate the university website and answer your questions step-by-step.
            </p>
          </div>

          <!-- Messages -->
          <div class="space-y-4">
            <div *ngFor="let msg of messages; let last = last" 
                 [ngClass]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'"
                 [class.mb-4]="!last">
              <!-- User Message -->
              <div *ngIf="msg.role === 'user'"
                   class="bg-yellow-600 text-white rounded-2xl rounded-tr-none px-5 py-3 max-w-xs break-words shadow-md hover:shadow-lg transition text-sm leading-relaxed">
                {{ msg.content }}
              </div>
              
              <!-- Assistant Message -->
              <div *ngIf="msg.role === 'assistant'"
                   class="bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-50 rounded-2xl rounded-tl-none px-5 py-3 max-w-xs shadow-md hover:shadow-lg transition border border-gray-200 dark:border-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                {{ msg.content }}
              </div>
            </div>

            <!-- Loading Indicator -->
            <div *ngIf="isLoading" class="flex justify-start">
              <div class="bg-white dark:bg-gray-700 rounded-2xl rounded-tl-none px-5 py-3 shadow-md border border-gray-200 dark:border-gray-600">
                <div class="flex gap-2 items-center">
                  <div class="w-2.5 h-2.5 bg-yellow-600 rounded-full animate-bounce"></div>
                  <div class="w-2.5 h-2.5 bg-yellow-600 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                  <div class="w-2.5 h-2.5 bg-yellow-600 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Input Area -->
        <div class="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 py-4 shadow-lg">
          <div class="flex gap-3">
            <input 
              [(ngModel)]="userInput"
              (keyup.enter)="sendMessage()"
              [disabled]="isLoading"
              type="text"
              placeholder="Type your question..."
              class="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent dark:bg-gray-700 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
            />
            <button 
              (click)="sendMessage()"
              [disabled]="isLoading || !userInput.trim()"
              class="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-3 rounded-xl transition font-semibold disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 text-sm">
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes bounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    
    .animate-bounce {
      animation: bounce 1s infinite;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    ::-webkit-scrollbar {
      width: 6px;
    }

    ::-webkit-scrollbar-track {
      background: transparent;
    }

    ::-webkit-scrollbar-thumb {
      background: #fbbf24;
      border-radius: 3px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: #f59e0b;
    }
  `]
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;

  isOpen = false;
  messages: Message[] = [];
  userInput = '';
  isLoading = false;

  constructor(private chatbotService: ChatbotService) {}

  ngOnInit() {
    this.chatbotService.messages$.subscribe(messages => {
      this.messages = messages;
    });

    this.chatbotService.isLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      // Scroll not available yet
    }
  }

  async sendMessage(): Promise<void> {
    if (!this.userInput.trim()) return;

    const message = this.userInput;
    this.userInput = '';

    await this.chatbotService.sendMessage(message);
  }

  openChat(): void {
    this.isOpen = true;
  }

  closeChat(): void {
    this.isOpen = false;
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
  }
}
