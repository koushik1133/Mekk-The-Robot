import asyncio
from IpcClient import ipc
from CommandHandler import setup,motor_processor, mode_processor, handler
import MotorControl as motor
import ObstaclePrediction as sensor

async def main():
    # Start connection
    await ipc.connect()
    print("IPC connected!")

    #handler setup
    setup(ipc)

    motor.intialSetUp()
    motor.setup()
    await sensor.setup()
  
    try:
        tasks = [
            asyncio.create_task(motor_processor()),
            asyncio.create_task(mode_processor()),
            asyncio.create_task(ipc.reciever())
        ]
        await asyncio.gather(*tasks)
    except KeyboardInterrupt:
        print("Stopping robot...")
    finally:
        motor.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
