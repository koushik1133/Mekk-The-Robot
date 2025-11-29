import asyncio
from typing import Dict
import MotorControl as motor
import ObstaclePrediction as sensor
from Autonomous import autonomousExplore
from Controller import ModeController, MediumController

motor_queue = None
voice_command_queue=None
ipc = None
def setup(ipc_client):
    global ipc, motor_queue, voice_command_queue
    motor_queue = asyncio.Queue()
    voice_command_queue =asyncio.Queue()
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


async def web_handler(msg: Dict, mc: ModeController):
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


# 
# import asyncio
# make all the time.sleep -> await asyncio.sleep()
# Make non atomic functionsm "async"
# import voice_command_queue, voice_handler from CommandHandler 
# First, need to asynchronize the workflow, precisely the function where you call await or async func must also be async 
# await voice_command_queue.put() (must await)
# 
# For threads, use thread from asyncio library do not use "import threading" library to create threads
# ex:
#
# from concurrent.futures import ThreadPoolExecutor
# pool = ThreadPoolExecutor(max_workers=1 maybe upto you but don't exceed 3)
# loop = asyncio.get_running_loop()
#
# loop.set_default_executor(threadpool)
#
#To execute the task on a thread:
# pass None for executor as we will set global default executor as above 
# result = await loop.run_in_executor(None, func_pointer/task (not func call), arguments to the passed func pointer)
#
#   
# example enquing:
# enque command item (dict/json):
# dict = { "type" : "motor", "command" : right|left|back|front}
# dict= { "type" : "find", "command" : "ObjectName"}
# dict = {"type" : "talk", "emotion" : happy|sad|angry|neutral|surprised, "response":"....."}
# await voice_command_queue.put(dict)
#
#In addition I need following Utils:
# 1) async def speak(text:str) -> to make robot respond
# 2) async def getObjectsAt() -> simulate the detection model and should return list of object detected at that spot
# 
#   

async def voice_handler(medc:MediumController):
    while True:
        cmd = await voice_command_queue.get()
        