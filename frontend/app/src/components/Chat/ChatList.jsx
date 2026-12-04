import React, { useEffect, useState } from "react";
import { ListGroup, Button } from "react-bootstrap";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import Message from "../Message";
import Loader from "../Loader";

function ChatList() {
import React, { useEffect, useState } from "react";
import { ListGroup, Button } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Message from "../Message";
import Loader from "../Loader";

function ChatList() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL;

  const fetchChats = async () => {
    try {
      setLoading(true);
      setError(null);

      const userInfo = JSON.parse(
        localStorage.getItem("userInfo") || "null"
      );

      if (!userInfo || !userInfo.token) {
        navigate("/login");
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(
        `${API_URL}/api/chat`,
        config
      );

      console.log("Chat API response:", data);

      // Handle array or object containing chats
      const chatsData = Array.isArray(data)
        ? data
        : Array.isArray(data.chats)
        ? data.chats
        : null;

      if (!chatsData) {
        console.error("Unexpected chat response:", data);
        setError("Chat API did not return a valid chat list.");
        return;
      }

      setChats(chatsData);
    } catch (error) {
      setError(
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  return (
    <>
      <br />

      {loading ? (
        <Loader />
      ) : error ? (
        <Message
          variant="danger"
          onClose={() => setError(null)}
        >
          {error}
        </Message>
      ) : (
        <>
          <h5>Chat Users</h5>
          <hr />

          {chats.length === 0 ? (
            <p>No chats available.</p>
          ) : (
            <ListGroup>
              {chats.map((chat) => (
                <ListGroup.Item key={chat._id}>
                  <div className="d-flex align-items-center flex-wrap">

                    {Array.isArray(chat.users) &&
                      chat.users.map((user) => (
                        <div
                          key={user._id}
                          className="d-flex align-items-center me-3"
                        >
                          <img
                            src={
                              user.profilePicture ||
                              "https://via.placeholder.com/50"
                            }
                            alt={user.username || "User"}
                            className="rounded-circle me-2"
                            style={{
                              width: "40px",
                              height: "40px",
                              objectFit: "cover",
                            }}
                          />

                          <span>{user.username}</span>
                        </div>
                      ))}

                    <Button
                      variant="link"
                      className="ms-auto"
                      onClick={() =>
                        navigate(`/chat/${chat._id}`)
                      }
                    >
                      Open{" "}
                      <i className="fa-solid fa-comments"></i>
                      Chat
                    </Button>

                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}
        </>
      )}
    </>
  );
}

export default ChatList;

  const [chats, setChats] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleClose = () => setMessage("");
  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL;
  const fetchChats = async () => {
    try {
      setLoading(true);
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get("${API_URL}/api/chat", config);
      setChats(data);
    } catch (error) {
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchChats();
  }, []);

  return (
    <>
      <br />
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="success" onClose={() => setMessage("")}>
          {message}
        </Message>
      ) : (
      <>
      <h5>Chat Users</h5>
      <hr />
        <ListGroup>
          {chats.map((chat) => (
            <ListGroup.Item key={chat._id}>
              <div className="d-flex align-items-center">
                {chat.users.map((user) => (
                  <div
                    key={user._id}
                    className="d-flex align-items-center me-3"
                  >
                    <img
                      src={
                        user.profilePicture || "https://via.placeholder.com/50"
                      }
                      alt={user.username}
                      className="rounded-circle me-2"
                      style={{
                        width: "40px",
                        height: "40px",
                        objectFit: "cover",
                      }}
                    />
                    <span>{user.username}</span>
                  </div>
                ))}
                <Button
                  variant="link"
                  className="ms-auto"
                  onClick={() => navigate(`/chat/${chat._id}`)}
                >
                  Open <i className="fa-solid fa-comments"></i>Chat
                </Button>
              </div>
            </ListGroup.Item>
          ))}
        </ListGroup>
        </>
      )}
    </>
  );
}

export default ChatList;
