import asyncio
from enum import Enum

class Mode(Enum):
    AutoExplore = "autonomous"
    Manual = "manual"

class ModeController:
    def _init__(self):
        self.current_mode=None
        self.current_task =None
        self.lock= asyncio.Lock()

    async def set_mode(self,ipc, mode:str, task):
        #To ensure serilized behaviour of mode changes
        async with self.lock:
            if self.current_task and not self.current_task.done():
                #terminates the task
                #it only request the cancellation 
                #the task should have at least on await call init to receive request /the cancellederror object
                self.current_task.cancel()
                try:
                    await self.current_task
                except asyncio.CancelledError:
                    print(f"{self.current_mode} mode cancelled")

                print(f"Switched to {mode} mode")
                await ipc.send({"type":"mode", "command": mode})               

            #switch/set mode
            self.current_mode = mode
            
            self.current_task = asyncio.create_task(task())
