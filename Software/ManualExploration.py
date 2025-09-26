from gpiozero import Motor
import curses 


# GPIO pins need to be determined used 0 as default
front_left = Motor(forward=0, backward=0, pwm=True)
front_right = Motor(forward=0, backward=0, pwm=True)
back_left = Motor(forward=0, backward=0, pwm=True)
back_right = Motor(forward=0, backward=0, pwm=True)

speed = 0.6

def stop():
    front_left.stop()
    front_right.stop()
    back_left.stop()
    back_right.stop()

def move_forward():
    front_left.forward(speed)
    front_right.forward(speed)
    back_left.forward(speed)
    back_right.forward(speed)

def move_backward():
    front_left.backward(speed)
    front_right.backward(speed)
    back_left.backward(speed)
    back_right.backward(speed)

def move_left():
    front_left.backward(speed)
    back_left.backward(speed)
    front_right.forward(speed)
    back_right.forward(speed)

def move_right():
    front_left.forward(speed)
    back_left.forward(speed)
    front_right.backward(speed)
    back_right.backward(speed)

# Keyboard listener
def on_press(key):
    try:
        if key.char == 'f':
            move_forward()
        elif key.char == 'b':
            move_backward()
        elif key.char == 'l':
            move_left()
        elif key.char == 'r':
            move_right()
        elif key.char == 'q':
            stop()
    except AttributeError:
        print("selct from the available commands (f/b/l/r/q)")

def main(stdscr):
    curses.cbreak()
    stdscr.nodelay(True)
    stdscr.addstr(0, 0, "Use f/b/l/r to move, q to quit.")

    while True:
        key = stdscr.getch()
        on_press(key=key)

curses.wrapper(main)

