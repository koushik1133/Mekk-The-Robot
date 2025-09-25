from gpiozero import Motor
import curses
from time import sleep
#ENA: 4 ENB: 1
# Combine left motors as one unit
left_motor = Motor(forward=17, backward=27)
# Combine right motors as one unit
right_motor = Motor(forward=23, backward=24)

speed = 1

def stop():
    left_motor.stop()
    right_motor.stop()

def move_forward():
    left_motor.forward(speed)
    right_motor.forward(speed)

def move_backward():
    left_motor.backward(speed)
    right_motor.backward(speed)

def move_left():
    # Left side backward, right side forward = turn left
    left_motor.backward(speed)
    right_motor.forward(speed)

def move_right():
    # Left side forward, right side backward = turn right
    left_motor.forward(speed)
    right_motor.backward(speed)

def main(stdscr):
    curses.cbreak()
    stdscr.nodelay(True)
    stdscr.addstr(0, 0, "Use f/b/l/r to move, q to quit.")

    while True:
        key = stdscr.getch()

        if key == ord('f'):
            move_forward()
            sleep(0.5)
            stop()
        elif key == ord('b'):
            move_backward()
            sleep(0.5)
            stop()
        elif key == ord('l'):
            move_left()
            sleep(0.5)
            stop()
        elif key == ord('r'):
            move_right()
            sleep(0.5)
            stop()
        elif key == ord('q'):
            stop()
            break
        else:
            sleep(0.05)

curses.wrapper(main)
