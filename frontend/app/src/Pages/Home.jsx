import React, { useState, useEffect } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import Loader from '../components/Loader';
import Message from '../components/Message';
import PostForm from '../components/Posts/PostForm';
import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import Message from "../components/Message";
import PostForm from "../components/Posts/PostForm";
import PostList from "../components/Posts/PostList";

function Home() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [posts, setPosts] = useState([]);
  const [chats, setChats] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL;

  // Get authentication configuration
  const getConfig = () => {
    const userInfo = JSON.parse(
      localStorage.getItem("userInfo") || "null"
    );

    if (!userInfo || !userInfo.token) {
      navigate("/login");
      return null;
    }

    return {
      headers: {
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
  };

  // Fetch posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);

      const config = getConfig();
      if (!config) return;

      const { data } = await axios.get(
        `${API_URL}/api/posts`,
        config
      );

      console.log("Posts API response:", data);

      // Handle an array or an object containing a posts array
      const postsData = Array.isArray(data)
        ? data
        : Array.isArray(data.posts)
        ? data.posts
        : null;

      if (!postsData) {
        console.error("Unexpected posts response:", data);
        setPosts([]);
        setError("Posts API did not return an array. Check the browser console.");
        return;
      }

      setPosts(postsData);
    } catch (error) {
      setError(
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch chats
  const fetchChats = async () => {
    try {
      const config = getConfig();
      if (!config) return;

      const { data } = await axios.get(
        `${API_URL}/api/chat`,
        config
      );

      setChats(data);
    } catch (error) {
      setError(
        error.response?.data?.message || error.message
      );
    }
  };

  // Start chat
  const startChartHandler = async (userId) => {
    try {
      const config = getConfig();
      if (!config) return;

      setLoading(true);

      const { data } = await axios.post(
        `${API_URL}/api/chat`,
        { userId },
        config
      );

      navigate(`/chat/${data._id}`);
    } catch (error) {
      setError(
        error.response?.data?.message || error.message
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const userInfo = localStorage.getItem("userInfo");

    if (!userInfo) {
      navigate("/login");
      return;
    }

    fetchPosts();
    fetchChats();
  }, []);

  return (
    <Container>
      <Row>
        <Col md={3}></Col>

        <Col md={6}>
          <h3 className="text-center bg-light text-dark mt-2">
            Upload Posts
          </h3>

          {error && (
            <Message
              variant="danger"
              onClose={() => setError(null)}
            >
              {error}
            </Message>
          )}

          <PostForm fetchPosts={fetchPosts} />

          <hr />

          <PostList
            posts={posts}
            fetchPosts={fetchPosts}
            startChartHandler={startChartHandler}
          />
        </Col>

        <Col md={3}></Col>
      </Row>
    </Container>
  );
}

export default Home;

import PostList from '../components/Posts/PostList';
import { useNavigate, Link } from "react-router-dom";
import Profile from './Profile';

function Home() {
  const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState("");
    const handleClose = () => setMessage("");
    const [posts, setPosts] = useState([]);
    const [chats,setChats] = useState([])
    const API_URL = process.env.REACT_APP_API_URL;



const startChartHandler = async (userId)=>{
  try{
    setLoading(true);
    const userInfo=JSON.parse(localStorage.getItem('userInfo'))
    const config = {
      headers: {
        'Content-Type':'application/json',
        Authorization: `Bearer ${userInfo.token}`,
      },
    };
    // const {data}=await axios.post(`${API_URL}/api/auth/signup`, formValues);
    const {data} = await axios.post('${API_URL}/api/chat',{userId},config);
    navigate(`/chat/${data._id}`);

  }
  catch (error) {
    setError(error.response && error.response.data.message ? error.response.data.message : error.message);
  } finally {
    setLoading(false);
  }
}

const fetchChats = async ()=>{
  try{
    setLoading(true);
    const userInfo=JSON.parse(localStorage.getItem('userInfo'))
    const config = {
      headers: {
      
        Authorization: `Bearer ${userInfo.token}`,
      },
    };

    const {data} = await axios.get('/api/chat',config);
    setChats(data);
  
  }
  catch (error) {
    setError(error.response && error.response.data.message ? error.response.data.message : error.message);
  } finally {
    setLoading(false);
  }
}



    const fetchPosts = async()=>{
      try{
        setLoading(true)
        const userInfo=JSON.parse(localStorage.getItem('userInfo'));
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const {data} = await axios.get('/api/posts',config);
        setPosts(data);
        setLoading(false)
      }
      catch (error) {
        setLoading(false);
        setError(error.response && error.response.data.message ? error.response.data.message : error.message);
      }
    }

    useEffect(()=>{
    

        const userInfo = localStorage.getItem("userInfo");
        
        if (!userInfo) {
          navigate("/login");
          return;
        }
      fetchPosts();
      fetchChats();
      
    },[])

    


  return (
<Container>

    <Row>
        <Col md={3}>
        </Col>
        <Col md={6}>
        <h3 className="text-center bg-light text-dark mt-2">Upload Posts</h3>
        <PostForm   fetchPosts={  fetchPosts } />
        <hr />


        <PostList posts={posts} fetchPosts={fetchPosts} startChartHandler={startChartHandler}/>
        </Col>




        <Col md={3}>
        </Col>
    </Row>
</Container>
  )
}

export default Home
