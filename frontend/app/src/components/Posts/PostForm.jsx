
import React, { useState } from "react";
import { Form, Button } from "react-bootstrap";
import axios from "axios";
import Loader from "../Loader";
import Message from "../Message";

function PostForm({ fetchPosts }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL;

  const submitHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError(null);

      const userInfo = JSON.parse(
        localStorage.getItem("userInfo")
      );

      if (!userInfo || !userInfo.token) {
        throw new Error("Please login again.");
      }

      const formData = new FormData();
      formData.append("content", content);

      if (image) {
        formData.append("image", image);
      }

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post(
        `${API_URL}/api/posts`,
        formData,
        config
      );

      console.log("Post created successfully:", data);

      setContent("");
      setImage(null);

      await fetchPosts();

    } catch (error) {
      console.error("Post creation error:", error);

      setError(
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <Message
          variant="danger"
          onClose={() => setError(null)}
        >
          {error}
        </Message>
      )}

      <Form onSubmit={submitHandler}>
        <Form.Group controlId="content">
          <Form.Control
            type="text"
            placeholder="Post something..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </Form.Group>

        <Form.Group controlId="image" className="mt-3">
          <Form.Control
            type="file"
            accept="image/jpeg,image/png,image/jpg"
            onChange={(e) =>
              setImage(e.target.files[0] || null)
            }
          />
        </Form.Group>

        <Button
          type="submit"
          variant="primary"
          className="mt-3"
          disabled={loading}
        >
          {loading ? <Loader size="sm" /> : "Post"}
          {" "}
          <i className="fa-solid fa-upload"></i>
        </Button>
      </Form>
    </>
  );
}

export default PostForm;
