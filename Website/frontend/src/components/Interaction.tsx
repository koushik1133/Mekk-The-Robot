import React, { useState, useRef, useEffect } from "react";
import SRLogo from '../assets/logo/SimpleRobotLogo.svg';
import { useNavigate, useLocation } from "react-router-dom";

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
      "11:39 a.m. - Moving forward on command",
      "11:40 a.m. - Observing boxes",
      "11:41 a.m. - Turning left on command",
      "11:42 a.m. - Observing coffee table",
      "11:43 a.m. - Moving right on command",
      "11:44 a.m. - Adjusting position to avoid obstruction",
      "11:45 a.m. - Scanning the area for obstacles",
      "11:46 a.m. - Analyzing chair placement",
      "11:47 a.m. - Turning around to face the wall",
      "11:48 a.m. - Checking for object movement in the area",
      "11:49 a.m. - Moving forward 2 meters",
      "11:50 a.m. - Adjusting sensor angle",
      "11:51 a.m. - Performing environment scan",
      "11:52 a.m. - Confirming path is clear",
      "11:53 a.m. - Moving left towards corner",
      "11:54 a.m. - Turning 90 degrees to the right",
      "11:55 a.m. - Stopping to analyze surrounding objects",
      "11:56 a.m. - Starting slow movement for careful observation",
      "11:57 a.m. - Running diagnostics on the wheel motors",
      "11:58 a.m. - Checking for changes in floor texture",
      "11:59 a.m. - Communicating with central system for updates",
      "12:00 p.m. - Preparing for task switch",
      "12:01 p.m. - Scanning for new task instructions",
      "12:02 p.m. - Adjusting speed for upcoming turn",
      "12:03 p.m. - Navigating towards new destination",
      "12:04 p.m. - Confirming movement accuracy",
      "12:05 p.m. - Beginning high-speed traversal",
      "12:06 p.m. - Monitoring surrounding environment closely",
      "12:07 p.m. - Preparing for emergency stop protocol",
      "12:08 p.m. - Locating nearest obstacle",
      "12:09 p.m. - Recalculating route based on new input",
      "12:10 p.m. - Preparing for precision turn",
      "12:11 p.m. - Activating motion sensors",
      "12:12 p.m. - Performing quick scan for unexpected hazards",
      "12:13 p.m. - Completing task A, moving to task B",
      "12:14 p.m. - Confirming task completion and proceeding to next step",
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

type InteractionBodyProps = {
  userCommand: CommandBarData;
  setUserCommand: React.Dispatch<React.SetStateAction<CommandBarData>>;
  robotLog: LiveFeedData;
  setRobotLog: React.Dispatch<React.SetStateAction<LiveFeedData>>;
};

function InteractionBody({ userCommand, setUserCommand, robotLog, setRobotLog }: InteractionBodyProps) {
  return (
    <div className="interaction-body-container flex flex-col p-5 sm:px-10 2xl:px-40">
      <div className="live-camera-feed-container flex flex-row">
        <div className="live-camera-container flex flex-[2.3] border-1 shadow-md rounded-xl">
          <DisplayLiveCamera />
        </div>
        <div className="p-3" />
        <div
          className="live-feed-nearest-object-command-bar-container flex flex-col flex-1 
								border-1 shadow-md rounded-xl p-4"
        >
          <DisplayLiveFeed robotLog={robotLog}/>
          <DisplayNearestObject />
          <div className="p-2" />
          <DisplayCommandBar userCommand={userCommand} setUserCommand={setUserCommand} setRobotLog={setRobotLog} />
        </div>
      </div>
      <div className="p-3" />
      <div className="connect-disconnect-container">
        <DisplayConnectDisconnect />
      </div>
    </div>
  );
}

function DisplayLiveCamera() {

  const liveStatus = false; // For demo, set to true to show the button and live indicator
  const streamUrl = "http://raspberrypi.local:8889";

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
        // TODO: send asynchronous request to backend/robot on movement key pressed
        break;
      case 1:
        setIsPressedA(true);
        setIsKeyDown(true);
        console.log("A");
        break;
      case 2:
        setIsPressedD(true);
        setIsKeyDown(true);
        console.log("D");
        break;
      case 3:
        setIsPressedS(true);
        setIsKeyDown(true);
        console.log("S");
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

  }, [isKeyDown]);

  return (
    <div
      ref={containerRef}
      className="live-camera-main-container relative flex w-full h-[600px] flex-col justify-center items-center"
    >
      <div
        className={`live-status-container absolute top-[10px] right-[10px] border-1 
							py-3 px-8 rounded-xl text-white
							${liveStatus ? "bg-[#D50000]" : "bg-[#2e2e2e]"}`}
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

      {liveStatus ? (
        <>
          <iframe
            src={streamUrl}
            width="100%"
            height="600px"
            frameBorder="0"
            title="Live Camera Stream"
            className="rounded-xl"
            allowFullScreen
          />
          <button
            onClick={toggleFullscreen}
            className="absolute bottom-4 right-4 bg-[#D50000] text-white px-4 py-2 rounded shadow-md hover:bg-white hover:text-[#D50000] transition duration-200 ease-in-out cursor-pointer"
          >
            {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          </button>
        </>
      ) : (
        <div className="connection-message-container flex">
          <p className="text-3xl text-center">Cannot Establish Camera Connection</p>
        </div>
      )}
    </div>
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
};

function DisplayCommandBar({ userCommand, setUserCommand, setRobotLog }: DisplayCommandBarProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserCommand({
      textCommand: e.target.value,
    });
    // debug
    console.log(e.target.value);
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
              }}>
        Send
      </button>
    </div>
  );
}

function DisplayConnectDisconnect() {
  enum ConnectionStrength {
    Weak,
    Moderate,
    Strong,
  }

  const connectionColor = ["#fc030b", "#fcb103", "#03fc52"];

  const currentConnection: number = ConnectionStrength.Strong;

  return (
    <div className="connect-disconnect-main-container flex relative">
      <div className="connection-strength-container flex flex-row text-xl">
        <p className="whitespace-pre">{`Connection : `}</p>
        <p style={{ color: connectionColor[currentConnection] }}>
          {ConnectionStrength[currentConnection]}
        </p>
      </div>
      <button
        className="absolute right-0 border-1 bg-[#D50000] text-white
							   p-2 text-xl rounded-md cursor-pointer top-0
							   hover:bg-white hover:text-[#D50000] transition
							   duration-200 ease-in-out px-5 shadow-md"
      >
        Disconnect
      </button>
    </div>
  );
}