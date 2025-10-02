from gpiozero import DistanceSensor

# GPIO pins  TBD
TRIG = 00
ECHO = 00


# pipeline for ultrsonic sensors; max_distance=2.0 (in meters)
sensor = DistanceSensor(echo=ECHO, trigger=TRIG, max_distance=2.0)  


THRESHOLD = 0.20  # 20 cm safety distance

def checkObstacle() -> bool:
    while True:
        dist = sensor.distance * 100  # converts to cm
        print(f"Distance: {dist:.1f} cm")

        if dist < THRESHOLD * 100:   
            print("Obstacle detected! Stopping motor.")
            return True
           
        else:
            print("Path is clear")
            return False



