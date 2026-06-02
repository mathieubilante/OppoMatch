// Composant pour les messages de chat en temps réel avec WebSocket
import { useState, useRef, useEffect } from 'react';
import { THEME } from '../../config/styles';

export const RecruitersMessenger = ({ userToken }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  // Initialiser la connexion WebSocket
  useEffect(() => {
    const initSocket = async () => {
      try {
        // Charger socket.io dynamiquement
        const script = document.createElement('script');
        script.src = 'https://cdn.socket.io/4.5.4/socket.io.min.js';
        script.onload = () => {
          if (window.io) {
            socketRef.current = window.io('http://localhost:5000', {
              auth: { token: userToken },
              reconnection: true,
              reconnectionDelay: 1000,
              reconnectionDelayMax: 5000,
              reconnectionAttempts: 5
            });

            socketRef.current.on('connect', () => {
              setIsConnected(true);
              console.log('Connecté aux messages recruteur');
            });

            socketRef.current.on('disconnect', () => {
              setIsConnected(false);
            });

            // Recevoir les messages
            socketRef.current.on('message:new', (message) => {
              setMessages(prev => [...prev, { ...message, id: Date.now() }]);
            });

            socketRef.current.on('message:history', (history) => {
              setMessages(history);
            });

            socketRef.current.on('message:error', (error) => {
              console.error('Erreur message:', error);
            });

            // Demander l'historique
            socketRef.current.emit('message:get_history');
          }
        };
        document.head.appendChild(script);
      } catch (err) {
        console.error('Erreur initialisation socket:', err);
      }
    };

    if (userToken) {
      initSocket();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [userToken]);

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !socketRef.current?.connected) {
      return;
    }

    setIsSending(true);
    try {
      socketRef.current.emit('message:send', {
        text: newMessage,
        timestamp: new Date().toISOString()
      }, (ack) => {
        if (ack?.success) {
          setNewMessage('');
        }
      });
    } catch (err) {
      console.error('Erreur envoi message:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      maxWidth: 500,
      margin: '0 auto'
    }}>
      {/* Header */}
      <div style={{
        padding: 16,
        borderBottom: `1px solid ${THEME.colors.bg.tertiary}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Messages des Recruteurs</h3>
        <div style={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: isConnected ? THEME.colors.success : THEME.colors.error,
          animation: isConnected ? 'none' : 'pulse 2s infinite'
        }} />
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}>
        {messages.length === 0 ? (
          <div style={{
            textAlign: 'center',
            color: THEME.colors.text.secondary,
            padding: 32,
            fontSize: 14
          }}>
            Pas de messages pour l'instant
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '80%',
                background: msg.sender === 'user'
                  ? THEME.colors.primary
                  : THEME.colors.bg.tertiary,
                color: THEME.colors.text.primary,
                padding: '12px 16px',
                borderRadius: THEME.radius.md,
                fontSize: 14,
                wordWrap: 'break-word'
              }}
            >
              {msg.sender === 'recruiter' && (
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 4, color: THEME.colors.text.secondary }}>
                  {msg.name} - {msg.company}
                </div>
              )}
              <div>{msg.text}</div>
              <div style={{ fontSize: 11, color: THEME.colors.text.secondary, marginTop: 4 }}>
                {new Date(msg.timestamp).toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: 16,
        borderTop: `1px solid ${THEME.colors.bg.tertiary}`,
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end'
      }}>
        <textarea
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={!isConnected || isSending}
          placeholder="Écris un message..."
          style={{
            flex: 1,
            padding: 12,
            background: THEME.colors.bg.secondary,
            border: `1px solid ${THEME.colors.bg.tertiary}`,
            borderRadius: THEME.radius.md,
            color: THEME.colors.text.primary,
            fontSize: 14,
            fontFamily: 'inherit',
            resize: 'none',
            maxHeight: 100,
            minHeight: 40,
            opacity: isConnected ? 1 : 0.6,
            cursor: isConnected ? 'text' : 'not-allowed'
          }}
          rows={2}
        />
        <button
          onClick={sendMessage}
          disabled={!isConnected || isSending || !newMessage.trim()}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: THEME.colors.primary,
            border: 'none',
            color: '#FFF',
            fontSize: 18,
            cursor: isConnected && !isSending ? 'pointer' : 'not-allowed',
            opacity: isConnected && !isSending ? 1 : 0.6,
            transition: `all ${THEME.transitions.fast}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isSending ? '...' : '➤'}
        </button>
      </div>
    </div>
  );
};
