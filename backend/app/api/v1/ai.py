from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import uuid

from app.core.db import get_db
from app.schemas.schemas import AIChatRequest, AIChatResponse
from app.services import ai_service

router = APIRouter()


@router.post("/ai/chat", response_model=AIChatResponse)
def ai_chat(payload: AIChatRequest, db: Session = Depends(get_db)):
    reply = ai_service.chat(db, payload.message)
    return AIChatResponse(reply=reply, conversation_id=payload.conversation_id or str(uuid.uuid4()))
