from gpiozero import Motor
from pynput import keyboard


# GPIO pins need to be determined used 0 as default
front_left = Motor(forward=0, backward=0)
front_right = Motor(forward=0, backward=0)
back_left = Motor(forward=0, backward=0)
back_right = Motor(forward=0, backward=0)

speed = 1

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
    except AttributeError:
        pass

def on_release(key):
    stop()
    if key == keyboard.Key.esc:
        pass

with keyboard.Listener(on_press=on_press, on_release=on_release) as listener:
    print("Use f/b/r/l to move, ESC to quit.")
    listener.join()
