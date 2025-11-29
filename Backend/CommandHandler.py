import asyncio
from typing import Dict
import MotorControl as motor
import ObstaclePrediction as sensor
from Autonomous import autonomousExplore
from Backend.Controller import Mode, ModeController


motor_queue = None
ipc = None
def setup(ipc_client):
    global ipc, motor_queue
    motor_queue = asyncio.Queue()
    ipc = ipc_client   


async def drain_queue(q: asyncio.Queue):
    while not q.empty():
        try:
            q.get_nowait()
            q.task_done()
        except asyncio.QueueEmpty:
            break

async def Manual():
    while True:
        cmd = await motor_queue.get()
       
        direction = cmd.get("command")
        print(f"Executing motor command: {direction}")

        if direction == "front":
            motor.move_forward()
            await asyncio.sleep(0.25)
        elif direction == "back":
            motor.move_backward()
            await asyncio.sleep(0.25)
        elif direction == "left":
            motor.move_left()
            await asyncio.sleep(0.7)
        elif direction == "right":
            motor.move_right()
            await asyncio.sleep(0.7)
        else:
            motor.stop()
        
        await ipc.send({"type":"log", "command": "Robot moved "+direction})
        motor.stop()

async def Autonomous():
    while True:
      autonomousExplore()
      await asyncio.sleep(0.1)


async def handler(msg: Dict, mc: ModeController):
        cmd_type = msg.get("type")

        if cmd_type == "motor":
            await motor_queue.put(msg)
        elif cmd_type == "mode":
            cmd = msg.get("command")
            if cmd == "autonomous":
                await mc.set_mode(ipc,cmd,Autonomous)
            elif cmd == "manual":
                await mc.set_mode(ipc,cmd,Manual)
            else:
                print("Unknown Mode requested")
        else:
            print("Unknown command:", msg)