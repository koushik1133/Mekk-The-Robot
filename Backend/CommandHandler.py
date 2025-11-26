import asyncio
from typing import Dict
import MotorControl as motor
import ObstaclePrediction as sensor
from AutonomousRandom import autonomousExplore
from IpcClient import ipc
from enum import Enum


# {
#     type: motor
#     command: left|right|front|back
# }
# {
#     type: mode
#     command: autonomous|manual
# }


class Mode(Enum):
    AutoExplore = "autonomous"
    Manual = "manual"

motor_queue = None
mode_queue= None
current_mode=None

def setup():
    global motor_queue, mode_queue, current_mode
    motor_queue = asyncio.Queue()
    mode_queue = asyncio.Queue()
    current_mode = Mode.Manual
    
async def motor_processor():
    while True:
        cmd = await motor_queue.get()
        if current_mode != Mode.Manual:
            continue

        direction = cmd.get("command")
        print(f"Executing motor command: {direction}")

        if direction == "front":
            motor.move_forward()
        elif direction == "back":
            motor.move_backward()
        elif direction == "left":
            motor.move_left()
        elif direction == "right":
            motor.move_right()
        else:
            motor.stop()

        await asyncio.sleep(0.3)
        motor.stop()

async def mode_processor():
    global current_mode
    while True:
        cmd = await mode_queue.get()
        requested_mode = cmd.get("command")
        print(f"Switching mode to: {requested_mode}")

        # Clear motor queue when mode changes
        while not motor_queue.empty():
            motor_queue.get_nowait()

        current_mode = requested_mode

        if current_mode == "autonomous":
            # Run autonomous loop until mode changes
            while current_mode == "autonomous":
                await autonomousExplore()
                await asyncio.sleep(0.1) 

async def handler(msg: Dict):
        cmd_type = msg.get("type")

        if cmd_type == "motor":
            await motor_queue.put(msg)
        elif cmd_type == "mode":
            await mode_queue.put(msg)
        else:
            print("Unknown command:", msg)