#!/usr/bin/env python3
import cv2
import numpy as np
import time
import random
from threading import Lock

# ---- Utility functions ----
def lerp(a, b, t): return a + (b - a) * t
def clamp(x, mi, ma): return max(mi, min(ma, x))

# ---- Emotions ----
EMOTIONS = {
    'neutral': {'eye_openness': 0.85, 'eyebrow_raise': 0.0, 'pupil_x': 0.0, 'pupil_y': 0.0},
    'happy': {'eye_openness': 0.6, 'eyebrow_raise': -0.3, 'pupil_x': 0.0, 'pupil_y': 0.1},
    'sad': {'eye_openness': 0.6, 'eyebrow_raise': 0.4, 'pupil_x': 0.0, 'pupil_y': 0.2},
    'surprised': {'eye_openness': 1.0, 'eyebrow_raise': 0.9, 'pupil_x': 0.0, 'pupil_y': -0.2},
    'angry': {'eye_openness': 0.65, 'eyebrow_raise': -0.8, 'pupil_x': 0.0, 'pupil_y': 0.1},
}
EMOTION_LIST = ['neutral', 'happy', 'sad', 'surprised', 'angry']

# ---- Renderer ----
class RobotRenderer:
    def __init__(self, w=800, h=600):
        self.w, self.h, self.cx, self.cy = w, h, w//2, h//2
        self.hr = int(0.38 * min(w, h))

    def render(self, p):
        c = np.zeros((self.h, self.w, 3), np.uint8)
        # Gradient background
        for i in range(self.h):
            ratio = i / self.h
            b = int(245 - ratio * 20)
            g = int(235 - ratio * 25)
            r = int(255 - ratio * 30)
            c[i, :] = (b, g, r)
        # Face circle
        face_color = (210, 215, 235)
        cv2.circle(c, (self.cx, self.cy), self.hr, face_color, -1)
        cv2.circle(c, (self.cx, self.cy), self.hr, (180, 190, 210), 2)
        # Eyes
        ey = int(self.cy - self.hr*0.15)
        ex_off = int(self.hr*0.4)
        ew, eh_base = int(self.hr*0.35), int(self.hr*0.26)
        eh = int(eh_base * clamp(p['eye_openness'], 0.05, 1.0))
        for xd in [-1,1]:
            ex = self.cx + int(xd*ex_off)
            cv2.ellipse(c,(ex,ey+2),(ew+3,eh+3),0,0,360,(160,170,190),-1)
            cv2.ellipse(c,(ex,ey),(ew,eh),0,0,360,(255,255,255),-1)
            cv2.ellipse(c,(ex,ey),(ew,eh),0,0,360,(200,205,220),2)
            pr = int(ew*0.38)
            px = ex + int(p['pupil_x']*(ew-pr-5))
            py = ey + int(p['pupil_y']*(eh-pr-3))
            cv2.circle(c,(px,py),pr,(200,140,80),-1)
            cv2.circle(c,(px,py),int(pr*0.75),(180,120,60),-1)
            cv2.circle(c,(px,py),int(pr*0.45),(20,20,25),-1)
            cv2.circle(c,(px-pr//3,py-pr//3),int(pr*0.25),(255,255,255),-1)
            cv2.circle(c,(px+pr//4,py-pr//5),int(pr*0.12),(240,245,250),-1)
        # Eyebrows
        by_base = int(self.cy - self.hr*0.38)
        bx_off = int(self.hr*0.45)
        bw = int(self.hr*0.38)
        by_off = int(-p['eyebrow_raise']*30)
        for xd in [-1,1]:
            bx = self.cx + int(xd*bx_off)
            by = by_base + by_off
            ang = -p['eyebrow_raise']*15*xd
            x1,x2 = bx-bw//2, bx+bw//2
            y1,y2 = by+int(ang), by-int(ang)
            for thickness in range(12,0,-2):
                color_val=50+(12-thickness)*8
                cv2.line(c,(x1,y1),(x2,y2),(color_val,color_val+5,color_val+10),thickness)
        # Mouth
        mx,my=self.cx,int(self.cy+self.hr*0.32)
        mouth_radius_w=int(self.hr*0.38)
        mouth_radius_h=int(self.hr*0.28*p['mouth_open'])
        if p['mouth_open']>0.15:
            cv2.ellipse(c,(mx,my),(mouth_radius_w,mouth_radius_h),0,0,180,(40,35,40),-1)
        else:
            pts=[]
            for i in range(30):
                t=i/29
                x=int(mx-mouth_radius_w+mouth_radius_w*2*t)
                y=int(my+3*np.sin(t*np.pi))
                pts.append((x,y))
            pts=np.array(pts,np.int32)
            cv2.polylines(c,[pts],False,(100,70,90),6)
            cv2.polylines(c,[pts],False,(130,90,110),3)
        return c

# ---- Talking animation ----
class TalkingPattern:
    def __init__(self): self.reset()
    def reset(self):
        self.syllables,self.current_syllable,self.syllable_timer=[],0,0
        self.generate_phrase()
    def generate_phrase(self):
        for _ in range(random.randint(3,8)):
            duration,openness=random.uniform(0.15,0.4),random.uniform(0.3,0.9)
            self.syllables.append({'duration':duration,'openness':openness})
        self.syllables.append({'duration':random.uniform(0.4,1.0),'openness':0.0})
    def get_mouth_openness(self,dt):
        if self.current_syllable>=len(self.syllables): self.reset(); return 0.0
        s=self.syllables[self.current_syllable]; self.syllable_timer+=dt
        if self.syllable_timer>=s['duration']:
            self.syllable_timer=0; self.current_syllable+=1
            if self.current_syllable>=len(self.syllables): return 0.0
            s=self.syllables[self.current_syllable]
        p=self.syllable_timer/s['duration']
        return s['openness']*(p*2) if p<0.5 else s['openness']*(2-p*2)

# ---- Robot Face Controller ----
class RobotFace:
    def __init__(self):
        self.renderer = RobotRenderer()
        self.talking = TalkingPattern()
        self.params = {'eye_openness':0.85,'eyebrow_raise':0.0,'pupil_x':0.0,'pupil_y':0.0,'mouth_open':0.0}
        self.current_emotion = 'neutral'
        self.lock = Lock()
        self.blink_timer=time.time(); self.blink_state='open'; self.blink_progress=0.0
        self.target_eye_openness=0.85
        self.last_time=time.time()
        cv2.namedWindow("Robot Face", cv2.WINDOW_NORMAL)

    # External call to set emotion
    def update_emotion(self, emotion_number:int):
        if 1 <= emotion_number <= 5:
            with self.lock:
                self.current_emotion = EMOTION_LIST[emotion_number-1]
                self.talking.reset()

    # Run in main loop
    def run(self):
        while True:
            if not self.run_step(): break
        cv2.destroyAllWindows()

    # Single-step non-blocking frame update
    def run_step(self):
        dt = time.time() - self.last_time
        self.last_time = time.time()

        with self.lock:
            e = EMOTIONS[self.current_emotion]
            self.target_eye_openness = e['eye_openness']
            self.params['eyebrow_raise'] = e['eyebrow_raise']
            self.params['pupil_x'] = e['pupil_x']
            self.params['pupil_y'] = e['pupil_y']
            self.params['mouth_open'] = self.talking.get_mouth_openness(dt)

        # Blinking
        if self.blink_state=='open':
            self.params['eye_openness']=self.target_eye_openness
            if time.time()-self.blink_timer>random.uniform(4,7):
                self.blink_state='closing'; self.blink_progress=0.0
        elif self.blink_state=='closing':
            self.blink_progress+=dt*8
            if self.blink_progress>=1.0: self.blink_state='closed'; self.blink_progress=0.0
            ease=1-(1-self.blink_progress)**3
            self.params['eye_openness']=lerp(self.target_eye_openness,0.05,ease)
        elif self.blink_state=='closed':
            self.params['eye_openness']=0.05
            self.blink_progress+=dt*10
            if self.blink_progress>=0.1: self.blink_state='opening'; self.blink_progress=0.0
        elif self.blink_state=='opening':
            self.blink_progress+=dt*6
            if self.blink_progress>=1.0: self.blink_state='open'; self.blink_timer=time.time(); self.blink_progress=0.0
            ease=self.blink_progress**2
            self.params['eye_openness']=lerp(0.05,self.target_eye_openness,ease)

        cv2.imshow("Robot Face", self.renderer.render(self.params))
        key = cv2.waitKey(1)
        if key == 27:  # ESC
            cv2.destroyAllWindows()
            return False
        return True

# ---- Test run ----
if __name__=="__main__":
    face = RobotFace()
    face.run()
