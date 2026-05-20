import React from "react";
import AnimatedContent from "./AnimatedContent";
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import AccountCircle from '@mui/icons-material/AccountCircle';
import LockIcon from '@mui/icons-material/Lock';
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";

const particlesOptions = {
  fullScreen: { enable: false },
  background: {
    color: {
      value: "#43e97b00"
    }
  },
  fpsLimit: 60,
  interactivity: {
    events: {
      onClick: { enable: true, mode: "push" },
      onHover: { enable: true, mode: "repulse" },
      resize: true
    },
    modes: {
      push: { quantity: 4 },
      repulse: { distance: 100, duration: 0.4 }
    }
  },
  particles: {
    color: { value: ["#43e97b", "#38f9d7", "#f8ffae", "#43c6ac", "#ff6b6b"] },
    links: {
      color: "#43e97b",
      distance: 150,
      enable: true,
      opacity: 0.3,
      width: 1
    },
    collisions: { enable: true },
    move: {
      direction: "none",
      enable: true,
      outModes: { default: "bounce" },
      random: false,
      speed: 2,
      straight: false
    },
    number: { density: { enable: true, area: 800 }, value: 60 },
    opacity: { value: 0.5 },
    shape: { type: "circle" },
    size: { value: { min: 2, max: 6 } }
  },
  detectRetina: true
};

const LoginPage = () => {
  const particlesInit = async (main) => {
    await loadFull(main);
  };

  return (
    <div className="login-bg" style={{ position: 'relative', overflow: 'hidden' }}>
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={particlesOptions}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}
      />
      <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
        <AnimatedContent distance={100} direction="vertical" duration={1.2} ease="bounce.out" initialOpacity={0.2} animateOpacity scale={1.05} threshold={0.2} delay={0.1}>
          <div className="login-container">
            <AnimatedContent distance={80} direction="vertical" duration={1} delay={0.2}>
              <h1 className="login-title text-2xl font-semibold text-center mb-8 italic">
                Helpdesk System
              </h1>
            </AnimatedContent>

            <AnimatedContent distance={60} direction="horizontal" duration={0.9} delay={0.3}>
              <div className="mb-4">
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Username"
                  placeholder="Enter your username"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountCircle color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    background: '#f8ffae',
                    borderRadius: 2,
                    boxShadow: 1,
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: '#43e97b',
                      },
                      '&:hover fieldset': {
                        borderColor: '#38f9d7',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#38f9d7',
                      },
                    },
                    mb: 2,
                  }}
                />
              </div>
            </AnimatedContent>

            <AnimatedContent distance={60} direction="horizontal" reverse duration={0.9} delay={0.4}>
              <div className="mb-4">
                <TextField
                  fullWidth
                  variant="outlined"
                  type="password"
                  label="Password"
                  placeholder="Enter your password"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="primary" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    background: '#f8ffae',
                    borderRadius: 2,
                    boxShadow: 1,
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                        borderColor: '#43e97b',
                      },
                      '&:hover fieldset': {
                        borderColor: '#38f9d7',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#38f9d7',
                      },
                    },
                    mb: 2,
                  }}
                />
              </div>
            </AnimatedContent>

            <AnimatedContent distance={40} direction="vertical" duration={0.8} delay={0.5}>
              <div className="mb-4">
                <button className="login-btn w-full py-2 rounded">
                  Sign In
                </button>
              </div>
            </AnimatedContent>

            <AnimatedContent distance={30} direction="vertical" duration={0.7} delay={0.6}>
              <div className="login-links flex justify-between text-sm">
                <a href="#">
                  Forgot password
                </a>
                <a href="#">
                  Sign Up
                </a>
              </div>
            </AnimatedContent>
          </div>
        </AnimatedContent>
      </div>
    </div>
  );
};

export default LoginPage; 