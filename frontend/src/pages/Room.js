import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import Whiteboard from '../components/Whiteboard';

const socket = io('https://connectsphere-backend-xvh5.onrender.com');

function Room() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  
  const [myStream, setMyStream] = useState(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const myVideo = useRef();
  const userVideo = useRef();
  const connectionRef = useRef();
  const initiatorRef = useRef(false); 

  useEffect(() => {
    let localStream;
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStream = stream;
        setMyStream(stream);
        if (myVideo.current) {
          myVideo.current.srcObject = stream;
        }
        
        socket.emit('join-room', roomId);

        socket.on('user-joined', (id) => {
          if (!initiatorRef.current) {
            initiatorRef.current = true;
            callUser(id, stream);
          }
        });

        socket.on('call-user', async (data) => {
          const answer = await answerCall(data.signal, stream);
          socket.emit('answer-call', { signal: answer, to: data.from });
        });

        socket.on('call-accepted', async (signal) => {
          if (connectionRef.current && connectionRef.current.signalingState !== 'stable') {
            try {
              await connectionRef.current.setRemoteDescription(new RTCSessionDescription(signal));
            } catch (e) {
              console.error("Error setting remote description:", e);
            }
          }
        });
      })
      .catch((err) => console.log("Failed to get local stream", err));

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      socket.off('user-joined');
      socket.off('call-user');
      socket.off('call-accepted');
    };
  }, [roomId]);

  const callUser = async (userToCall, stream) => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    stream.getTracks().forEach(track => peer.addTrack(track, stream));

    peer.ontrack = (event) => {
      if (userVideo.current) {
        userVideo.current.srcObject = event.streams[0];
      }
    };

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);

    socket.emit('call-user', { signal: offer, to: userToCall });

    connectionRef.current = peer;
  };

  const answerCall = async (incomingSignal, stream) => {
    const peer = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    stream.getTracks().forEach(track => peer.addTrack(track, stream));

    peer.ontrack = (event) => {
      if (userVideo.current) {
        userVideo.current.srcObject = event.streams[0];
      }
    };

    await peer.setRemoteDescription(new RTCSessionDescription(incomingSignal));
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);

    connectionRef.current = peer;
    return answer;
  };

  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      if (connectionRef.current) {
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = connectionRef.current.getSenders().find(s => s.track.kind === 'video');
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      }
      if (myVideo.current) {
        myVideo.current.srcObject = screenStream;
      }
      setIsScreenSharing(true);

      screenStream.getVideoTracks()[0].onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.log("Error sharing screen: ", err);
    }
  };

  const stopScreenShare = () => {
    if (myStream) {
      const videoTrack = myStream.getVideoTracks()[0];
      const sender = connectionRef.current.getSenders().find(s => s.track.kind === 'video');
      if (sender) {
        sender.replaceTrack(videoTrack);
      }
      if (myVideo.current) {
        myVideo.current.srcObject = myStream;
      }
    }
    setIsScreenSharing(false);
  };

  const leaveRoom = () => {
    if (myStream) myStream.getTracks().forEach(track => track.stop());
    navigate('/lobby');
  };

  return (
    <div className="container-fluid mt-4 px-4 pb-5">
      <div className="d-flex justify-content-between align-items-center mb-4 p-3 rounded-4" style={{ background: '#1e293b' }}>
        <h4 className="text-white m-0">Room: <span className="text-info fw-bold">{roomId}</span></h4>
        <button className="btn btn-danger px-4" onClick={leaveRoom}>Leave Room</button>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <div className="position-relative bg-black rounded-4 overflow-hidden shadow-lg" style={{ height: '400px', border: '2px solid #334155' }}>
            <video playsInline muted ref={myVideo} autoPlay className="w-100 h-100" style={{ objectFit: 'cover' }} />
            <span className="position-absolute bottom-0 start-0 bg-dark text-white px-3 py-1 m-3 rounded-pill" style={{opacity: 0.8}}>You</span>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="position-relative bg-black rounded-4 overflow-hidden shadow-lg" style={{ height: '400px', border: '2px solid #334155' }}>
            <video playsInline ref={userVideo} autoPlay className="w-100 h-100" style={{ objectFit: 'cover' }} />
            <span className="position-absolute bottom-0 start-0 bg-dark text-white px-3 py-1 m-3 rounded-pill" style={{opacity: 0.8}}>Remote User</span>
          </div>
        </div>
      </div>

      <div className="text-center my-4">
        {!isScreenSharing ? (
          <button className="btn btn-primary px-5 py-2 fs-5 rounded-pill" onClick={shareScreen}>Share Screen</button>
        ) : (
          <button className="btn btn-warning px-5 py-2 fs-5 rounded-pill" onClick={stopScreenShare}>Stop Share</button>
        )}
      </div>

      <div className="rounded-4 overflow-hidden shadow-lg border border-secondary">
        <div className="bg-dark p-3 text-white fw-bold d-flex align-items-center">
           ✏️ Collaborative Whiteboard
        </div>
        <div className="bg-white">
          <Whiteboard socket={socket} roomId={roomId} />
        </div>
      </div>
    </div>
  );
}

export default Room;