import MotorControl as motor
import ObstaclePrediction as sensor
import asyncio

async def autonomousExplore():
    print("Autonomous Exploration Started")
    motor.intialSetUp()
    motor.setup()
    await sensor.setup()
    
    try:
        while True:
            distances =await sensor.get_all_distances()
            print(distances)

            front = distances["front"]
            left = distances["left"]
            right = distances["right"]
            back = distances["back"]

            threshold = 50  # cm

            if front != -1 and front < threshold:
                motor.stop()
                await asyncio.sleep(0.2)

                if left > right:
                    motor.move_left()
                    await asyncio.sleep(1.5)
                elif right > left:
                    motor.move_right()
                    await asyncio.sleep(1.5)
                else:
                    motor.move_backward()
                    await asyncio.sleep(0.5)

                motor.stop()

            else:
                motor.move_forward()
                await asyncio.sleep(0.3)
                motor.stop()

            await asyncio.sleep(0.1)

    except KeyboardInterrupt:
        print("\nExploration stopped by user.")
    finally:
        motor.cleanup()
