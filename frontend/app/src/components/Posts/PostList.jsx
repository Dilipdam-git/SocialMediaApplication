import React, { useState } from "react";
import { Card, Button, Form } from "react-bootstrap";
import axios from "axios";
// import React, { useState } from "react";
// import { Card, Button, Form } from "react-bootstrap";
// import axios from "axios";
import Loader from "../Loader";
import Message from "../Message";

function PostList({ posts, fetchPosts, startChartHandler }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [commentContent, setCommentContent] = useState({});

  const API_URL = process.env.REACT_APP_API_URL;

  const submitCommentHandler = async (postId) => {
    try {
      setLoading(true);

      const userInfo = JSON.parse(localStorage.getItem("userInfo"));

      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.post(
        `${API_URL}/api/posts/${postId}/comments`,
        { content: commentContent[postId] },
        config
      );

      setCommentContent((prev) => ({
        ...prev,
        [postId]: "",
      }));

      await fetchPosts();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setError(
        error.response?.data?.message || error.message
      );
    }
  };

  const deletePostHandler = async (postId) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        setLoading(true);

        const userInfo = JSON.parse(localStorage.getItem("userInfo"));

        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        await axios.delete(
          `${API_URL}/api/posts/${postId}`,
          config
        );

        await fetchPosts();
        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(
          error.response?.data?.message || error.message
        );
      }
    }
  };

  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "null");

  return (
    <>
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger" onClose={() => setError(null)}>
          {error}
        </Message>
      ) : !Array.isArray(posts) ? (
        <Message variant="danger">
          Posts data is not available in the expected format.
        </Message>
      ) : posts.length === 0 ? (
        <Message>No posts available.</Message>
      ) : (
        posts.map((post) => (
          <Card key={post._id} className="my-3">
            <Card.Body>
              <Card.Title>
                <div className="d-flex align-items-center">
                  <img
                    src={
                      post.user?.profilePicture ||
                      "https://via.placeholder.com/50"
                    }
                    alt={post.user?.username || "User"}
                    className="rounded-circle me-2"
                    style={{
                      width: "40px",
                      height: "40px",
                      objectFit: "cover",
                    }}
                  />

                  <span>{post.user?.username}</span>

                  {userInfo && post.user?._id === userInfo._id && (
                    <Button
                      variant="danger"
                      className="btn-sm position-absolute top-0 end-0 m-2 btn-outline"
                      onClick={() => deletePostHandler(post._id)}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </Button>
                  )}

                  <Button
                    variant="light"
                    onClick={() =>
                      startChartHandler(post.user?._id)
                    }
                  >
                    Chat
                  </Button>
                </div>
              </Card.Title>

              <Card.Text>{post.content}</Card.Text>

              <Card.Text>
                <small className="text-body-secondary">
                  Posted at: {post.createdAt}
                </small>
              </Card.Text>

              {post.image && (
                <Card.Img
                  variant="top"
                  src={post.image}
                  alt="Post image"
                  className="card-img-top"
                  style={{
                    width: "300px",
                    height: "300px",
                    objectFit: "cover",
                  }}
                />
              )}
            </Card.Body>

            <div
              className="accordion accordion-flush"
              id={`accordionFlushExample-${post._id}`}
            >
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button
                    className="accordion-button collapsed"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#flush-collapseOne-${post._id}`}
                    aria-expanded="false"
                    aria-controls={`flush-collapseOne-${post._id}`}
                  >
                    Comments.{" "}
                    <i className="fa-solid fa-comment ml-3"></i>
                  </button>
                </h2>

                <div
                  id={`flush-collapseOne-${post._id}`}
                  className="accordion-collapse collapse"
                  data-bs-parent={`#accordionFlushExample-${post._id}`}
                >
                  <div className="accordion-body">
                    <Form
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitCommentHandler(post._id);
                      }}
                    >
                      <Form.Group controlId={`commentContent-${post._id}`}>
                        <Form.Control
                          type="text"
                          placeholder="Write a comment..."
                          value={commentContent[post._id] || ""}
                          onChange={(e) =>
                            setCommentContent((prev) => ({
                              ...prev,
                              [post._id]: e.target.value,
                            }))
                          }
                        />
                      </Form.Group>

                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2 btn-sm"
                        disabled={!commentContent[post._id]?.trim()}
                      >
                        Comment
                      </Button>
                    </Form>

                    <Card.Text className="mt-2">
                      {Array.isArray(post.comments) &&
                        post.comments.map((comment) => (
                          <div key={comment._id}>
                            <strong>
                              {comment.user?.username}
                            </strong>
                            <p>{comment.content}</p>
                          </div>
                        ))}
                    </Card.Text>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </>
  );
}

export default PostList;

import Loader from "../Loader";
import Message from "../Message";

function PostList({ posts, fetchPosts ,startChartHandler}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const handleClose = () => setMessage("");
  const [commentContent, setCommentContent] = useState({});
   const API_URL = process.env.REACT_APP_API_URL;
  const submitCommentHandler = async (postId) => {
    try {
      setLoading(true);
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.post(
        `${API_URL}/api/posts/${postId}/comments`,
        { content: commentContent[postId] },
        config
      );
      setCommentContent({ ...commentContent, [postId]: "" });
      fetchPosts();
      setLoading(false);
    } catch (error) {
      setLoading(false);
      setError(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  };
  const deletePostHandler = async (postId) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        setLoading(true);
        const userInfo = JSON.parse(localStorage.getItem("userInfo"));
        const config = {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${userInfo.token}`,
          },
        };

        await axios.delete(
          `${API_URL}/api/posts/${postId}`,

          config
        );

        fetchPosts();
        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(
          error.response && error.response.data.message
            ? error.response.data.message
            : error.message
        );
      }
    }
  };

  return (
    <>
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger" onClose={() => setError(null)}>
          {error}
        </Message>
      ) : (
       {Array.isArray(posts) && posts.map((post) => (
  // existing Card JSX
          <>
            <Card key={post._id} className="my-3">
              <Card.Body>
                <Card.Title>
                  <div className="d-flex align-items-center">
                    <img
                      src={
                        post.user.profilePicture ||
                        "https://via.placeholder.com/50"
                      }
                      alt={post.user.username}
                      className="rounded-circle me-2"
                      style={{
                        width: "40px",
                        height: "40px",
                        objectFit: "cover",
                      }}
                    />
                    <span>{post.user.username}</span>
                    {post.user._id ===
                      JSON.parse(localStorage.getItem("userInfo"))._id && (
                      <Button
                        variant="danger"
                        className="btn-sm position-absolute top-0 end-0 m-2  btn-outline"
                        onClick={() => deletePostHandler(post._id)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </Button>
                   ) )}

<Button variant="light" onClick={()=>startChartHandler(post.user._id)}>Chat</Button>
                  </div>
                </Card.Title>
                <Card.Text>{post.content}</Card.Text>
                <Card.Text>
                  <small className="text-body-secondary">
                    Posted at : {post.createdAt}
                  </small>
                </Card.Text>

                {post?.image && (
                  <Card.Img
                    variant="top"
                    src={post.image}
                    alt="Post image"
                    className="card-img-top"
                    style={{
                      width: "300px",
                      height: "300px",
                      objectFit: "cover",
                    }}
                  />
                )}

              </Card.Body>
              
              <div
                className="accordion accordion-flush"
                id={`accordionFlushExample-${post._id}`}
              >
                <div className="accordion-item">
                  <h2 className="accordion-header">
                    <button
                      className="accordion-button collapsed"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#flush-collapseOne-${post._id}`}
                      aria-expanded="false"
                      aria-controls={`flush-collapseOne-${post._id}`}
                    >
                      Comments . <i className="fa-solid fa-comment ml-3"></i>
                    </button>
                  </h2>
                  <div
                    id={`flush-collapseOne-${post._id}`}
                    className="accordion-collapse collapse"
                    data-bs-parent={`#accordionFlushExample-${post._id}`}
                  >
                    <div className="accordion-body">
                      <Form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitCommentHandler(post._id);
                        }}
                      >
                        <Form.Group controlId={`commentContent-${post._id}`}>
                          <Form.Control
                            type="text"
                            placeholder="Write a comment..."
                            value={commentContent[post._id] || ""}
                            onChange={(e) =>
                              setCommentContent({
                                ...commentContent,
                                [post._id]: e.target.value,
                              })
                            }
                          ></Form.Control>
                        </Form.Group>
                        <Button
                          type="submit"
                          variant="primary"
                          className="mt-2 btn-sm"
                        >
                          Comment
                        </Button>
                      </Form>

                      <Card.Text className="mt-2">
                        {post.comments.map((comment) => (
                          <div key={comment._id}>
                            <strong>{comment.user.username}</strong>
                            <p>{comment.content}</p>
                          </div>
                        ))}
                      </Card.Text>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </>
        ))
      )}
    </>
  );
}

export default PostList;
