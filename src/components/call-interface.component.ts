
import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../services/audio.service';

@Component({
  selector: 'app-call-interface',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col h-full max-w-md mx-auto bg-slate-900 rounded-xl overflow-hidden relative">
      
      <!-- Call Header -->
      <div class="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-10">
        <div class="flex flex-col items-center w-full">
           <div class="w-24 h-24 rounded-full bg-slate-800 border-4 border-slate-700 flex items-center justify-center mb-4 shadow-lg">
             <span class="material-icons-outlined text-5xl text-slate-400">person</span>
           </div>
           <h2 class="text-2xl font-bold text-white tracking-tight">Lead (Simulação)</h2>
           <p class="text-blue-400 font-medium mt-1">{{ callStatus() }}</p>
        </div>
      </div>

      <!-- Main Visualizer Area -->
      <div class="flex-1 flex flex-col items-center justify-center relative">
        <!-- Visualizer Rings -->
        @if (isProcessing()) {
           <div class="absolute inset-0 flex items-center justify-center">
             <div class="w-64 h-64 border-4 border-blue-500/20 rounded-full animate-[spin_3s_linear_infinite]"></div>
             <div class="w-48 h-48 border-4 border-blue-500/40 rounded-full absolute animate-[spin_2s_linear_infinite_reverse]"></div>
           </div>
        }
        
        @if (audioService.isRecording()) {
          <div class="flex gap-1 h-12 items-center">
             <div class="w-1 bg-red-500 h-4 animate-[bounce_1s_infinite]"></div>
             <div class="w-1 bg-red-500 h-8 animate-[bounce_1.2s_infinite]"></div>
             <div class="w-1 bg-red-500 h-6 animate-[bounce_0.8s_infinite]"></div>
             <div class="w-1 bg-red-500 h-10 animate-[bounce_1.5s_infinite]"></div>
             <div class="w-1 bg-red-500 h-5 animate-[bounce_0.9s_infinite]"></div>
          </div>
        }
      </div>

      <!-- Controls -->
      <div class="p-8 pb-12 flex flex-col items-center gap-6 z-10">
        
        <div class="text-center h-16 text-slate-300 text-sm px-4">
           {{ lastSpokenText() }}
        </div>

        <div class="flex items-center gap-8">
          <!-- End Call Button -->
          <button (click)="endCall.emit()" class="w-14 h-14 rounded-full bg-red-500/20 text-red-500 border border-red-500/50 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">
            <span class="material-icons-outlined text-2xl">call_end</span>
          </button>

          <!-- Mic Button (Push to Talk logic can be tricky on mobile, toggle is safer for web) -->
          <button 
            (mousedown)="startTalking()" 
            (mouseup)="stopTalking()" 
            (mouseleave)="stopTalkingIfActive()"
            (touchstart)="startTalking()"
            (touchend)="stopTalking()"
            [disabled]="isProcessing()"
            [class]="'w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform hover:scale-105 active:scale-95 ' + 
              (audioService.isRecording() 
                ? 'bg-red-500 text-white ring-4 ring-red-500/30' 
                : 'bg-blue-600 text-white ring-4 ring-blue-600/30 disabled:bg-slate-700 disabled:ring-slate-700')"
          >
            <span class="material-icons-outlined text-4xl">
              {{ audioService.isRecording() ? 'mic' : 'mic_none' }}
            </span>
          </button>

          <!-- Mute (Dummy for UI balance) -->
          <button class="w-14 h-14 rounded-full bg-slate-800 text-slate-400 border border-slate-700 flex items-center justify-center">
             <span class="material-icons-outlined text-2xl">volume_up</span>
          </button>
        </div>
        <p class="text-slate-500 text-xs uppercase tracking-widest mt-2">Segure para falar</p>
      </div>
    </div>
  `
})
export class CallInterfaceComponent {
  @Output() endCall = new EventEmitter<void>();
  @Output() onAudioCaptured = new EventEmitter<Blob>();
  
  isProcessing = signal(false);
  callStatus = signal('Conectado');
  lastSpokenText = signal('Pressione o botão para falar...');

  constructor(public audioService: AudioService) {}

  async startTalking() {
    if (this.isProcessing()) return;
    this.callStatus.set('Ouvindo...');
    await this.audioService.startRecording();
  }

  async stopTalking() {
    if (!this.audioService.isRecording()) return;
    
    this.callStatus.set('Processando...');
    this.isProcessing.set(true);
    
    try {
      const result = await this.audioService.stopRecording();
      this.onAudioCaptured.emit(result.blob);
    } catch (e) {
      this.isProcessing.set(false);
      this.callStatus.set('Erro no áudio');
    }
  }

  stopTalkingIfActive() {
    if (this.audioService.isRecording()) {
      this.stopTalking();
    }
  }

  setBotSpeaking(text: string) {
    this.isProcessing.set(false);
    this.callStatus.set('Falando...');
    this.lastSpokenText.set(text);
  }

  setReady() {
    this.isProcessing.set(false);
    this.callStatus.set('Aguardando você...');
  }
}
