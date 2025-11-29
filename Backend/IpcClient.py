import asyncio, json 
from CommandHandler import web_handler 
from Controller import ModeController, MediumController

class WebRTC:
    def __init__(self,socket_path:str):
        self.path=socket_path
        self.reader=None
        self.writer=None
        #To prevent Corruption of text Messages 
        self.send_lock = asyncio.Lock()

    async def connect(self):
        while True:
            try:
                self.reader, self.writer= await asyncio.open_unix_connection(self.path)
                print("IPC connection Established")
                return
            except (ConnectionRefusedError, FileNotFoundError):
                print("Failed, trying again!")
                await asyncio.sleep(1)
    
    async def send(self, obj:json):
        async with self.send_lock:
            if not self.writer:
                return
            msg=json.dumps(obj) +"\n"
            self.writer.write(msg.encode())
            await self.writer.drain()
            print(f"sent:{msg.strip()}")
    
    async def reciever(self, mc:ModeController, medc:MediumController):
        try:
            while True:
                data= await self.reader.read(1024)
                if not data:
                    print("ipc disconnected")
                    break
                try:
                    msg=json.loads(data.decode())
                    print("received:",msg)
                    has_control=await medc.acquire("web")
                    if not has_control:
                        self.send({"type":"log", "command": "Robot busy performing voice command"})
                        continue
                    web_handler(msg, mc)                   

                except json.JSONDecodeError:
                    print("Invalid JSON:",data)
        except Exception as e:
            print("ipc error", e)






# ipc: WebRTC | None = None

# def init_webrtc(path: str):
#     global ipc
#     if ipc is None:
#         ipc = WebRTC(path)
#     return ipc