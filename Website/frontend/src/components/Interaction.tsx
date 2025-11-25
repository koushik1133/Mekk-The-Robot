import React, { useState, useRef, useEffect, type RefObject } from "react";
import SRLogo from '../assets/logo/SimpleRobotLogo.svg';
import { useNavigate } from "react-router-dom";
import { PiCamera } from 'picamera.js';
import WebRTC from "../components/WebRTC"

type CommandBarData = {
  textCommand: string;
};

type LiveFeedData = {
  textLog: string[];
};

function Interaction() {
  const [userCommand, setUserCommand] = useState<CommandBarData>({
    textCommand: "",
  });

  const [robotLog, setRobotLog] = useState<LiveFeedData>({
    textLog: [
      "06:39:00 AM - Moving forward on command",
      "06:40:00 AM - Observing boxes",
      "06:41:00 AM - Turning left on command",
      "06:42:00 AM - Observing coffee table",
      "06:43:00 AM - Moving right on command",
      "06:44:00 AM - Adjusting position to avoid obstruction",
      "06:45:00 AM - Scanning the area for obstacles",
      "06:46:00 AM - Analyzing chair placement",
      "06:47:00 AM - Turning around to face the wall",
      "06:48:00 AM - Checking for object movement in the area",
      "06:49:00 AM - Moving forward 2 meters",
      "06:50:00 AM - Adjusting sensor angle",
      "06:51:00 AM - Performing environment scan",
      "06:52:00 AM - Confirming path is clear",
      "06:53:00 AM - Moving left towards corner",
      "06:54:00 AM - Turning 90 degrees to the right",
      "06:55:00 AM - Stopping to analyze surrounding objects",
      "06:56:00 AM - Starting slow movement for careful observation",
      "06:57:00 AM - Running diagnostics on the wheel motors",
      "06:58:00 AM - Checking for changes in floor texture",
      "06:59:00 AM - Communicating with central system for updates",
      "07:00:00 AM - Preparing for task switch",
      "07:01:00 AM - Scanning for new task instructions",
      "07:02:00 AM - Adjusting speed for upcoming turn",
      "07:03:00 AM - Navigating towards new destination",
      "07:04:00 AM - Confirming movement accuracy",
      "07:05:00 AM - Beginning high-speed traversal",
      "07:06:00 AM - Monitoring surrounding environment closely",
      "07:07:00 AM - Preparing for emergency stop protocol",
      "07:08:00 AM - Locating nearest obstacle",
      "07:09:00 AM - Recalculating route based on new input",
      "07:10:00 AM - Preparing for precision turn",
      "07:11:00 AM - Activating motion sensors",
      "07:12:00 AM - Performing quick scan for unexpected hazards",
      "07:13:00 AM - Completing task A, moving to task B",
      "07:14:00 AM - Confirming task completion and proceeding to next step"
    ],
  });

  return (
    <>
      <DisplayHeader />
      <InteractionBody userCommand={userCommand} setUserCommand={setUserCommand} 
                       robotLog={robotLog} setRobotLog={setRobotLog}/>
    </>
  );
}
export default Interaction;

function DisplayHeader() {
  let navigation = useNavigate();

  return (
    <>
      <div className="header-container flex items-center justify-center border-b-1 shadow-md">
        <div className="logo-container cursor-pointer">
          <img
            className="w-[100px]"
            src={SRLogo}
            alt="SimpleRobotLogo"
            onClick={() => navigation("/home")}
          />
        </div>
        <div className="p-5" />
        <p className="text-3xl">Simple Robot</p>
      </div>
    </>
  );
}

interface InteractionBodyProps {
  userCommand: CommandBarData;
  setUserCommand: React.Dispatch<React.SetStateAction<CommandBarData>>;
  robotLog: LiveFeedData;
  setRobotLog: React.Dispatch<React.SetStateAction<LiveFeedData>>;
};

function InteractionBody({ userCommand, setUserCommand, robotLog, setRobotLog }:InteractionBodyProps) {

  const [isTextAreaFocus, setIsTextAreaFocus] = useState<boolean>(false);
  /**
   * 0-connection established 1-establishing connection 2-connection timeout 3-waiting for input
   */
  const [refreshConnection, setRefreshConnection] = useState<number>(3);

  const piCameraRef = useRef<PiCamera | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);

  /**
   * For sending movement commands to RPi
   * @param command desired command type and description in json strigified format
   * @returns 
   */
  const sendCommand = (command: string) => {

    if (!isConnected) {
      console.log('Not connected for command sending');
      return;
    }

    if (piCameraRef.current) {
      piCameraRef.current.sendMessage(command);
      console.log(`Sending command: ${command}`)
    }
  };

  return (
    <div className="interaction-body-container flex flex-col p-5 sm:px-10 2xl:px-40">
      <div className="live-camera-feed-container flex flex-row">
        <div className="live-camera-container flex flex-[2.3] border-1 shadow-md rounded-xl">
          <DisplayLiveCamera piCameraRef={piCameraRef} isConnected={isConnected} setIsConnected={setIsConnected}
                             sendCommand={sendCommand} isTextAreaFocus={isTextAreaFocus} refreshConnection={refreshConnection}
                             setRefreshConnection={setRefreshConnection} userCommand={userCommand}/>
        </div>
        <div className="p-3" />
        <div
          className="live-feed-nearest-object-command-bar-container flex flex-col flex-1 
								border-1 shadow-md rounded-xl p-4"
        >
          <DisplayLiveFeed robotLog={robotLog}/>
          <DisplayNearestObject />
          <div className="p-2" />
          <DisplayCommandBar userCommand={userCommand} setUserCommand={setUserCommand} setRobotLog={setRobotLog} 
                             setIsTextAreaFocus={setIsTextAreaFocus} sendCommand={sendCommand}/>
        </div>
      </div>
      <div className="p-3" />
      <div className="connect-disconnect-container">
        <DisplayConnectDisconnect refreshConnection={refreshConnection} setRefreshConnection={setRefreshConnection}/>
      </div>
    </div>
  );
}

interface DisplayLiveCameraProps {
  piCameraRef: React.RefObject<PiCamera | null>;
  isConnected: boolean;
  setIsConnected: React.Dispatch<React.SetStateAction<boolean>>;
  sendCommand: (command: string) => void;
  isTextAreaFocus: boolean;
  refreshConnection: number;
  setRefreshConnection: React.Dispatch<React.SetStateAction<number>>;
  userCommand: CommandBarData;
}

function DisplayLiveCamera({ piCameraRef, isConnected, setIsConnected, sendCommand, 
                             isTextAreaFocus, refreshConnection, setRefreshConnection, userCommand }
                             :
                             DisplayLiveCameraProps) {

  const [isLive, setIsLive] = useState<boolean>(false);
  const [responseMessage, setResponseMessage] = useState<string | undefined>();

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (containerRef.current) {
        containerRef.current.requestFullscreen().then(() => {
          setIsFullscreen(true);
        }).catch(err => {
          console.error("Failed to enter fullscreen:", err);
        });
      }
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch(err => {
        console.error("Failed to exit fullscreen:", err);
      });
    }
  };

  const [isPressedW, setIsPressedW] = useState<boolean>(false);
  const [isPressedA, setIsPressedA] = useState<boolean>(false);
  const [isPressedD, setIsPressedD] = useState<boolean>(false);
  const [isPressedS, setIsPressedS] = useState<boolean>(false);
  const [isKeyDown, setIsKeyDown] = useState<boolean>(false);

  const handlePress = (button: number) => {

    // prevent continuous input on key hold
    if (isKeyDown) return;

    switch (button) {
      case 0:
        setIsPressedW(true);
        setIsKeyDown(true);
        console.log("W");
        console.log('Command send attempt: move forward');
        sendCommand('{"type": "movement", "command": "move_forward"}');
        break;
      case 1:
        setIsPressedA(true);
        setIsKeyDown(true);
        console.log("A");
        console.log('Command send attempt: move left');
        sendCommand('{"type": "movement", "command": "move_left"}');
        break;
      case 2:
        setIsPressedD(true);
        setIsKeyDown(true);
        console.log("D");
        console.log('Command send attempt: move right');
        sendCommand('{"type": "movement", "command": "move_right"}');
        break;
      case 3:
        setIsPressedS(true);
        setIsKeyDown(true);
        console.log("S");
        console.log('Command send attempt: move backward');
        sendCommand('{"type": "movement", "command": "move_backward"}');
        break;
      default:
        break;
    }
  }

  const handleRelease = (button: number) => {

    switch (button) {
      case 0:
        setIsPressedW(false);
        setIsKeyDown(false);
        break;
      case 1:
        setIsPressedA(false);
        setIsKeyDown(false);
        break;
      case 2:
        setIsPressedD(false);
        setIsKeyDown(false);
        break;
      case 3:
        setIsPressedS(false);
        setIsKeyDown(false);
        break;
      default:
        break;
    }
  }

  useEffect(() => {

    if (isTextAreaFocus) return;

    const handleKeyDown = (event: KeyboardEvent): void => {

      if (event.key == 'w' || event.key == 'W' && !isKeyDown) {
        handlePress(0);
      }
      if (event.key == 'a' || event.key == 'A' && !isKeyDown) {
        handlePress(1);
      }
      if (event.key == 'd' || event.key == 'D' && !isKeyDown) {
        handlePress(2);
      }
      if (event.key == 's' || event.key == 'S' && !isKeyDown) {
        handlePress(3);
      }
    };

    const handleKeyUp = (event: KeyboardEvent): void => {

      if (event.key == 'w' || event.key == 'W'){
        handleRelease(0);
      }
      if (event.key == 'a' || event.key == 'A'){
        handleRelease(1);
      }
      if (event.key == 'd' || event.key == 'D'){
        handleRelease(2);
      }
      if (event.key == 's' || event.key == 'S'){
        handleRelease(3);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };

  }, [isKeyDown, isTextAreaFocus]);

  return (
    <>
      <div
        ref={containerRef}
        className="live-camera-main-container relative flex w-full h-[600px] flex-col justify-center items-center"
      >
        <div className="video-container absolute w-full bg-black rounded-xl flex justify-center h-full">
          <WebRTC piCameraRef={piCameraRef} isConnected={isConnected} setIsConnected={setIsConnected}
              setIsLive={setIsLive} setResponseMessage={setResponseMessage} refreshConnection={refreshConnection}
              setRefreshConnection={setRefreshConnection}/>
        </div>
        <div
          className={`live-status-container absolute top-[10px] right-[10px] border-1 
                py-3 px-8 rounded-xl text-white
                ${isLive ? "bg-[#D50000]" : "bg-[#2e2e2e]"}`}
        >
          <p>LIVE</p>
        </div>
        <div className="robot-movement-commands-container absolute bottom-[10px] left-[10px] flex-col
                        text-white bg-[#2e2e2e] text-3xl p-2 items-center flex rounded-xl shadow-md">
            <button className={`p-2 border-1 rounded-md w-[50px] hover:bg-white hover:text-black ease-in-out
                              transition duration-100 cursor-pointer shadow-md h-[50px]
                              ${isPressedW ?
                              "scale-95 transform -translate-y-1 bg-white text-black"
                              :
                              "scale-100"}
                              `}
                    onMouseDown={() => handlePress(0)}
                    onMouseUp={() => handleRelease(0)}
                    onMouseLeave={() => handleRelease(0)}>
              W
            </button>
            <div className="left-right-buttons-container flex-row flex">
              <button className={`p-2 border-1 rounded-md w-[50px] hover:bg-white hover:text-black ease-in-out
                                transition duration-100 cursor-pointer shadow-md h-[50px]
                                ${isPressedA ?
                                "scale-95 transform -translate-x-1 bg-white text-black"
                                :
                                "scale-100"}
                                `}
                      onMouseDown={() => handlePress(1)}
                      onMouseUp={() => handleRelease(1)}
                      onMouseLeave={() => handleRelease(1)}>
                A
              </button>
              <div className="w-[50px]"/>
              <button className={`p-2 border-1 rounded-md w-[50px] hover:bg-white hover:text-black ease-in-out
                                transition duration-100 cursor-pointer shadow-md h-[50px]
                                ${isPressedD ?
                                "scale-95 transform translate-x-1 bg-white text-black"
                                :
                                "scale-100"}
                                `}
                      onMouseDown={() => handlePress(2)}
                      onMouseUp={() => handleRelease(2)}
                      onMouseLeave={() => handleRelease(2)}>
                D
              </button>
            </div>
            <button className={`p-2 border-1 rounded-md w-[50px] hover:bg-white hover:text-black ease-in-out
                              transition duration-100 cursor-pointer shadow-md h-[50px]
                              ${isPressedS ?
                              "scale-95 transform translate-y-1 bg-white text-black"
                              :
                              "scale-100"}
                              `}
                    onMouseDown={() => handlePress(3)}
                    onMouseUp={() => handleRelease(3)}
                    onMouseLeave={() => handleRelease(3)}>
              S
            </button>
        </div>

        {isLive ? (
          <>
            <button
              onClick={toggleFullscreen}
              className="absolute bottom-4 right-4 bg-[#D50000] text-white px-4 py-2 rounded shadow-md hover:bg-white hover:text-[#D50000] transition duration-200 ease-in-out cursor-pointer"
            >
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </button>
          </>
        ) : (
          refreshConnection == 1 ? (
            <div className="connection-message-container flex flex z-[1] text-white">
              <p className="text-3xl text-center">Establishing connection...</p>
            </div>
          ) : (
            refreshConnection == 3 ? (
              <div className="connection-message-container flex z-[1] text-white">
                <p className="text-3xl text-center">Press connect to establish connection</p>
              </div>
            ) : (
              <div className="connection-message-container flex z-[1] text-white">
                <p className="text-3xl text-center">Connection timed out. Please try again</p>
              </div>
            )
          )
        )}
      </div>
    </>
  );
}

type DisplayLiveFeedProps = {
  robotLog: LiveFeedData;
};

function DisplayLiveFeed({ robotLog }: DisplayLiveFeedProps) {

  const liveFeedContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {

    if (liveFeedContainerRef.current) {
      liveFeedContainerRef.current.scrollTop = liveFeedContainerRef.current.scrollHeight;
    }
  }, [robotLog]);

  return (
    <>
      <div className="text-xl text-center mb-2">
        <p>Robot Log</p>
      </div>
      <div className="live-feed-main-container flex flex-3 flex-col border-1 rounded-tl-md p-2
                      rounded-tr-md overflow-auto"
           ref={liveFeedContainerRef}>
        <div className="live-feed-text h-[20px]">
          {robotLog.textLog.map((text: string, index: number) => (
            <p key={index}>{text}</p>
          ))}
        </div>
      </div>
    </>
    
  );
}

function DisplayNearestObject() {
  return (
    <div
      className="nearest-object-main-container flex flex-[0.4] border-b border-x rounded-bl-md
						rounded-br-md px-3 items-center justify-center text-xl shadow-md"
    >
      <p>Nearest Object: Coffee table - 2m</p>
    </div>
  );
}

type DisplayCommandBarProps = {
  userCommand: CommandBarData;
  setUserCommand: React.Dispatch<React.SetStateAction<CommandBarData>>;
  setRobotLog: React.Dispatch<React.SetStateAction<LiveFeedData>>;
  setIsTextAreaFocus: React.Dispatch<React.SetStateAction<boolean>>;
  sendCommand: (command: string) => void;
};

function DisplayCommandBar({ userCommand, setUserCommand, setRobotLog, setIsTextAreaFocus, sendCommand }
                            :
                            DisplayCommandBarProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserCommand({
      textCommand: e.target.value,
    });
    // debug
    //console.log(e.target.value);
  };

  const [sendIsPressed, setSendIsPressed] = useState(false);

  // TODO: need to send command here or indicate send is pressed to sender
  const handlePress = () => setSendIsPressed(true);
  const handleRelease = () => setSendIsPressed(false);

  return (
    <div className="command-bar-main-container flex flex-1 border-1 rounded-md relative">
      <textarea
        className="bg-white px-2 w-full rounded-md m-1 p-2"
        name="textCommand"
        value={userCommand.textCommand}
        placeholder="Type your robot commands here"
        onChange={handleChange}
        required
        onFocus={() => {setIsTextAreaFocus(true); console.log("focus true")}}
        onBlur={() => {setIsTextAreaFocus(false); console.log("focus false")}}
      />

      <button className={`absolute right-[4px] bottom-[4px] bg-[#2e2e2e] p-2 px-4 text-white 
                         rounded-md cursor-pointer hover:bg-white hover:text-black border-1
                         transition ease-in-out duration-100 text-md
                         ${sendIsPressed ?
                          "scale-87"
                          :
                          "scale-100"
                         }`}
              onMouseDown={handlePress}
              onMouseUp={handleRelease}
              onMouseLeave={handleRelease}
              onClick={() => {
                setRobotLog((prevLog) => ({
                  ...prevLog,
                  textLog: [...prevLog.textLog, 
                            `${new Date().toLocaleTimeString()} - User Command: ${userCommand.textCommand}`],
                }));
                setUserCommand({
                  textCommand: '',
                });
                sendCommand(`{"type": "instruction", "command": "${userCommand.textCommand}"}`)
              }}>
        Send
      </button>
    </div>
  );
}

interface DisplayConnectDisconnectProps {
  refreshConnection: number;
  setRefreshConnection: React.Dispatch<React.SetStateAction<number>>;
}

function DisplayConnectDisconnect({ refreshConnection, setRefreshConnection } : DisplayConnectDisconnectProps) {
  enum ConnectionStatus {
    Disconnected,
    Connecting,
    Connected
  }

  const connectionColor = ["#fc030b", "#fcb103", "#03fc52"];
  const [currentConnection, setCurrentConnection] = useState<ConnectionStatus>(ConnectionStatus.Disconnected);

  useEffect(() => {

    if (refreshConnection == 3 || refreshConnection == 2){
      setCurrentConnection(ConnectionStatus.Disconnected);
    }
    else if (refreshConnection == 1){
      setCurrentConnection(ConnectionStatus.Connecting);
    }
    else if (refreshConnection == 0){
      setCurrentConnection(ConnectionStatus.Connected);
    }
    else {
      setCurrentConnection(ConnectionStatus.Disconnected);
    }

  }, [refreshConnection])

  return (
    <div className="connect-disconnect-main-container flex relative">
      <div className="connection-strength-container flex flex-row text-xl">
        <p className="whitespace-pre">{`Robot Connection : `}</p>
        <p style={{ color: connectionColor[currentConnection] }}>
          {ConnectionStatus[currentConnection]}
        </p>
      </div>
      <div className="connect-disconnect-btn-container absolute right-0">
        <button className=" border-1 bg-[#00ad2e] text-white
                            p-2 text-xl rounded-md cursor-pointer top-0
                            hover:bg-white hover:text-[#00ad2e] transition
                            duration-200 ease-in-out px-5 shadow-md"
                onClick={() => {
                  setRefreshConnection(1);
                  console.log("Connection refresh button pressed")
                }}>
          Connect
        </button>
        <span className="p-1"/>
        <button className=" border-1 bg-[#D50000] text-white
                            p-2 text-xl rounded-md cursor-pointer top-0
                            hover:bg-white hover:text-[#D50000] transition
                            duration-200 ease-in-out px-5 shadow-md">
          Disconnect
        </button>
      </div>
    </div>
  );
}