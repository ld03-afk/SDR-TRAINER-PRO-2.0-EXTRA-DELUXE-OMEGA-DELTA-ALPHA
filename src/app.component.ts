
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from './services/gemini.service';
import { ChatInterfaceComponent, ChatMessage } from './components/chat-interface.component';
import { CallInterfaceComponent } from './components/call-interface.component';
import { AudioService } from './services/audio.service';

type AppMode = 'home' | 'chat' | 'call';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ChatInterfaceComponent, CallInterfaceComponent],
  templateUrl: './app.component.html',
  styleUrls: []
})
export class AppComponent {
  gemini = inject(GeminiService);
  audioService = inject(AudioService);

  mode = signal<AppMode>('home');
  messages = signal<ChatMessage[]>([]);
  isLoading = signal(false);

  // Call specific state
  callComponentRef: CallInterfaceComponent | null = null;

  async startSession(mode: AppMode) {
    this.mode.set(mode);
    this.isLoading.set(true);
    
    try {
      // Start the Gemini session with the instruction
      const initialResponse = await this.gemini.startChat();
      
      this.messages.update(msgs => [
        ...msgs,
        { role: 'model', text: initialResponse }
      ]);

      if (mode === 'call') {
         // If starting call, speak the initial message
         this.audioService.speak(initialResponse);
      }

    } catch (error) {
      console.error("Failed to start session:", error);
      alert("Erro ao iniciar sessão com Gemini. Verifique a API Key.");
      this.mode.set('home');
    } finally {
      this.isLoading.set(false);
    }
  }

  async handleUserTextMessage(text: string) {
    this.messages.update(msgs => [...msgs, { role: 'user', text }]);
    this.isLoading.set(true);

    try {
      const response = await this.gemini.sendMessage(text);
      this.messages.update(msgs => [...msgs, { role: 'model', text: response }]);
    } catch (error) {
      console.error(error);
      this.messages.update(msgs => [...msgs, { role: 'model', text: "Erro de conexão. Tente novamente." }]);
    } finally {
      this.isLoading.set(false);
    }
  }

  async handleUserAudio(audioBlob: Blob, callComponent: CallInterfaceComponent) {
    this.callComponentRef = callComponent;
    
    // 1. Convert Blob to Base64 for Gemini Transcription
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64data = (reader.result as string).split(',')[1];
      
      try {
        // 2. Transcribe using Gemini 3 Flash Preview (STT)
        const transcription = await this.gemini.transcribeAudio(base64data);
        
        // Update UI logic (optional: show what user said in call UI)
        // For now, we process it as a message
        console.log("Transcribed:", transcription);

        if (!transcription || transcription.trim().length === 0) {
           callComponent.setReady();
           return;
        }

        // 3. Send to Chat (Gemini 2.5 Flash)
        const responseText = await this.gemini.sendMessage(transcription);

        // 4. Update Call UI and Speak (TTS)
        callComponent.setBotSpeaking(responseText);
        this.audioService.speak(responseText);

        // Reset UI after speaking starts (approximate, or wait for event)
        // Since we use browser TTS, we don't strictly know when it ends easily without complex handling
        // We'll set it to ready after a short delay or assume user can interrupt
        setTimeout(() => {
             callComponent.setReady();
        }, 1000 + (responseText.length * 50)); // Crude estimation for UI feedback reset

      } catch (error) {
        console.error("Audio processing failed", error);
        callComponent.setReady();
      }
    };
  }

  reset() {
    this.messages.set([]);
    this.mode.set('home');
    window.speechSynthesis.cancel();
  }
}
