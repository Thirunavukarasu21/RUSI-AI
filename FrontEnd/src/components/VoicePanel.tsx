import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, MessageCircle, Subtitles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface VoicePanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToChat: () => void;
  initialPrompt?: string;
}

export const VoicePanel = ({ isOpen, onClose, onSwitchToChat, initialPrompt }: VoicePanelProps) => {
  const [isListening, setIsListening] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [bars, setBars] = useState(Array(50).fill(0));
  const [currentCaption, setCurrentCaption] = useState('');
  const [conversationHistory, setConversationHistory] = useState<string[]>([]);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const [prompt, setPrompt] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setPrompt(initialPrompt);
    }
  }, [isOpen, initialPrompt]);

  useEffect(() => {
    if (isListening) {
      const interval = setInterval(() => {
        const level = Math.random();
        setVolumeLevel(level);
        setBars(bars.map(() => Math.random() * level * 50));
      }, 100);

      return () => clearInterval(interval);
    } else {
      setVolumeLevel(0);
      setBars(Array(50).fill(0));
    }
  }, [isListening]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      mediaRecorder.current.ondataavailable = (event) => {
        audioChunks.current.push(event.data);
      };
      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' });
        audioChunks.current = [];
        await sendAudioToBackend(audioBlob);
      };
      mediaRecorder.current.start();
      setIsListening(true);
      setCurrentCaption("I'm listening...");
    } catch (error) {
      console.error("Error accessing microphone:", error);
      setCurrentCaption("Error accessing microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state === "recording") {
      mediaRecorder.current.stop();
    }
    setIsListening(false);
  };

  const sendAudioToBackend = async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.wav");

    try {
      // Speech to Text
      const sttResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/speech-to-text`, {
        method: "POST",
        body: formData,
      });

      if (!sttResponse.ok) {
        const errorData = await sttResponse.json().catch(() => ({ detail: "Failed to parse error from speech-to-text" }));
        throw new Error(errorData.detail || "Speech-to-text request failed");
      }

      const sttData = await sttResponse.json();
      const userText = sttData.text;

      if (!userText || userText.trim() === "") {
        setCurrentCaption("I didn't catch that. Please try again.");
        return; 
      }

      setConversationHistory(prev => [...prev, `You: ${userText}`]);
      setCurrentCaption(userText);

      // Get Model Response
      const textToSend = prompt ? `${prompt}\n\n${userText}` : userText;
      setPrompt(undefined);
      const modelResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/get-response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToSend }),
      });

      if (!modelResponse.ok) {
        const errorData = await modelResponse.json().catch(() => ({ detail: "Failed to parse error from model response" }));
        throw new Error(errorData.detail || "Model response request failed");
      }

      const modelData = await modelResponse.json();

      if (!modelData || !modelData.choices || !modelData.choices[0] || !modelData.choices[0].message || !modelData.choices[0].message.content) {
        console.error("Invalid model response structure:", modelData);
        throw new Error("Received an invalid response structure from the model.");
      }

      const modelText = modelData.choices[0].message.content;
      setConversationHistory(prev => [...prev, `Rusi: ${modelText}`]);
      setCurrentCaption(modelText);

      // Text to Speech
      const ttsResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL}/text-to-speech`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: modelText }),
      });

      if (!ttsResponse.ok) {
        throw new Error("Text-to-speech request failed");
      }

      const ttsBlob = await ttsResponse.blob();
      
      if (ttsBlob.size === 0) {
        console.error("TTS response is empty.");
        setCurrentCaption("Sorry, the audio response was empty.");
        return;
      }

      if (audioContextRef.current && ttsBlob.size > 0) {
        const arrayBuffer = await ttsBlob.arrayBuffer();
        audioContextRef.current.decodeAudioData(arrayBuffer, (buffer) => {
            const source = audioContextRef.current!.createBufferSource();
            source.buffer = buffer;
            source.connect(audioContextRef.current!.destination);
            source.start(0);
        }, (error) => {
            console.error("Error decoding audio data:", error);
            setCurrentCaption("Sorry, the audio response was corrupted.");
        });
    } else {
        console.error("AudioContext not initialized or blob is empty.");
    }

    } catch (error) {
      console.error("Error processing audio:", error);
      setCurrentCaption("Sorry, I had trouble understanding. Please try again.");
    }
  };

  const toggleListening = () => {
    if (!isListening) {
      // Initialize and resume AudioContext on user gesture
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      startRecording();
    } else {
      stopRecording();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl md:h-[90vh] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 bg-green-400 rounded-full animate-ping"></div>
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg flex items-center gap-2">
                    <span className="text-2xl">🎙️</span> Live
                  </h2>
                  <p className="text-white/60 text-sm">Voice Assistant</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowCaptions(!showCaptions)}
                  className={`p-2.5 rounded-full transition-all ${
                    showCaptions
                      ? 'bg-orange-500 text-white shadow-lg'
                      : 'bg-white/10 text-white/50 hover:bg-white/20'
                  }`}
                  title={showCaptions ? 'Hide captions' : 'Show captions'}
                >
                  <Subtitles className="w-5 h-5" />
                </button>

                <button
                  onClick={onClose}
                  className="p-2.5 rounded-full bg-white/10 text-white/70 hover:bg-white/20 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-orange-500/5 via-transparent to-transparent"></div>

              <motion.div
                animate={{ scale: isListening ? [1, 1.05, 1] : 1 }}
                transition={{ repeat: isListening ? Infinity : 0, duration: 2 }}
                className="relative mb-8"
              >
                <div className="flex items-center justify-center relative" style={{ width: '300px', height: '300px' }}>
                  <div className={`absolute inset-0 rounded-full ${isListening ? 'bg-orange-500/20' : 'bg-white/5'} blur-3xl transition-all duration-500`}></div>

                  <svg width="100%" height="100%" viewBox="0 0 300 300" style={{ position: 'absolute', top: 0, left: 0 }}>
                    {bars.map((height, index) => {
                      const angle = (index / bars.length) * 360;
                      const radians = (angle * Math.PI) / 180;
                      const x1 = 150 + Math.cos(radians) * 60;
                      const y1 = 150 + Math.sin(radians) * 60;
                      const x2 = 150 + Math.cos(radians) * (100 + height);
                      const y2 =
                        150 + Math.sin(radians) * (100 + height);

                      return (
                        <motion.line
                          key={index}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          className="stroke-current text-orange-500 opacity-60"
                          strokeWidth="3"
                          initial={{ x2: x1, y2: y1 }}
                          animate={{ x2, y2 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        />
                      );
                    })}
                  </svg>

                  <motion.button
                    onClick={toggleListening}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative z-10 w-24 h-24 rounded-full shadow-2xl flex items-center justify-center transition-all ${
                      isListening
                        ? 'bg-red-500 hover:bg-red-600'
                        : 'bg-gradient-to-br from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="w-10 h-10 text-white" />
                    ) : (
                      <Mic className="w-10 h-10 text-white" />
                    )}
                  </motion.button>
                </div>
              </motion.div>

              <div className="text-center mb-6 relative z-10">
                <motion.p
                  animate={{ opacity: isListening ? [0.5, 1, 0.5] : 1 }}
                  transition={{ repeat: isListening ? Infinity : 0, duration: 2 }}
                  className="text-white text-lg font-semibold mb-2"
                >
                  {isListening ? "I'm listening..." : 'Tap the mic to start talking'}
                </motion.p>
                <p className="text-white/50 text-sm">
                  Tell me what ingredients you have or what you'd like to cook
                </p>
              </div>

              {showCaptions && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-lg bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/10 relative z-10"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <Subtitles className="w-5 h-5 text-orange-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-h-[100px] max-h-60 overflow-y-auto scrollbar-hide prose prose-invert text-white text-sm leading-relaxed">
                      {currentCaption ? (
                        <ReactMarkdown>{currentCaption}</ReactMarkdown>
                      ) : (
                        <p className="text-white/40 italic">
                          Live captions will appear here...
                        </p>
                      )}
                    </div>
                  </div>

                  {conversationHistory.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-2 max-h-60 overflow-y-auto scrollbar-hide prose prose-invert text-white text-xs">
                      {conversationHistory.slice(-3).map((msg, idx) => (
                        <ReactMarkdown key={idx}>
                          {msg}
                        </ReactMarkdown>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <div className="p-6 border-t border-white/10 bg-black/20">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onSwitchToChat}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-3"
              >
                <MessageCircle className="w-6 h-6" />
                Continue in Chat
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}