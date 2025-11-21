import { ChannelId, PiCamera } from "picamera.js";
import { useEffect, type RefObject } from "react";

interface WebRTCProps {

	piCameraRef: RefObject<PiCamera | null>;
	isConnected: boolean;
	setIsConnected: React.Dispatch<React.SetStateAction<boolean>>;
	setIsLive: React.Dispatch<React.SetStateAction<boolean>>;
	setResponseMessage: (message: string) => void;
	refreshConnection: number;
	setRefreshConnection: React.Dispatch<React.SetStateAction<number>>;
}

function WebRTC({ piCameraRef, isConnected, setIsConnected,
				  setIsLive, setResponseMessage, refreshConnection,
				  setRefreshConnection }
				  :
				  WebRTCProps) {

	useEffect(() => {

		if (refreshConnection == 3) return;
		else console.log('Manual connection refresh');

		if (!isConnected){
			const videoRef = document.getElementById('piCameraVideoElement') as HTMLVideoElement | null;

			const connection = new PiCamera({
				deviceUid: 'my-custom-uid',
				mqttHost: 'my.mqtt.cloud',
				mqttPath: '/mqtt',
				mqttPort: 8883,
				mqttUsername: 'username',
				mqttPassword: 'password',
				stunUrls: ["stun:stun1.l.google.com:19302"],
			});

			connection.onStream = (stream: MediaStream) => {

				console.log('Stream received from Pi')

				if (videoRef) {

					videoRef.srcObject = stream ?? null;
					console.log('Video element for stream found')
					setIsLive(true);
					setRefreshConnection(2);
				}
			};

			connection.onTimeout = () => {

				console.log('Connection attempt timed out');
				setIsLive(false);
				setRefreshConnection(2);
			}

			connection.onConnectionState = (state: RTCPeerConnectionState) => {

				console.log(`Connection state changed to ${state}`);

				if (state === 'connected') {setIsConnected(true); setIsLive(true); setRefreshConnection(0)};
				if (state === 'failed' || state === 'disconnected' || state === 'closed') {setIsConnected(false); setIsLive(false); setRefreshConnection(2)};
			};

			connection.onDatachannel = (id: ChannelId) => {

				if (id === ChannelId.Reliable) connection.sendMessage('Website established reliable chanel')
			}

			connection.onMessage = (message: string) => {
				setResponseMessage(message);
			}

			connection.connect();
			piCameraRef.current = connection;
		}
	}, [isConnected, refreshConnection]);

	return (
		<></>
	)
}
export default WebRTC;