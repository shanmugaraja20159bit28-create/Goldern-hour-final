import React, { useState } from 'react';

interface ContactUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  responderName?: string;
  unitNumber?: string;
}

export const ContactUnitModal: React.FC<ContactUnitModalProps> = ({
  isOpen,
  onClose,
  responderName = 'Rajesh Kumar',
  unitNumber = '284',
}) => {
  const [messages, setMessages] = useState([
    {
      sender: 'responder',
      text: 'Hello, this is Safe Responder #284. I am 800m away approaching via Main St.',
      time: '10:43 AM',
    },
    {
      sender: 'responder',
      text: 'Please keep the victim still and apply continuous pressure if bleeding.',
      time: '10:44 AM',
    },
  ]);
  const [inputText, setInputText] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = {
      sender: 'citizen',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Auto responder acknowledgement
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'responder',
          text: 'Understood. ETA is under 2 minutes now. I have medical kit & AED ready.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#c5c6cf] flex flex-col h-[520px] overflow-hidden">
        {/* Header */}
        <div className="bg-[#031636] text-white p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-xl">support_agent</span>
            </div>
            <div>
              <h2 className="text-base font-bold">Safe Responder #{unitNumber}</h2>
              <p className="text-xs text-[#b6c6f0]">{responderName} • Active En Route</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="tel:+919876543210"
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
              title="Call Unit Direct"
            >
              <span className="material-symbols-outlined text-lg">call</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 p-4 overflow-y-auto bg-[#fbf8fc] space-y-3 flex flex-col">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col max-w-[80%] ${
                m.sender === 'citizen' ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div
                className={`p-3 rounded-2xl text-xs md:text-sm font-medium ${
                  m.sender === 'citizen'
                    ? 'bg-[#031636] text-white rounded-br-none'
                    : 'bg-[#efedf0] text-[#1b1b1e] rounded-bl-none border border-[#c5c6cf]'
                }`}
              >
                {m.text}
              </div>
              <span className="text-[10px] text-[#75777f] mt-1 px-1">{m.time}</span>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#c5c6cf] flex gap-2">
          <input
            type="text"
            placeholder="Type scene update or question..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-[#efedf0] border border-[#c5c6cf] rounded-xl px-4 py-2.5 text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-[#031636]"
          />
          <button
            type="submit"
            className="bg-[#031636] text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-[#1a2b4c] transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};
