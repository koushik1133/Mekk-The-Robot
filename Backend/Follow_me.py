import asyncio
import time
import MotorControl as motor
import ObstaclePrediction as sensor
from obj_detection_k import object_track

# Configuration
TARGET = "person"
SAFE_DISTANCE = 40  # cm - minimum safe distance from person
DISTANCE_TOLERANCE = 10  # cm - tolerance range for safe distance
SIGNIFICANT_TURN_THRESHOLD = 100  # pixels - minimum offset to trigger turn

class RecurringPattern:
    """Detects if robot is stuck in a recurring movement pattern"""
    def __init__(self):       
        self.q = asyncio.Queue(maxsize=4)
    
    async def add_movement(self, binary):       
        if self.q.full():
            await self.q.get()
        await self.q.put(binary)
    
    def is_recurring(self):
        if self.q.qsize() == 4:
            items = list(self.q._queue)
            mov1, mov2, mov3, mov4 = items
            if ((mov1 + mov2 == 1) and (mov3 + mov4 == 1) and 
                mov1 == mov3 and mov2 == mov4):
                while not self.q.empty():
                    try:
                        self.q.get_nowait()
                    except:
                        break
                return True
        return False


async def follow_person():
    """
    Main follow-me logic using:
    - Ultrasonic sensors for distance measurement
    - Camera for person direction detection
    """
    print("Initializing robot for person following...")
    motor.initialSetUp()
    motor.setup()
    await sensor.setup()
    
    pattern = RecurringPattern()
    lost_count = 0
    MAX_LOST_FRAMES = 10
    
    print(f"Following '{TARGET}' - Safe distance: {SAFE_DISTANCE}cm")
    print("Robot ready. Starting person tracking...\n")
    
    try:
        while True:
            # Get person direction from camera
            direction, _ = object_track(TARGET)
            
            # Get distances from ultrasonic sensors
            distances = await sensor.get_all_distances()
            front_distance = distances["front"]
            left_distance = distances["left"]
            right_distance = distances["right"]
            back_distance = distances["back"]
            
            print(f"Distances - Front: {front_distance}cm, Left: {left_distance}cm, Right: {right_distance}cm")
            
            # Person not detected
            if direction is None:
                lost_count += 1
                print(f"Person not visible ({lost_count}/{MAX_LOST_FRAMES})")
                
                if lost_count >= MAX_LOST_FRAMES:
                    print("Person lost. Stopping and searching...")
                    motor.stop()
                    await asyncio.sleep(0.5)
                    
                    # Slow rotation to search for person
                    motor.move_right()
                    await asyncio.sleep(0.3)
                    motor.stop()
                    lost_count = 0
                else:
                    motor.stop()
                
                await asyncio.sleep(0.2)
                continue
            
            # Person detected - reset lost counter
            lost_count = 0
            
            # Check if stuck in pattern
            if pattern.is_recurring():
                print("Robot stuck in pattern - breaking free with large turn")
                motor.move_right()
                await asyncio.sleep(1.2)
                motor.stop()
                await asyncio.sleep(0.3)
                continue
            
            # Emergency stop if too close
            if front_distance != -1 and front_distance < 30:
                print("EMERGENCY: Too close! Backing up...")
                motor.move_backward()
                await asyncio.sleep(0.5)
                motor.stop()
                await pattern.add_movement(2)
                await asyncio.sleep(0.3)
                continue
            
            # Main decision logic based on direction and distance
            print(f"Person detected: {direction} | Front distance: {front_distance}cm")
            
            # Person is to the LEFT
            if direction == "left":
                # Check if turn is significant enough
                print("Person on LEFT - turning left")
                motor.move_left()
                await asyncio.sleep(0.6)
                motor.stop()
                await pattern.add_movement(0)
                await asyncio.sleep(0.05)
            
            # Person is to the RIGHT
            elif direction == "right":
                print("Person on RIGHT - turning right")
                motor.move_right()
                await asyncio.sleep(0.6)
                motor.stop()
                await pattern.add_movement(1)
                await asyncio.sleep(0.05)
            
            # Person is CENTERED
            else:
                print("Person CENTERED - adjusting distance")
                
                # Person too far - move forward
                if front_distance == -1 or front_distance > (SAFE_DISTANCE + DISTANCE_TOLERANCE):
                    print(f"Moving FORWARD - distance: {front_distance}cm (target: {SAFE_DISTANCE}cm)")
                    motor.move_forward()
                    await asyncio.sleep(0.5)
                    motor.stop()
                    await pattern.add_movement(-1)
                
                # Person too close - move backward
                elif front_distance < (SAFE_DISTANCE - DISTANCE_TOLERANCE):
                    print(f"Moving BACKWARD - distance: {front_distance}cm (target: {SAFE_DISTANCE}cm)")
                    motor.move_backward()
                    await asyncio.sleep(0.5)
                    motor.stop()
                    await pattern.add_movement(2)
                
                # Person at safe distance - stay put
                else:
                    print(f"MAINTAINING POSITION - distance: {front_distance}cm (safe zone)")
                    motor.stop()
                    await pattern.add_movement(-1)
                
                await asyncio.sleep(0.05)
            
            # Small delay between iterations
            await asyncio.sleep(0.05)
    
    except KeyboardInterrupt:
        print("\n\nStopping person following...")
    
    finally:
        motor.stop()
        motor.cleanup()
        print("Robot stopped. Clean exit.")


if __name__ == "__main__":
    asyncio.run(follow_person())