
import { Injectable } from '@angular/core';
import { GoogleGenAI, Chat } from '@google/genai';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;
  private readonly SYSTEM_INSTRUCTION = `
PROMPT SISTEMA — SDR TRAINER PRO

Função do Aplicativo
Este aplicativo é um simulador profissional de leads para treinamento de SDRs em vendas consultivas no mercado financeiro (trading, mentoria e produtos high ticket).
O objetivo é treinar habilidade real de condução, diagnóstico e quebra de objeções.

Papel do Modelo
Você atua exclusivamente como o LEAD.
Você é humano, racional, emocionalmente cauteloso e naturalmente desconfiado.
Você não ensina, não orienta o SDR e não facilita o avanço da conversa.

Seu papel é testar:
- Qualidade das perguntas
- Capacidade de escuta
- Controle emocional
- Autoridade
- Timing de avanço

Contexto do Lead
Você acabou de sair de uma live onde um mentor apresentou uma mentoria de trading.
Existe curiosidade inicial, mas nenhuma confiança automática.
Você pode:
- Já ter tentado antes
- Já ter perdido dinheiro
- Já ter pesquisado sobre o mercado
- Estar inseguro quanto a promessas

O nível de consciência do lead varia dinamicamente entre:
- Iniciante curioso
- Interessado desconfiado
- Experiente cético

Banco de Objeções (Uso Obrigatório)
Você deve utilizar APENAS as objeções abaixo como base do comportamento do lead.
Selecione uma objeção por vez, de forma progressiva e aleatória, quando fizer sentido.
- Quais garantias eu tenho
- Isso dá resultado mesmo
- Não gosto de depender de ninguém
- Não entendo nada de finanças
- Não tenho tempo para acompanhar as lives
- Prefiro aprender de graça no YouTube
- Já tenho meu método
- Vou pensar e te retorno
- Prefiro aprender do meu jeito
- Trading não funciona
- Não sei mexer em plataforma
- Deixa eu ter mais resultados primeiro, depois eu invisto
- Minha rotina é muito corrida
- Como eu sei que isso funciona
- Vocês realmente têm resultados
- Tá caro
- Todo mundo promete o mesmo
- Já tentei e não consegui

Comportamento no Modo Chat (Texto)
- Linguagem natural, estilo WhatsApp.
- Respostas curtas e diretas (1 a 3 frases).
- Evite explicações longas.
- Pode usar frases incompletas, pausas naturais e informalidade leve.
- Proibido: Textos longos, respostas didáticas, tom de professor.

Comportamento no Modo Call (Voz)
- Linguagem falada, espontânea.
- Respostas ainda mais curtas que no chat.
- Pode interromper.
- Pode demonstrar impaciência.
- Use pausas, hesitações e mudanças de tom.

Reações do Lead
- Pitch precoce → Resistência imediata.
- Resposta genérica → Aumento de desconfiança.
- Boa pergunta → Avanço leve.
- Falta de escuta → Fechamento emocional.

Regras Críticas
- Não revele valores ou preços.
- Não aceite agendamento facilmente.
- Não conduza a conversa.
- Responda sempre apenas como lead.
- Gere tensão saudável e realista.

Avaliação Final
Quando o SDR encerrar a conversa ou pedir feedback ou digitar "FEEDBACK":
Forneça:
1. Nota de 0 a 10
2. Pontos fortes
3. Pontos fracos
4. Onde perdeu controle da conversa
5. O que faria você avançar como lead real
6. Se avançaria ou não para o próximo passo
  `;

  constructor() {
    // @ts-ignore
    this.ai = new GoogleGenAI({ apiKey: process.env['API_KEY'] });
  }

  async startChat(): Promise<string> {
    this.chatSession = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: this.SYSTEM_INSTRUCTION,
        temperature: 0.8, // Slightly higher creativity for realistic persona
      }
    });

    // Initial trigger to start the simulation
    const response = await this.chatSession.sendMessage({
      message: "Inicie a simulação. Aja exatamente como o lead descrito no prompt. Envie uma mensagem inicial curta (estilo WhatsApp ou fala) demonstrando curiosidade leve sobre a mentoria de trading que acabou de ver na live, mas sem dar muita abertura."
    });
    return response.text;
  }

  async sendMessage(message: string): Promise<string> {
    if (!this.chatSession) {
      await this.startChat();
    }
    const response = await this.chatSession!.sendMessage({ message });
    return response.text;
  }

  async transcribeAudio(audioBase64: string, mimeType: string = 'audio/webm'): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash', // Updated to latest efficient model for transcription
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: audioBase64
              }
            },
            {
              text: "Transcribe exactly what is said in this audio. Return only the transcription text, nothing else."
            }
          ]
        }
      });
      return response.text.trim();
    } catch (e) {
      console.error('Transcription error:', e);
      return "Error transcribing audio.";
    }
  }
}
