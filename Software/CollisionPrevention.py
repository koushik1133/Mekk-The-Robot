from gpiozero import DistanceSensor

# GPIO pins  TBD
rightTRIG = 17
rightECHO = 27

# leftTRIG = 00
# leftECHO = 00

# fontTRIG = 00
# frontECHO = 00

# backTRIG = 00
# backECHO = 00

# pipeline for ultrsonic sensors; max_distance= (in meters)
sensor = DistanceSensor(echo=rightECHO, trigger=rightTRIG, max_distance=1.0)  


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



