import os
import io
import shutil
import tempfile
import edge_tts
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Antigravity TTS API")

# Enable CORS for local testing if frontend runs separately
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TTSRequest(BaseModel):
    text: str
    voice: str
    rate: str = "+0%"
    pitch: str = "+0Hz"
    volume: str = "+0%"

def convert_to_wav(input_path: str) -> str:
    from pydub import AudioSegment
    output_path = input_path + ".wav"
    audio = AudioSegment.from_file(input_path)
    audio.export(output_path, format="wav")
    return output_path

def transcribe_audio_file(file_path: str) -> str:
    import speech_recognition as sr
    r = sr.Recognizer()
    
    is_wav = file_path.lower().endswith(".wav")
    wav_path = file_path
    
    if not is_wav:
        try:
            wav_path = convert_to_wav(file_path)
        except Exception as e:
            raise Exception(
                "Không thể giải mã tệp âm thanh. Vui lòng cài đặt ffmpeg trên hệ thống "
                "hoặc tải lên tệp định dạng .wav trực tiếp. Chi tiết: " + str(e)
            )
            
    try:
        with sr.AudioFile(wav_path) as source:
            audio_data = r.record(source)
            text = r.recognize_google(audio_data, language="vi-VN")
            return text
    except sr.UnknownValueError:
        return "Không thể nhận diện được giọng nói từ âm thanh đầu vào."
    except sr.RequestError as e:
        raise Exception(f"Lỗi dịch vụ Google Speech: {str(e)}")

@app.get("/api/voices")
async def get_voices():
    try:
        voices = await edge_tts.list_voices()
        formatted_voices = []
        for voice in voices:
            formatted_voices.append({
                "name": voice.get("Name", ""),
                "short_name": voice.get("ShortName", ""),
                "gender": voice.get("Gender", "Female"),
                "locale": voice.get("Locale", "en-US"),
                "friendly_name": voice.get("FriendlyName", voice.get("ShortName", ""))
            })
        # Sort voices by locale, then by name
        formatted_voices.sort(key=lambda x: (x["locale"], x["friendly_name"]))
        return formatted_voices
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch voices: {str(e)}")

async def generate_speech_stream(text: str, voice: str, rate: str, pitch: str, volume: str):
    # edge-tts Communicate creates an async generator
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        pitch=pitch,
        volume=volume
    )
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            yield chunk["data"]

async def synthesize_speech_helper(text: str, voice: str, rate: str, pitch: str, volume: str):
    if voice.startswith("google-"):
        import anyio
        clean_lang = voice.replace("google-", "")
        
        def run_gtts():
            from gtts import gTTS
            tts = gTTS(text=text, lang=clean_lang, slow=False)
            fp = io.BytesIO()
            tts.write_to_fp(fp)
            fp.seek(0)
            return fp
            
        fp = await anyio.to_thread.run_sync(run_gtts)
        return StreamingResponse(
            fp,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": "attachment; filename=speech.mp3"
            }
        )
    else:
        return StreamingResponse(
            generate_speech_stream(text, voice, rate, pitch, volume),
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": "attachment; filename=speech.mp3"
            }
        )

@app.post("/api/tts")
async def text_to_speech(req: TTSRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    if not req.voice.strip():
        raise HTTPException(status_code=400, detail="Voice must be specified")
    
    try:
        return await synthesize_speech_helper(req.text, req.voice, req.rate, req.pitch, req.volume)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Speech generation failed: {str(e)}")

@app.post("/api/stt")
async def speech_to_text(file: UploadFile = File(...)):
    suffix = os.path.splitext(file.filename)[1]
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    temp_path = temp_file.name
    try:
        shutil.copyfileobj(file.file, temp_file)
        temp_file.close()
        
        text = transcribe_audio_file(temp_path)
        return {"text": text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        try:
            temp_file.close()
        except:
            pass
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except:
                pass
        wav_path = temp_path + ".wav"
        if os.path.exists(wav_path):
            try:
                os.remove(wav_path)
            except:
                pass

@app.post("/api/v2v")
async def voice_to_voice(
    file: UploadFile = File(...),
    voice: str = Form(...),
    rate: str = Form("+0%"),
    pitch: str = Form("+0Hz"),
    volume: str = Form("+0%")
):
    suffix = os.path.splitext(file.filename)[1]
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    temp_path = temp_file.name
    try:
        shutil.copyfileobj(file.file, temp_file)
        temp_file.close()
        
        text = transcribe_audio_file(temp_path)
        if text in ["Không thể nhận diện được giọng nói từ âm thanh đầu vào.", ""]:
            raise Exception("Không tìm thấy chữ trong file âm thanh đầu vào để chuyển đổi.")
            
        return await synthesize_speech_helper(text, voice, rate, pitch, volume)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        try:
            temp_file.close()
        except:
            pass
        if os.path.exists(temp_path):
            try:
                os.remove(temp_path)
            except:
                pass
        wav_path = temp_path + ".wav"
        if os.path.exists(wav_path):
            try:
                os.remove(wav_path)
            except:
                pass


# Mount static frontend files
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

if os.path.exists(FRONTEND_DIR):
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
else:
    # If frontend dir doesn't exist yet, we'll serve a simple message
    @app.get("/")
    async def index_placeholder():
        return {"message": "TTS Backend is running. Frontend directory not found yet."}
