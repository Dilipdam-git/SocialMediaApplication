
import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Card,
  Form,
  ListGroup,
} from "react-bootstrap";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Loader from "../components/Loader";
import Message from "../components/Message";
import QRCode from "qrcode";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [profilePicture, setProfilePicture] = useState(null);
  const [userPosts, setUserPosts] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL;

  const getConfig = () => {
    const userInfo = localStorage.getItem("userInfo");

    if (!userInfo) {
      navigate("/login");
      return null;
    }

    const parsedUser = JSON.parse(userInfo);

    return {
      headers: {
        Authorization: `Bearer ${parsedUser.token}`,
      },
    };
  };

  // Fetch user profile
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        setError(null);

        const userInfo = localStorage.getItem("userInfo");

        if (!userInfo) {
          navigate("/login");
          return;
        }

        const parsedUser = JSON.parse(userInfo);

        const config = {
          headers: {
            Authorization: `Bearer ${parsedUser.token}`,
          },
        };

        const { data } = await axios.get(
          `${API_URL}/api/users/profile`,
          config
        );

        setUser(data);

        // Fetch user's posts
        const { data: postsData } = await axios.get(
          `${API_URL}/api/posts/user/${parsedUser._id}`,
          config
        );

        setUserPosts(Array.isArray(postsData) ? postsData : []);

        // IMPORTANT: Do not show QR code if 2FA is already enabled.
        if (data.twoFactorAuth === true) {
          setQrCodeUrl("");
        } else if (data.twoFactorAuthSecret) {
          try {
            const otpauthUrl = data.twoFactorAuthSecret.startsWith(
              "otpauth://"
            )
              ? data.twoFactorAuthSecret
              : `otpauth://totp/SecretKey?secret=${data.twoFactorAuthSecret}`;

            const qrUrl = await QRCode.toDataURL(otpauthUrl, {
              width: 200,
              margin: 2,
            });

            setQrCodeUrl(qrUrl);
          } catch (qrError) {
            console.error("QR generation error:", qrError);
            setQrCodeUrl("");
          }
        } else {
          setQrCodeUrl("");
        }
      } catch (error) {
        setError(
          error.response?.data?.message || error.message
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("userInfo");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate, API_URL]);

  // Search users
  const searchHandler = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      const { data } = await axios.get(
        `${API_URL}/api/users/search?keyword=${encodeURIComponent(keyword)}`,
        config
      );

      setResults(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Start chat
  const startChartHandler = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      const { data } = await axios.post(
        `${API_URL}/api/chat`,
        { userId },
        config
      );

      navigate(`/chat/${data._id}`);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Upload profile picture
  const uploadProfilePictureHandler = async (e) => {
    e.preventDefault();

    if (!profilePicture) {
      setError("Please select a profile picture first.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      const formData = new FormData();
      formData.append("profilePicture", profilePicture);

      const { data } = await axios.post(
        `${API_URL}/api/users/profile/upload`,
        formData,
        config
      );

      setMessage("Profile Picture Updated Successfully");
      setUser((prevUser) => ({
        ...prevUser,
        profilePicture: data.profilePicture,
      }));

      setProfilePicture(null);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Enable 2FA and generate QR code
  const enable2FA = async () => {
    try {
      setLoading(true);
      setError(null);
      setMessage("");

      const config = getConfig();
      if (!config) return;

      const { data } = await axios.post(
        `${API_URL}/api/auth/enable-2fa`,
        {},
        config
      );

      if (!data.secret) {
        throw new Error("Secret was not returned by the server.");
      }

      const otpauthUrl = data.secret.startsWith("otpauth://")
        ? data.secret
        : `otpauth://totp/SecretKey?secret=${data.secret}`;

      const qrUrl = await QRCode.toDataURL(otpauthUrl, {
        width: 200,
        margin: 2,
      });

      setQrCodeUrl(qrUrl);

      setMessage(
        "Scan the QR code with your authenticator app and complete OTP verification to activate 2FA."
      );
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Follow user
  const followUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      await axios.post(
        `${API_URL}/api/users/follow/${userId}`,
        {},
        config
      );

      setMessage("User followed successfully");

      const { data } = await axios.get(
        `${API_URL}/api/users/profile`,
        config
      );

      setUser(data);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  // Unfollow user
  const unfollowUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      await axios.post(
        `${API_URL}/api/users/unfollow/${userId}`,
        {},
        config
      );

      setMessage("User unfollowed successfully");

      const { data } = await axios.get(
        `${API_URL}/api/users/profile`,
        config
      );

      setUser(data);
    } catch (error) {
      setError(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      {loading && <Loader />}

      <Row>
        {/* Profile details */}
        <Col md="5">
          <Card className="mt-4 p-3">
            <h3 className="text-center bg-light text-dark mt-2">
              Welcome
            </h3>

            {message && (
              <Message
                variant="success"
                onClose={() => setMessage("")}
              >
                {message}
              </Message>
            )}

            {error && (
              <Message
                variant="danger"
                onClose={() => setError(null)}
              >
                {error}
              </Message>
            )}

            {/* Profile picture */}
            <div className="text-center">
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt="Profile"
                  className="rounded-circle"
                  width="100"
                  height="100"
                />
              ) : (
                <div
                  className="placeholder rounded-circle"
                  style={{ width: "100px", height: "100px" }}
                />
              )}
            </div>

            <Form onSubmit={uploadProfilePictureHandler}>
              <Form.Group>
                <Form.Control
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setProfilePicture(e.target.files[0])
                  }
                />
              </Form.Group>

              <Button
                type="submit"
                variant="light"
                className="mt-3 btn-sm"
              >
                Upload/Edit Profile Picture
              </Button>
            </Form>

            <ul className="list-group mt-3">
              <li className="list-group-item list-group-item-light">
                <strong>Username:</strong> {user.username}
              </li>

              <li className="list-group-item list-group-item-secondary">
                <strong>Email:</strong> {user.email}
              </li>
            </ul>

            {/* 2FA section */}
            {!user.twoFactorAuth && (
              <Button
                onClick={enable2FA}
                variant="primary"
                className="mt-3"
                disabled={loading}
              >
                Enable 2FA
              </Button>
            )}

            {/* QR code only appears when 2FA is not active */}
            {!user.twoFactorAuth && qrCodeUrl && (
              <div className="mt-3 text-center">
                <h5>Authenticate QR Code</h5>
                <img
                  src={qrCodeUrl}
                  alt="2FA QR Code"
                  style={{ width: "200px", height: "200px" }}
                />
                <p className="text-muted mt-2">
                  Scan this code using your authenticator app.
                </p>
              </div>
            )}

            {user.twoFactorAuth && (
              <p className="text-success mt-3">
                Two Factor Authentication is enabled.
              </p>
            )}
          </Card>
        </Col>

        {/* Search, followers and posts */}
        <Col md="7">
          <Card className="mt-4 p-3">
            <h3 className="text-center bg-light text-dark mt-2">
              Search Users
            </h3>

            <Form onSubmit={searchHandler} className="d-flex">
              <Form.Group controlId="keyword">
                <Form.Control
                  type="text"
                  placeholder="Search by username"
                  value={keyword}
                  className="form-control me-sm-2"
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </Form.Group>

              <Button
                className="my-2 my-sm-0"
                type="submit"
              >
                Search
              </Button>
            </Form>

            <ListGroup className="mt-4">
              {results.map((result) => (
                <ListGroup.Item key={result._id}>
                  <Link to={`/user/${result._id}`}>
                    {result.username}
                  </Link>

                  <Button
                    variant="success"
                    className="ms-3"
                    onClick={() => followUser(result._id)}
                  >
                    Follow
                  </Button>

                  <Button
                    variant="light"
                    onClick={() => startChartHandler(result._id)}
                  >
                    Chat
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>

            <Row>
              {/* Followers */}
              <Col md={6}>
                <h5 className="mt-4 bg-light p-2 text-center">
                  Followers{" "}
                  <span className="badge bg-primary rounded-pill">
                    {user.followers?.length || 0}
                  </span>
                </h5>

                {user.followers?.map((follower) => (
                  <Row className="g-2 mb-2" key={follower._id}>
                    <Col>
                      <Card className="h-100">
                        <Card.Body className="d-flex align-items-center">
                          <Link to={`/user/${follower._id}`}>
                            <Card.Img
                              src={
                                follower.profilePicture ||
                                "https://via.placeholder.com/50"
                              }
                              alt={follower.username}
                              className="rounded-circle me-2"
                              style={{
                                width: "50px",
                                height: "50px",
                                objectFit: "cover",
                              }}
                            />
                          </Link>

                          <Card.Title className="mb-0">
                            <Link to={`/user/${follower._id}`}>
                              {follower.username}
                            </Link>
                          </Card.Title>

                          <Button
                            variant="danger"
                            className="ms-2 btn-sm"
                            onClick={() =>
                              unfollowUser(follower._id)
                            }
                          >
                            Unfollow
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                ))}
              </Col>

              {/* Following */}
              <Col md={6}>
                <h5 className="mt-4 bg-light p-2 text-center">
                  Following{" "}
                  <span className="badge bg-primary rounded-pill">
                    {user.following?.length || 0}
                  </span>
                </h5>

                {user.following?.map((following) => (
                  <Row className="g-2 mb-2" key={following._id}>
                    <Col>
                      <Card className="h-100">
                        <Card.Body className="d-flex align-items-center">
                          <Link to={`/user/${following._id}`}>
                            <Card.Img
                              src={
                                following.profilePicture ||
                                "https://via.placeholder.com/50"
                              }
                              alt={following.username}
                              className="rounded-circle me-2"
                              style={{
                                width: "50px",
                                height: "50px",
                                objectFit: "cover",
                              }}
                            />
                          </Link>

                          <Card.Title className="mb-0">
                            <Link to={`/user/${following._id}`}>
                              {following.username}
                            </Link>
                          </Card.Title>

                          <Button
                            variant="danger"
                            className="ms-2 btn-sm"
                            onClick={() =>
                              unfollowUser(following._id)
                            }
                          >
                            Unfollow
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  </Row>
                ))}
              </Col>
            </Row>

            <hr />

            <h3 className="text-center mt-4">Your Posts</h3>

            <Row className="g-2">
              {userPosts.map((post) => (
                <Col key={post._id} xs={4}>
                  <Card>
                    <Link to={`/post/${post._id}`}>
                      <Card.Img
                        variant="top"
                        src={post.image}
                        alt="Post"
                        className="img-fluid"
                        style={{
                          width: "100%",
                          height: "auto",
                          objectFit: "cover",
                        }}
                      />
                    </Link>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default Profile;
