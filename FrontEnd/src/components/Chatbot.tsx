import { MessageCircle, X, Send, Mic, Square } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface ChatbotProps {
  isOpen: boolean;
  onToggle: () => void;
  initialMessage?: string;
}

interface Message {
  id: number;
  text: string;
  sender: 'bot' | 'user';
  timestamp: Date;
}

export default function Chatbot({ isOpen, onToggle, initialMessage }: ChatbotProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hi! I'm your cooking assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [messageIdCounter, setMessageIdCounter] = useState(2);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: messageIdCounter,
      text: text,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessageIdCounter(prev => prev + 1);

    setMessages((prev) => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/get-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: text }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from the server.');
      }

      const data = await response.json();
      const botText = data.choices[0]?.message?.content || "Sorry, I couldn't process that.";

      const botMessage: Message = {
        id: messageIdCounter + 1,
        text: botText,
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessageIdCounter(prev => prev + 1);

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: messageIdCounter + 1,
        text: "Sorry, something went wrong. Please try again.",
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessageIdCounter(prev => prev + 1);
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialMessage && isOpen) {
      handleSendMessage(initialMessage);
    }
  }, [initialMessage, isOpen]);

  const toggleRecording = async () => {
    if (isRecording) {
      // Stop recording
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioChunksRef.current = [];
        
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          
          const formData = new FormData();
          formData.append('file', audioBlob, 'recording.webm');

          try {
            setIsLoading(true);
            // Try different possible endpoints
            const endpoints = [
              '/ai/ttls',
              '/speech-to-text',
              '/ttls',
              '/stt'
            ];

            let response = null;
            let lastError = null;

            for (const endpoint of endpoints) {
              try {
                response = await fetch(`${import.meta.env.VITE_BACKEND_URL}${endpoint}`, {
                  method: 'POST',
                  body: formData,
                });

                if (response.ok) {
                  break;
                }
              } catch (error) {
                lastError = error;
                console.log(`Endpoint ${endpoint} failed, trying next...`);
              }
            }

            if (!response || !response.ok) {
              throw new Error(lastError || 'Failed to convert speech to text.');
            }

            const data = await response.json();
            setMessage(prev => prev + (prev ? ' ' : '') + data.text);
          } catch (error) {
            console.error('Error converting speech to text:', error);
            alert('Failed to convert speech to text. Please check if the backend endpoint is available.');
          } finally {
            setIsRecording(false);
            setIsLoading(false);
            
            // Stop all tracks
            stream.getTracks().forEach(track => track.stop());
          }
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (error) {
        console.error('Error accessing microphone:', error);
        alert('We could not access your microphone. Please grant microphone permission.');
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(message);
    }
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed bottom-6 right-6 z-50 p-5 rounded-full bg-terracotta text-white shadow-2xl hover:shadow-terracotta/50 hover:scale-125 active:scale-95 transition-all duration-300 animate-float"
          aria-label="Open chat"
        >
          <MessageCircle className="w-7 h-7" />
        </button>
      )}

      <div
        className={`fixed inset-0 z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex flex-col h-full bg-cream">
          <div className="flex items-center justify-between px-6 py-5 bg-terracotta text-white shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-full">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-xl">Cooking Assistant</h3>
                <p className="text-sm text-white/90">Always here to help ✨</p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-2 rounded-full hover:bg-white/20 transition-all hover:rotate-90"
              aria-label="Close chat"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div ref={chatContainerRef} className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-4 max-w-2xl mx-auto">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-5 py-3 rounded-2xl shadow-lg prose ${
                      msg.sender === 'user'
                        ? 'bg-terracotta text-white rounded-br-sm'
                        : 'bg-white text-charcoal border-2 border-terracotta/20 rounded-bl-sm'
                    }`}
                  >
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                    <p
                      className={`text-xs mt-1 font-semibold ${
                        msg.sender === 'user' ? 'text-white/80' : 'text-charcoal/60'
                      }`}
                    >
                      {msg.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="max-w-[80%] px-5 py-3 rounded-2xl shadow-lg bg-white text-charcoal border-2 border-terracotta/20 rounded-bl-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-terracotta rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-terracotta rounded-full animate-bounce [animation-delay:-.3s]"></div>
                      <div className="w-2 h-2 bg-terracotta rounded-full animate-bounce [animation-delay:-.5s]"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="px-6 py-5 bg-white/80 backdrop-blur-lg border-t-2 border-terracotta/20 shadow-2xl">
            <div className="flex gap-3 max-w-2xl mx-auto">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message or use voice..."
                  className="w-full px-5 py-4 border-2 border-terracotta/30 rounded-full focus:ring-4 focus:ring-terracotta/40 focus:border-terracotta transition-all font-medium shadow-md pr-12"
                  disabled={isLoading}
                />
                <button
                  onClick={toggleRecording}
                  disabled={isLoading}
                  className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all ${
                    isRecording 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-terracotta/10 text-terracotta hover:bg-terracotta/20'
                  } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  aria-label={isRecording ? "Stop recording" : "Start voice recording"}
                >
                  {isRecording ? (
                    <Square className="w-4 h-4" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </button>
              </div>
              <button
                onClick={() => handleSendMessage(message)}
                disabled={!message.trim() || isLoading}
                className="p-4 rounded-full bg-terracotta text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 active:scale-95 transition-all shadow-lg hover:shadow-terracotta/50"
                aria-label="Send message"
              >
                <Send className="w-6 h-6" />
              </button>
            </div>
            {isRecording && (
              <div className="max-w-2xl mx-auto mt-3">
                <div className="flex items-center justify-center gap-2 text-red-500 text-sm font-medium">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  Listening... Speak now
                </div>
              </div>
            )}
            {isLoading && !isRecording && (
              <div className="max-w-2xl mx-auto mt-3">
                <div className="flex items-center justify-center gap-2 text-terracotta text-sm font-medium">
                  <div className="w-2 h-2 bg-terracotta rounded-full animate-bounce"></div>
                  Converting speech to text...
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
