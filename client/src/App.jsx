import { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import "./index.css";

const socket = io("http://192.168.100.158:3001");

export default function App() {
  const [joined, setJoined] = useState(false);
  const [username, setUsername] = useState("");

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const [onlineUsers, setOnlineUsers] = useState([]);

  const [selectedUser, setSelectedUser] =
    useState("Global Chat");

  const [typingUser, setTypingUser] =
    useState("");

  const [unread, setUnread] =
    useState({});

  const [lastMessages, setLastMessages] =
    useState({});

  const messagesEndRef = useRef(null);

  const isVerified = (user) => {
    return user === "A M ! R";
  };

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);

      if (
        data.private &&
        data.author !== username &&
        data.author !== selectedUser
      ) {
        setUnread((prev) => ({
          ...prev,
          [data.author]:
            (prev[data.author] || 0) + 1,
        }));
      }

      if (data.author !== "System") {
        const partner =
          data.author === username
            ? data.target
            : data.author;

        setLastMessages((prev) => ({
          ...prev,
          [partner]: data.message,
        }));
      }
    });

    socket.on("online_users", (users) => {
      setOnlineUsers(users);
    });

    socket.on("typing", (data) => {
      if (
        data.target === username ||
        selectedUser === data.username
      ) {
        setTypingUser(data.username);

        clearTimeout(window.nebulaTyping);

        window.nebulaTyping =
          setTimeout(() => {
            setTypingUser("");
          }, 1500);
      }
    });

    return () => {
      socket.off("receive_message");
      socket.off("online_users");
      socket.off("typing");
    };
  }, [username, selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const joinChat = () => {
    if (!username.trim()) return;

    socket.emit("join", username);

    setJoined(true);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("send_message", {
      author: username,
      target: selectedUser,
      message,
      time: new Date().toLocaleTimeString(),
    });

    setMessage("");
  };

  const handleTyping = (value) => {
    setMessage(value);

    socket.emit("typing", {
      username,
      target: selectedUser,
    });
  };

  const handleEnter = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const filteredMessages =
    messages.filter((msg) => {
      if (
        selectedUser ===
        "Global Chat"
      ) {
        return !msg.private;
      }

      if (msg.system) {
        return false;
      }

      return (
        (
          msg.author === username &&
          msg.target === selectedUser
        ) ||
        (
          msg.author === selectedUser &&
          msg.target === username
        )
      );
    });

  if (!joined) {
    return (
      <div className="login-page">
        <div className="login-card">

          <div className="logo">
            N
          </div>

          <h1>
            Nebula Chat
          </h1>

          <p className="subtitle">
            Next Generation Messenger
          </p>

          <input
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(
                e.target.value
              )
            }
          />

          <button
            onClick={joinChat}
          >
            Enter Nebula
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="sidebar-top">

          <div className="avatar">
            {username
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>

            <div className="sidebar-name">

              {username}

              {isVerified(username) && (
                <span className="verified">
                  ✓
                </span>
              )}

            </div>

            <div className="status">
              Online
            </div>

          </div>

        </div>

        <div className="online-title">
          ONLINE USERS
        </div>

        <div
          className={
            selectedUser ===
            "Global Chat"
              ? "user-card active"
              : "user-card"
          }
          onClick={() =>
            setSelectedUser(
              "Global Chat"
            )
          }
        >
          🌍 Global Chat
        </div>

        {onlineUsers.map(
          (user, index) => (

            <div
              key={index}
              className={
                selectedUser ===
                user.username
                  ? "user-card active"
                  : "user-card"
              }
              onClick={() => {

                setSelectedUser(
                  user.username
                );

                setUnread(
                  (prev) => ({
                    ...prev,
                    [user.username]:
                      0,
                  })
                );

              }}
            >

              <span className="online-dot"></span>

              <div
                style={{
                  flex: 1,
                }}
              >

                <div>

                  {user.username}

                  {isVerified(
                    user.username
                  ) && (
                    <span className="verified">
                      ✓
                    </span>
                  )}

                </div>

                <small
                  style={{
                    opacity: 0.6,
                  }}
                >

                  {lastMessages[
                    user.username
                  ] || "No messages"}

                </small>

              </div>

              {unread[
                user.username
              ] > 0 && (

                <span className="unread">

                  {
                    unread[
                      user.username
                    ]
                  }

                </span>

              )}

            </div>

          )
        )}

      </aside>

      <main className="chat">

        <div className="chat-header">

          <div>

            <h2>
              {selectedUser}
            </h2>

            <small>

              {
                selectedUser ===
                "Global Chat"

                  ? "Public room"

                  : "Private conversation"
              }

            </small>

          </div>

          <div>
            {
              onlineUsers.length
            } Online
          </div>

        </div>

        {typingUser &&
          typingUser !== username && (

            <div className="typing">

              {typingUser}
              {" "}
              is typing...

            </div>

          )}

        <div className="messages">

          {filteredMessages.map(
            (msg, index) => (

              <div
                key={index}
                className={
                  msg.author ===
                    username
                    ? "message own"
                    : "message"
                }
              >

                <div className="msg-user">

                  {msg.author}

                  {isVerified(
                    msg.author
                  ) && (

                      <span className="verified">
                        ✓
                      </span>

                    )}

                </div>

                <div>
                  {msg.message}
                </div>

                <div className="msg-time">
                  {msg.time}
                </div>

              </div>

            )
          )}

          <div
            ref={messagesEndRef}
          ></div>

        </div>

        <div className="input-area">

          <input
            value={message}
            onChange={(e) =>
              handleTyping(
                e.target.value
              )
            }
            onKeyDown={
              handleEnter
            }
            placeholder={
              selectedUser ===
                "Global Chat"
                ? "Send to everyone..."
                : `Message ${selectedUser}`
            }
          />

          <button
            onClick={
              sendMessage
            }
          >
            Send
          </button>

        </div>

      </main>

    </div>
  );
}