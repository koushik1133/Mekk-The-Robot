import time
import MotorControl as motor
import ObstaclePrediction as sensor

print("Autonomous Exploration Started")

try:
    while True:
        distances = sensor.get_all_distances()
        print(distances)

        front = distances["front"]
        left = distances["left"]
        right = distances["right"]
        back = distances["back"]

        threshold = 50  # cm

        if front != -1 and front < threshold:
            print("Obstacle detected ahead! Avoiding...")
            motor.stop()
            time.sleep(0.2)

            if left > right:
                motor.move_left()
                time.sleep(1.5)
            elif right > left:
                motor.move_right()
                time.sleep(1.5)
            else:
                motor.move_backward()
                time.sleep(0.5)

            motor.stop()

        else:
            print("Path clear, moving forward.")
            motor.move_forward()
            time.sleep(0.3)
            motor.stop()

        time.sleep(0.1)

except KeyboardInterrupt:
    print("\nExploration stopped by user.")
finally:
    motor.cleanup()
