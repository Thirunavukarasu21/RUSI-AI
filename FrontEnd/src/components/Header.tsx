import { Menu, X, LogOut, User, Video, Mic, Square } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

interface HeaderProps {
  isNavOpen: boolean;
  onToggleNav: () => void;
  onNavigate: (page: string) => void;
  onLogout?: () => void;
}

const FPS = 5;

export default function Header({ isNavOpen, onToggleNav, onNavigate, onLogout }: HeaderProps) {
  const [fullName, setFullName] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [videoUnderstanding, setVideoUnderstanding] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [userQuery, setUserQuery] = useState('');
  const [modelResponse, setModelResponse] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
    } else {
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
            const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/ai/ttls`, formData, {
              headers: {
                'Content-Type': 'multipart/form-data',
              },
            });
            setUserQuery(response.data.text);
          } catch (error) {
            console.error('Error converting speech to text:', error);
            alert('Failed to convert speech to text. Please check if the backend endpoint is available.');
          } finally {
            setIsRecording(false);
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

  const sendVideoQuery = async () => {
    if (!userQuery) return;

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/video-query`, {
        userQuery,
        videoUnderstanding,
      });
      setModelResponse(response.data.response);
    } catch (error) {
      console.error('Error sending video query:', error);
      alert('Failed to get response from the server.');
    }
  };

  useEffect(() => {
    if (userQuery) {
      sendVideoQuery();
    }
  }, [userQuery]);

  const playModelResponseAudio = async () => {
    if (!modelResponse) return;

    try {
      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/ai/text-to-speech`, 
        { text: modelResponse },
        { responseType: 'blob' }
      );
      const audio = new Audio(URL.createObjectURL(response.data));
      audio.play();
    } catch (error) {
      console.error('Error playing model response audio:', error);
      alert('Failed to play audio response.');
    }
  };

  useEffect(() => {
    if (modelResponse) {
      playModelResponseAudio();
    }
  }, [modelResponse]);

  useEffect(() => {
    const fetchFullName = async () => {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setFullName(response.data.fullName);
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
      }
    };

    fetchFullName();
  }, []);

  useEffect(() => {
    if (isCameraOpen) {
      const ws = new WebSocket('ws://localhost:5001/video');
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connection established.');
        navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          const interval = setInterval(() => {
            if (videoRef.current && canvasRef.current) {
              const video = videoRef.current;
              const canvas = canvasRef.current;
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              const context = canvas.getContext('2d');
              context?.drawImage(video, 0, 0, canvas.width, canvas.height);
              canvas.toBlob(blob => {
                if (blob) {
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (reader.result instanceof ArrayBuffer) {
                      ws.send(reader.result);
                    }
                  };
                  reader.readAsArrayBuffer(blob);
                }
              }, 'image/jpeg');
            }
          }, 1000 / FPS); // FPS is 5

          ws.onclose = () => {
            clearInterval(interval);
            stream.getTracks().forEach(track => track.stop());
          };
        });
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setVideoUnderstanding(data.description);
      };

    } else {
      if (wsRef.current) {
        wsRef.current.close();
      }
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [isCameraOpen]);

  return (
    <>
      {/* UPDATED: Header background color */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#FF5200] shadow-lg">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4">
          <button
            onClick={onToggleNav}
            className="p-2 rounded-lg hover:bg-white/20 active:bg-white/30 transition-all hover:scale-110 touch-manipulation"
            aria-label="Toggle navigation"
          >
            {isNavOpen ? (
              <X className="w-6 h-6 text-white" />
            ) : (
              <Menu className="w-6 h-6 text-white" />
            )}
          </button>
          <div className="flex items-center gap-2">
            <img 
              src="/logo.png" 
              alt="Rusi AI Logo" 
              className="w-8 h-8 rounded-lg object-cover"
            />
            {/* UPDATED: Header title text color for contrast */}
            <h1 className="text-lg sm:text-xl font-bold text-white drop-shadow-lg tracking-wide">Rusi AI</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCameraOpen(true)}
              className="p-2 rounded-lg hover:bg-white/20 active:bg-white/30 transition-all hover:scale-110 touch-manipulation"
              aria-label="Open camera"
              title="Open camera"
            >
              <Video className="w-6 h-6 text-white" />
            </button>
            <button
              onClick={onLogout}
              className="p-2 rounded-lg hover:bg-white/20 active:bg-white/30 transition-all hover:scale-110 touch-manipulation"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${
          isNavOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onToggleNav}
      />

      <nav
        className={`fixed top-0 left-0 bottom-0 w-64 sm:w-72 bg-cream z-50 shadow-2xl transform transition-transform duration-300 ease-out ${
          isNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div className="flex items-center gap-2">
              <img 
                src="/logo.png" 
                alt="Rusi AI Logo" 
                className="w-6 h-6 rounded object-cover"
              />
              {/* UPDATED: Menu title text color */}
              <h2 className="text-lg sm:text-xl font-bold text-[#FF5200]">Menu</h2>
            </div>
            <button
              onClick={onToggleNav}
              // UPDATED: Hover and icon color
              className="p-2 rounded-lg hover:bg-[#FF5200]/10 transition-all hover:rotate-90"
            >
              <X className="w-5 h-5 text-[#FF5200]" />
            </button>
          </div>

          {/* User Profile Section */}
          {/* UPDATED: Border and icon gradient colors */}
          <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl border border-[#FF5200]/40">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#FF5200] to-orange-500 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-sm">
                  {fullName || localStorage.getItem('fullName')}
                </p>
                <p className="text-xs text-gray-600">
                  {localStorage.getItem('userPhone') === 'demo' ? 'Demo Account' : localStorage.getItem('userPhone')}
                </p>
              </div>
            </div>
          </div>
          <ul className="space-y-2 sm:space-y-3">
            <li>
              <button
                onClick={() => {
                  onNavigate('home');
                  onToggleNav();
                }}
                // UPDATED: Hover background color
                className="w-full text-left block px-4 py-3 rounded-xl text-charcoal hover:bg-[#FF5200] hover:text-white transition-all font-semibold hover:scale-105 hover:shadow-lg transform touch-manipulation text-sm sm:text-base"
              >
                Home
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  onNavigate('inventory');
                  onToggleNav();
                }}
                // UPDATED: Hover background color
                className="w-full text-left block px-4 py-3 rounded-xl text-charcoal hover:bg-[#FF5200] hover:text-white transition-all font-semibold hover:scale-105 hover:shadow-lg transform"
              >
                My Pantry
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  onNavigate('shopping-list');
                  onToggleNav();
                }}
                // UPDATED: Hover background color
                className="w-full text-left block px-4 py-3 rounded-xl text-charcoal hover:bg-[#FF5200] hover:text-white transition-all font-semibold hover:scale-105 hover:shadow-lg transform"
              >
                Shopping List
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  onNavigate('recipes');
                  onToggleNav();
                }}
                // UPDATED: Hover background color
                className="w-full text-left block px-4 py-3 rounded-xl text-charcoal hover:bg-[#FF5200] hover:text-white transition-all font-semibold hover:scale-105 hover:shadow-lg transform"
              >
                My Recipes
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  onNavigate('favorites');
                  onToggleNav();
                }}
                // UPDATED: Hover background and text color for consistency
                className="w-full text-left block px-4 py-3 rounded-xl text-charcoal hover:bg-[#FF5200] hover:text-white transition-all font-semibold hover:scale-105 hover:shadow-lg transform"
              >
                Favorites
              </button>
            </li>
          </ul>

          {/* Logout Section */}
          <div className="mt-8 pt-4 border-t border-gray-200">
            <button
              onClick={() => {
                onLogout?.();
                onToggleNav();
              }}
              className="w-full text-left block px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 transition-all font-semibold hover:scale-105 hover:shadow-lg transform flex items-center gap-3"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {isCameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-5 sm:p-6 md:p-8">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-4">
                Camera Feed
              </h2>
              <div className="aspect-video bg-gray-200 rounded-lg mb-4">
                <video ref={videoRef} autoPlay className="w-full h-full rounded-lg" />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              {videoUnderstanding && (
                <div className="p-4 bg-gray-100 rounded-lg mb-4 max-h-32 overflow-y-auto scrollbar-hide prose">
                  <p className="text-gray-800 font-semibold">Model's understanding:</p>
                  <ReactMarkdown>{videoUnderstanding}</ReactMarkdown>
                </div>
              )}
              <div className="flex items-center gap-4 mb-4">
                <button
                  onClick={toggleRecording}
                  className={`p-2 rounded-full transition-all ${
                    isRecording 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-terracotta/10 text-terracotta hover:bg-terracotta/20'
                  }`}
                  aria-label={isRecording ? "Stop recording" : "Start voice recording"}
                >
                  {isRecording ? (
                    <Square className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </button>
                <div className="flex-1">
                  {userQuery && (
                    <div className="p-4 bg-gray-100 rounded-lg max-h-32 overflow-y-auto scrollbar-hide prose">
                      <p className="text-gray-800 font-semibold">Your query:</p>
                      <ReactMarkdown>{userQuery}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
              {modelResponse && (
                <div className="p-4 bg-gray-100 rounded-lg mb-4 max-h-32 overflow-y-auto scrollbar-hide prose">
                  <p className="text-gray-800 font-semibold">Model's response:</p>
                  <ReactMarkdown>{modelResponse}</ReactMarkdown>
                </div>
              )}
              <button
                onClick={() => setIsCameraOpen(false)}
                className="w-full py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
              >
                I am done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}