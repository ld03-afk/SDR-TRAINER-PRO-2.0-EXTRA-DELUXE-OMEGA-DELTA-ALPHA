
import { Component, Input, Output, EventEmitter, signal, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

@Component({
  selector: 'app-chat-interface',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-full max-w-4xl mx-auto bg-slate-900 shadow-2xl rounded-xl border border-slate-700 overflow-hidden">
      <!-- Header -->
      <div class="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
            <span class="material-icons-outlined text-xl">person</span>
          </div>
          <div>
            <h2 class="font-semibold text-white">Lead (Simulação)</h2>
            <p class="text-xs text-slate-400 flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Online
            </p>
          </div>
        </div>
        <button (click)="finish.emit()" class="text-xs uppercase tracking-wider text-slate-400 hover:text-white transition-colors">
          Encerrar
        </button>
      </div>

      <!-- Messages Area -->
      <div class="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900" #scrollContainer>
        @for (msg of messages(); track $index) {
          <div [class]="'flex ' + (msg.role === 'user' ? 'justify-end' : 'justify-start')">
            <div [class]="'max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ' + 
              (msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none')">
              {{ msg.text }}
            </div>
          </div>
        }
        
        @if (isLoading()) {
          <div class="flex justify-start">
            <div class="bg-slate-800 border border-slate-700 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1">
              <div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
              <div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-.3s]"></div>
              <div class="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-.5s]"></div>
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="p-4 bg-slate-800 border-t border-slate-700">
        <div class="flex gap-2">
          <input 
            type="text" 
            [(ngModel)]="newMessage" 
            (keyup.enter)="sendMessage()"
            placeholder="Digite sua resposta..."
            [disabled]="isLoading()"
            class="flex-1 bg-slate-900 text-white border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 transition-all"
          >
          <button 
            (click)="sendMessage()"
            [disabled]="!newMessage.trim() || isLoading()"
            class="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-lg px-6 transition-colors flex items-center justify-center"
          >
            <span class="material-icons-outlined">send</span>
          </button>
        </div>
      </div>
    </div>
  `
})
export class ChatInterfaceComponent implements AfterViewChecked {
  messages = signal<ChatMessage[]>([]);
  @Input() isLoading = signal(false);
  @Output() onSendMessage = new EventEmitter<string>();
  @Output() finish = new EventEmitter<void>();

  newMessage = '';

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  @Input() set initialMessages(msgs: ChatMessage[]) {
    this.messages.set(msgs);
  }

  sendMessage() {
    if (this.newMessage.trim() && !this.isLoading()) {
      this.onSendMessage.emit(this.newMessage);
      this.newMessage = '';
    }
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }
}
