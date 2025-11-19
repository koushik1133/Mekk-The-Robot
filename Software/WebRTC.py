import asyncio, json 

class WebRTC:
    def __init__(self,socket_path:str):
        self.path=socket_path
        self.reader-None
        self.writer=None

    async def connect(self):
        while True:
            try:
                self.reader, self.writer= await asyncio.open_unix_connection(self.path)
                print("IPC connection Established")
                asyncio.create_task(self.reciever)
                return
            except (ConnectionRefusedError, FileNotFoundError):
                print("Failed, trying again!")
                await asyncio.sleep(1)
    
    async def send(self, obj:json):
        if not self.writer:
            return
        msg=json.dumps(obj) +"\n"
        self.writer.write(msg.encode())
        await self.writer.drain()
        print(f"sent:{msg.strip()}")
    
    async def reciever(self):
        try:
            while True:
                line= await self.reader.readline()
                if not line:
                    print("ipc disconnected")
                    break
                try:
                    msg=json.loads(line.decode())
                    print("received:",msg)

                except json.JSONDecodeError:
                    print("Invalid JSON:",line)
        except Exception as e:
            print("ipc error", e)

#To ensure all modules use one instance (Singleton Pattern)
ipc = WebRTC("/tmp/pi-webrtc-ipc.sock")