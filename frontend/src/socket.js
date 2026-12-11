import { io } from 'socket.io-client';

const socket = io('https://connectsphere-backend-xvh5.onrender.com', {
  autoConnect: false,
});

export default socket;