import React, { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';
import EmojiPicker from 'emoji-picker-react';
import './Chat.css';

const socket = io('http://localhost:3001');

function Chat() {
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [joined, setJoined] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTypingMsg, setIsTypingMsg] = useState('');
  const chatBoxRef = useRef(null);

  const handleJoin = () => {
    if (name.trim() && room.trim()) {
      socket.emit('join_room', room);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message.trim()) {
      const msgData = {
        name,
        message,
        room,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      socket.emit('send_message', msgData);
      setChatHistory((prev) => [...prev, { ...msgData, self: true }]);
      setMessage('');
      setShowEmojiPicker(false);
    }
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    socket.emit('typing', { name, room });
  };

  // ✅ Correct format for emoji-picker-react v3.5.1
  const handleEmojiClick = (event, emojiObject) => {
    setMessage((prev) => prev + emojiObject.emoji);
  };

  useEffect(() => {
    socket.on('receive_message', (data) => {
      setChatHistory((prev) => [...prev, {
        ...data,
        self: data.name === name
      }]);
    });

    socket.on('user_typing', (typingName) => {
      if (typingName !== name) {
        setIsTypingMsg(`${typingName} is typing...`);
        setTimeout(() => setIsTypingMsg(''), 1500);
      }
    });

    return () => {
      socket.off('receive_message');
      socket.off('user_typing');
    };
  }, [name]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [chatHistory]);

  if (!joined) {
    return (
      <div className="join-container">
        <h2>👤 Enter Name & Room</h2>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Room name"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
        />
        <button onClick={handleJoin}>Join Room</button>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        💬 Chat Room: <strong>{room}</strong>
      </div>

      <div className="chat-box" ref={chatBoxRef}>
        {chatHistory.map((msg, index) => (
          <div key={index} className={`chat-message ${msg.self ? 'self' : 'other'}`}>
            <div className="chat-bubble">
              <strong>{msg.name}</strong>
              <div>{msg.message}</div>
              <span className="timestamp">{msg.time}</span>
            </div>
          </div>
        ))}
        {isTypingMsg && <div className="typing-msg">{isTypingMsg}</div>}
      </div>

      {showEmojiPicker && (
        <div className="emoji-picker">
          <EmojiPicker onEmojiClick={handleEmojiClick} />
        </div>
      )}

      <div className="chat-input">
        <button onClick={() => setShowEmojiPicker(!showEmojiPicker)}>😊</button>
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={handleTyping}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default Chat;
