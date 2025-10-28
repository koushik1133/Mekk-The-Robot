import RPi.GPIO as GPIO
import time

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

sensors = {
    "front": {"TRIG": 14, "ECHO": 15},
    "back": {"TRIG": 10, "ECHO": 9},
    "left": {"TRIG": 5, "ECHO": 6},
    "right": {"TRIG": 16, "ECHO": 26},
}

for s in sensors.values():
    GPIO.setup(s["TRIG"], GPIO.OUT)
    GPIO.setup(s["ECHO"], GPIO.IN)
    GPIO.output(s["TRIG"], False)

time.sleep(2)

def measure_distance(TRIG, ECHO):
    GPIO.output(TRIG, True)
    time.sleep(0.00001)
    GPIO.output(TRIG, False)

    pulse_start = time.time()
    timeout_start = time.time()
    while GPIO.input(ECHO) == 0:
        pulse_start = time.time()
        if time.time() - timeout_start > 0.02:
            return None

    pulse_end = time.time()
    timeout_start = time.time()
    while GPIO.input(ECHO) == 1:
        pulse_end = time.time()
        if time.time() - timeout_start > 0.02:
            return None

    pulse_duration = pulse_end - pulse_start
    distance = pulse_duration * 17150  # cm
    return round(distance, 2)

def get_all_distances():
    distances = {}
    for name, pins in sensors.items():
        dist = measure_distance(pins["TRIG"], pins["ECHO"])
        distances[name] = dist if dist is not None else -1
        time.sleep(0.05)
    return distances


# Test
# try:
#     while True:
#         for direction, pins in sensors.items():
#             dist = measure_distance(pins["TRIG"], pins["ECHO"])
#             if dist is not None:
#                 distances[direction] = dist
#                 print(f"{direction.capitalize()} Distance: {dist} cm")
#             else:
#                 print(f"{direction.capitalize()} Distance: Timeout or No Reading")
#             time.sleep(0.1)  # short pause between sensors

#         # Optional: print all distances together
#         print(f"All Distances: {distances}\n")
#         #time.sleep(0.5)  # small delay before repeating

# except KeyboardInterrupt:
#     print("\nMeasurement stopped by user.")

# finally:
#     GPIO.cleanup()