import asyncio


async def run_webrtc_script():
    #Ensuring the bash file is in same directory
    proc = await asyncio.create_subprocess_exec(
        "/bin/bash", "run-webrtc.sh",
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE
    )

    while True:
        line = await proc.stdout.readline()
        if not line:
            continue

        decoded = line.decode().rstrip()
        print("WebRTC:", decoded)
        break

    return proc

async def stream_webrtc_process(proc):
    while True:
        line = await proc.stdout.readline()
        if not line:
            break
        print("WebRTC:", line.decode().rstrip())
