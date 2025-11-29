import asyncio
from IpcClient import WebRTC
from CommandHandler import setup, Manual
import MotorControl as motor
import ObstaclePrediction as sensor
from Controller import ModeController, MediumController
from concurrent.futures import ThreadPoolExecutor
from ExecUtil import run_webrtc_script, stream_webrtc_process

async def main():
    loop = asyncio.get_running_loop()

    # executor for threaded code, change workers to 3 if necessary
    executor = ThreadPoolExecutor(max_workers=2)
    loop.set_default_executor(executor)

     #To ensure all modules use one instance (Singleton Pattern)
    ipc = WebRTC("/tmp/pi-webrtc-ipc.sock")
    mc = ModeController()
    medc= MediumController()

    #Pi WebRTC 
    proc = await run_webrtc_script()
    webrtc_task = asyncio.create_task(stream_webrtc_process(proc))

    # Start connection
    await ipc.connect()
    print("IPC connected!")

    #handler setup
    setup(ipc)

    motor.initialSetUp()
    motor.setup()
    await sensor.setup()

    await mc.set_mode(ipc, "manual", Manual)
    print(f"Current Mode: Manual")
    await asyncio.sleep(0.2)

    try:
        tasks = [
            asyncio.create_task(ipc.reciever(mc,medc))        
        ]
        await asyncio.gather(webrtc_task, *tasks)


    except KeyboardInterrupt:
        print("Stopping robot...")
    finally:
        motor.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
