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

		/**
		 * Manual disconnect
		 */
		if (piCameraRef.current != null && refreshConnection == 4) {

			piCameraRef.current.terminate();
			setIsConnected(false);
			setIsLive(false);
			setRefreshConnection(3);
			return;
		}

		if (refreshConnection == 3 || refreshConnection == 0) return;
		else console.log('Manual connection refresh');

		/**
		 * If dissconnected or forced reconnection
		 */
		if (!isConnected || refreshConnection == 1){
			const videoRef = document.getElementById('piCameraVideoElement') as HTMLVideoElement | null;

			const connection = new PiCamera({
				deviceUid: 'Mekk',
				mqttHost: '192.168.1.146',
				mqttPath: '/mqtt',
				mqttPort: 8443,
				ipcMode: 'reliable',
				datachannelOnly: false,
			});

			connection.onStream = (stream: MediaStream) => {

				console.log('Stream received from Pi')

				if (videoRef) {

					videoRef.srcObject = stream ?? null;
					console.log('Video element for stream found')
					setIsLive(true);
					setRefreshConnection(0);
				}
			};

			connection.onTimeout = () => {

				console.log('Connection attempt timed out');
				setIsLive(false);
				setRefreshConnection(2);
			}

			connection.onConnectionState = (state: RTCPeerConnectionState) => {

				console.log(`Connection state changed to ${state}`);

				if (state === 'connected') {setIsConnected(true); setRefreshConnection(0)};
				if (state === 'failed' || state === 'disconnected' || state === 'closed') {setIsConnected(false); setIsLive(false); setRefreshConnection(2)};
			};

			connection.onDatachannel = (id: ChannelId) => {

				if (id === ChannelId.Reliable) connection.sendMessage('Website established reliable channel')
			}

			connection.onMessage = (message: string) => {
				setResponseMessage(message);
			}

			connection.connect();
			piCameraRef.current = connection;
		}
	}, [isConnected, refreshConnection]);

	return (
		<video
		id="piCameraVideoElement"
		autoPlay
		playsInline
		muted>
	</video>
	)
}
export default WebRTC;