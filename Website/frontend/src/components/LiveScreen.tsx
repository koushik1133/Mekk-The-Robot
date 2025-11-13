import React, { useEffect, useRef, useState } from 'react';
import { PiCamera } from 'picamera.js';

interface LiveScreenProps {
	updateLiveStatus: (status: boolean) => void;
}

const LiveScreen: React.FC<LiveScreenProps> = ({ updateLiveStatus }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const piCameraRef = useRef<PiCamera | null>(null);
  const [peerStatus, setPeerStatus] = useState<string>('closed');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);

  useEffect(() => {
	startCall();

	return () => {
	  endCall();
	};
  }, []);

  // Function to start the camera and establish the WebRTC connection
  const startCall = () => {

	console.log('Starting PiCamera connection...');

	const client = new PiCamera({
	  deviceUid: 'your-custom-uid',
	  mqttHost: 'your.mqtt.cloud',
	  mqttPath: '/mqtt',
	  mqttPort: 8884,
	  mqttUsername: 'hakunamatata',
	  mqttPassword: 'Wonderful',
	  stunUrls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
	});

	client.onTimeout = () => {
		console.log('Connection attempt timed out.');
		updateLiveStatus(false);
	}
	client.onStream = (stream: MediaStream) => {
		console.log('Stream received from Pi');
		setRemoteStream(stream);
		updateLiveStatus(true);
	};
	client.onConnectionState = (state: RTCPeerConnectionState) => {

		console.log('Connection state changed:', state);

	  	setPeerStatus(state);
		if (state === 'failed' || state === 'closed'){
			updateLiveStatus(false);
			console.log("connection failed")
		}
	};

	client.connect();
	piCameraRef.current = client;
  };

  const endCall = () => {
	if (piCameraRef.current) {
	  piCameraRef.current.terminate();
	  piCameraRef.current = null;
	}
	updateLiveStatus(false);
  };

  return (
	<div>
	  <video
		ref={videoRef}
		autoPlay
		playsInline
		width="100%"
		height="auto"
	  >
		{/* Set the video stream as the source */}
		{remoteStream && <source src={URL.createObjectURL(remoteStream)} />}
	  </video>
	</div>
  );
};
export default LiveScreen;