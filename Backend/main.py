import asyncio
from IpcClient import WebRTC
from CommandHandler import setup, handler
import MotorControl as motor
import ObstaclePrediction as sensor
from Controller import ModeController, MediumController
from concurrent.futures import ThreadPoolExecutor

async def main():
    loop = asyncio.get_running_loop()

    # executor for threaded code, change workers to 3 if necessary
    executor = ThreadPoolExecutor(max_workers=2)
    loop.set_default_executor(executor)

  
    #To ensure all modules use one instance (Singleton Pattern)
    ipc = WebRTC("/tmp/pi-webrtc-ipc.sock")
    mc = ModeController()
    medc= MediumController()

    # Start connection
    await ipc.connect()
    print("IPC connected!")

    #handler setup
    setup(ipc)

    motor.intialSetUp()
    motor.setup()
    await sensor.setup()

    await mc.set_mode(ipc, "manual")
    print(f"Current Mode: Manual")
    await asyncio.sleep(0.2)



    try:
        tasks = [
            asyncio.create_task(ipc.reciever(mc,medc))
        ]
        await asyncio.gather(*tasks)


    except KeyboardInterrupt:
        print("Stopping robot...")
    finally:
        motor.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
