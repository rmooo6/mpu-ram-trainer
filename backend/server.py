"""MPU Ram Trainer - FastAPI backend.

Bilingual (DE/AR) training app for German MPU preparation.
NO AI. Rule-based evaluation only. No success percentages.
"""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
import secrets
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Any, Dict

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

from evaluation import evaluate_answer, EVALUATION_ELEMENTS, DANGEROUS_PHRASES
from seed_data import CATEGORIES, QUESTIONS

# ---------- Config ----------
JWT_ALG = "HS256"
ACCESS_TTL_MIN = 60 * 24  # 1 day for SPA convenience
REFRESH_TTL_DAYS = 14
BRUTE_FORCE_LIMIT = 5
BRUTE_FORCE_WINDOW_MIN = 15

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")
logger = logging.getLogger("mpu")

mongo_url = os.environ["MONGO_URL"]
db_name = os.environ["DB_NAME"]
client = AsyncIOMotorClient(mongo_url)
db = client[db_name]

app = FastAPI(title="MPU Ram Trainer API")
api = APIRouter(prefix="/api")


# ---------- Helpers ----------
def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def iso(dt: datetime) -> str:
    return dt.isoformat()


def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def jwt_secret() -> str:
    return os.environ["JWT_SECRET"]


def make_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role, "type": "access",
        "exp": now_utc() + timedelta(minutes=ACCESS_TTL_MIN),
    }
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALG)


def make_refresh_token(user_id: str) -> str:
    payload = {"sub": user_id, "type": "refresh",
               "exp": now_utc() + timedelta(days=REFRESH_TTL_DAYS)}
    return jwt.encode(payload, jwt_secret(), algorithm=JWT_ALG)


def set_auth_cookies(response: Response, access: str, refresh: str) -> None:
    response.set_cookie("access_token", access, httponly=True, secure=False,
                        samesite="lax", max_age=ACCESS_TTL_MIN * 60, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=False,
                        samesite="lax", max_age=REFRESH_TTL_DAYS * 86400, path="/")


def _decode(token: str) -> Dict[str, Any]:
    return jwt.decode(token, jwt_secret(), algorithms=[JWT_ALG])


async def get_token_from_request(request: Request) -> Optional[str]:
    tok = request.cookies.get("access_token")
    if not tok:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            tok = auth[7:]
    return tok


async def get_current_user(request: Request) -> Dict[str, Any]:
    token = await get_token_from_request(request)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = _decode(token)
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


async def require_admin(user: Dict[str, Any] = Depends(get_current_user)) -> Dict[str, Any]:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


# ---------- Schemas ----------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: Optional[str] = None
    language: str = "de"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class CaseIn(BaseModel):
    mpu_reason: Optional[str] = "alcohol"
    violations_count: Optional[int] = 0
    violation_dates: Optional[List[str]] = []
    atemalkohol_mg_l: Optional[float] = None
    blutalkohol_promille: Optional[float] = None
    fahrverbot: Optional[bool] = False
    fahrverbot_end_date: Optional[str] = None
    entziehung: Optional[bool] = False
    gutachten_deadline: Optional[str] = None
    mpu_date: Optional[str] = None
    strategy: Optional[str] = "not_decided"  # abstinenz / kontrolliert / not_decided
    notes: Optional[str] = ""


class QuestionIn(BaseModel):
    category_code: str
    question_de: str
    question_ar: str
    difficulty: str = "medium"
    required_elements: List[str] = []
    example_answer_de: str = ""
    example_answer_ar: str = ""
    follow_up_questions: List[str] = []
    active: bool = True


class QuestionPatch(BaseModel):
    category_code: Optional[str] = None
    question_de: Optional[str] = None
    question_ar: Optional[str] = None
    difficulty: Optional[str] = None
    required_elements: Optional[List[str]] = None
    example_answer_de: Optional[str] = None
    example_answer_ar: Optional[str] = None
    follow_up_questions: Optional[List[str]] = None
    active: Optional[bool] = None


class AnswerIn(BaseModel):
    question_id: str
    answer_text: str
    language: str = "de"


class DiaryIn(BaseModel):
    date: str
    alcohol_used: bool = False
    amount: Optional[str] = ""
    situation: Optional[str] = ""
    was_driving: bool = False
    return_method: Optional[str] = ""
    peer_pressure: Optional[str] = ""
    reaction: Optional[str] = ""
    learning: Optional[str] = ""
    followed_plan: bool = True


class PreventionIn(BaseModel):
    rules: List[str] = []
    emergency_contacts: List[Dict[str, str]] = []
    transport_options: List[str] = []
    risk_situations: List[str] = []


class SimulationStartIn(BaseModel):
    count: int = 10
    categories: Optional[List[str]] = None


class SimulationSubmitIn(BaseModel):
    session_id: str
    answers: List[Dict[str, str]]  # [{question_id, answer_text}]
    language: str = "de"


# ---------- Auth endpoints ----------
@api.post("/auth/register")
async def register(payload: RegisterIn, response: Response):
    email = payload.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    doc = {
        "id": user_id,
        "email": email,
        "password_hash": hash_password(payload.password),
        "name": payload.name or email.split("@")[0],
        "language": payload.language,
        "role": "user",
        "created_at": iso(now_utc()),
    }
    await db.users.insert_one(doc)
    access = make_access_token(user_id, email, "user")
    refresh = make_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    return {"id": user_id, "email": email, "name": doc["name"],
            "language": doc["language"], "role": "user", "access_token": access}


@api.post("/auth/login")
async def login(payload: LoginIn, request: Request, response: Response):
    email = payload.email.lower().strip()
    ip = request.client.host if request.client else "unknown"
    ident = f"{ip}:{email}"

    # Brute force check
    attempt = await db.login_attempts.find_one({"identifier": ident}, {"_id": 0})
    if attempt:
        if attempt.get("count", 0) >= BRUTE_FORCE_LIMIT:
            locked_until = datetime.fromisoformat(attempt["locked_until"])
            if locked_until > now_utc():
                raise HTTPException(status_code=429, detail="Too many attempts. Try later.")

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": ident},
            {"$inc": {"count": 1},
             "$set": {"locked_until": iso(now_utc() + timedelta(minutes=BRUTE_FORCE_WINDOW_MIN))}},
            upsert=True,
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await db.login_attempts.delete_one({"identifier": ident})

    access = make_access_token(user["id"], user["email"], user.get("role", "user"))
    refresh = make_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    return {"id": user["id"], "email": user["email"], "name": user.get("name"),
            "language": user.get("language", "de"), "role": user.get("role", "user"),
            "access_token": access}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: Dict[str, Any] = Depends(get_current_user)):
    return user


@api.post("/auth/refresh")
async def refresh_token_ep(request: Request, response: Response):
    tok = request.cookies.get("refresh_token")
    if not tok:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = _decode(tok)
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid refresh token")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = make_access_token(user["id"], user["email"], user.get("role", "user"))
        new_refresh = make_refresh_token(user["id"])
        set_auth_cookies(response, access, new_refresh)
        return {"ok": True, "access_token": access}
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


# ---------- User Profile ----------
@api.patch("/auth/me")
async def update_me(payload: Dict[str, Any], user: Dict[str, Any] = Depends(get_current_user)):
    allowed = {"name", "language"}
    update = {k: v for k, v in payload.items() if k in allowed}
    if update:
        await db.users.update_one({"id": user["id"]}, {"$set": update})
    fresh = await db.users.find_one({"id": user["id"]}, {"_id": 0, "password_hash": 0})
    return fresh


# ---------- Categories ----------
@api.get("/categories")
async def list_categories():
    items = await db.categories.find({}, {"_id": 0}).sort("sort_order", 1).to_list(200)
    return items


# ---------- Questions ----------
@api.get("/questions")
async def list_questions(category: Optional[str] = None, active: bool = True):
    q = {}
    if category:
        q["category_code"] = category
    if active:
        q["active"] = True
    items = await db.questions.find(q, {"_id": 0}).to_list(500)
    return items


@api.get("/questions/{question_id}")
async def get_question(question_id: str):
    item = await db.questions.find_one({"id": question_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Question not found")
    return item


@api.post("/questions", dependencies=[Depends(require_admin)])
async def create_question(payload: QuestionIn):
    qid = str(uuid.uuid4())
    doc = payload.model_dump()
    doc["id"] = qid
    doc["created_at"] = iso(now_utc())
    await db.questions.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api.patch("/questions/{question_id}", dependencies=[Depends(require_admin)])
async def update_question(question_id: str, payload: QuestionPatch):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="Nothing to update")
    res = await db.questions.update_one({"id": question_id}, {"$set": update})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    item = await db.questions.find_one({"id": question_id}, {"_id": 0})
    return item


@api.delete("/questions/{question_id}", dependencies=[Depends(require_admin)])
async def delete_question(question_id: str):
    res = await db.questions.delete_one({"id": question_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Question not found")
    return {"ok": True}


@api.post("/questions/bulk", dependencies=[Depends(require_admin)])
async def bulk_upload_questions(items: List[QuestionIn]):
    created = []
    for it in items:
        doc = it.model_dump()
        doc["id"] = str(uuid.uuid4())
        doc["created_at"] = iso(now_utc())
        await db.questions.insert_one(doc)
        created.append({k: v for k, v in doc.items() if k != "_id"})
    return {"count": len(created), "items": created}


# ---------- Evaluation rules ----------
@api.get("/evaluation/rules")
async def get_evaluation_rules():
    return {
        "elements": [
            {"key": k, "label_de": v["label_de"], "label_ar": v["label_ar"]}
            for k, v in EVALUATION_ELEMENTS.items()
        ],
        "dangerous_phrases_count": len(DANGEROUS_PHRASES),
        "levels": ["weak", "medium", "good", "strong"],
        "disclaimer_de": "Diese App dient nur zur Vorbereitung und zum Training. Sie garantiert keinen Erfolg bei der MPU, gibt keine Erfolgsquote an und ersetzt keine rechtliche, medizinische oder psychologische Beratung. Alle Bewertungen sind nur Trainingshinweise.",
        "disclaimer_ar": "هذا التطبيق مخصص للتدريب والتحضير فقط. لا يضمن النجاح في MPU، ولا يعطي نسبة نجاح، ولا يُعتبر استشارة قانونية أو طبية أو نفسية. التقييمات تدريبية فقط، والقرار النهائي يعود للجهات الرسمية المختصة.",
    }


# ---------- Answers ----------
@api.post("/answers/evaluate")
async def evaluate_only(payload: AnswerIn):
    """Public preview: evaluate without saving (guest mode)."""
    result = evaluate_answer(payload.answer_text, payload.language)
    return result


@api.post("/answers")
async def save_answer(payload: AnswerIn, user: Dict[str, Any] = Depends(get_current_user)):
    q = await db.questions.find_one({"id": payload.question_id}, {"_id": 0})
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
    result = evaluate_answer(payload.answer_text, payload.language)
    doc = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "question_id": payload.question_id,
        "answer_text": payload.answer_text,
        "language": payload.language,
        "level_training": result["level"],
        "elements_found": result["elements_found"],
        "elements_missing": result["elements_missing"],
        "dangerous_phrases_used": result["dangerous_phrases_used"],
        "warnings": result["warnings"],
        "improvement_tips": result["improvement_tips"],
        "char_count": result["char_count"],
        "created_at": iso(now_utc()),
    }
    await db.answers.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api.get("/answers")
async def my_answers(user: Dict[str, Any] = Depends(get_current_user),
                     question_id: Optional[str] = None, limit: int = 100):
    q = {"user_id": user["id"]}
    if question_id:
        q["question_id"] = question_id
    items = await db.answers.find(q, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return items


# ---------- Case ----------
@api.get("/cases/me")
async def get_my_case(user: Dict[str, Any] = Depends(get_current_user)):
    item = await db.user_cases.find_one({"user_id": user["id"]}, {"_id": 0})
    return item or {}


@api.put("/cases/me")
async def upsert_my_case(payload: CaseIn, user: Dict[str, Any] = Depends(get_current_user)):
    doc = payload.model_dump()
    doc["user_id"] = user["id"]
    doc["updated_at"] = iso(now_utc())
    await db.user_cases.update_one({"user_id": user["id"]}, {"$set": doc}, upsert=True)
    fresh = await db.user_cases.find_one({"user_id": user["id"]}, {"_id": 0})
    return fresh


# ---------- Diary ----------
@api.get("/diary")
async def list_diary(user: Dict[str, Any] = Depends(get_current_user)):
    items = await db.diary_entries.find({"user_id": user["id"]}, {"_id": 0}).sort("date", -1).to_list(500)
    return items


@api.post("/diary")
async def create_diary(payload: DiaryIn, user: Dict[str, Any] = Depends(get_current_user)):
    doc = payload.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["user_id"] = user["id"]
    doc["created_at"] = iso(now_utc())
    await db.diary_entries.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}


@api.delete("/diary/{entry_id}")
async def delete_diary(entry_id: str, user: Dict[str, Any] = Depends(get_current_user)):
    res = await db.diary_entries.delete_one({"id": entry_id, "user_id": user["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Diary entry not found")
    return {"ok": True}


# ---------- Prevention plan ----------
@api.get("/prevention-plan")
async def get_plan(user: Dict[str, Any] = Depends(get_current_user)):
    item = await db.prevention_plans.find_one({"user_id": user["id"]}, {"_id": 0})
    return item or {}


@api.put("/prevention-plan")
async def upsert_plan(payload: PreventionIn, user: Dict[str, Any] = Depends(get_current_user)):
    doc = payload.model_dump()
    doc["user_id"] = user["id"]
    doc["updated_at"] = iso(now_utc())
    await db.prevention_plans.update_one({"user_id": user["id"]}, {"$set": doc}, upsert=True)
    fresh = await db.prevention_plans.find_one({"user_id": user["id"]}, {"_id": 0})
    return fresh


# ---------- Simulation ----------
@api.post("/simulation/start")
async def simulation_start(payload: SimulationStartIn):
    q_filter = {"active": True}
    if payload.categories:
        q_filter["category_code"] = {"$in": payload.categories}
    pipeline = [{"$match": q_filter}, {"$sample": {"size": max(1, min(payload.count, 30))}},
                {"$project": {"_id": 0}}]
    items = await db.questions.aggregate(pipeline).to_list(50)
    session = {
        "id": str(uuid.uuid4()),
        "question_ids": [it["id"] for it in items],
        "created_at": iso(now_utc()),
    }
    await db.simulation_sessions.insert_one(session)
    return {"session_id": session["id"], "questions": items}


@api.post("/simulation/submit")
async def simulation_submit(payload: SimulationSubmitIn,
                            user: Optional[Dict[str, Any]] = None,
                            request: Request = None):
    # Try to attach user if logged in (optional)
    try:
        if request is not None:
            user = await get_current_user(request)
    except HTTPException:
        user = None

    session = await db.simulation_sessions.find_one({"id": payload.session_id}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    per_question = []
    elements_total = {k: 0 for k in EVALUATION_ELEMENTS.keys()}
    dangerous_total: List[Dict[str, str]] = []
    weak_questions: List[str] = []
    strong_questions: List[str] = []

    for a in payload.answers:
        res = evaluate_answer(a.get("answer_text", ""), payload.language)
        per_question.append({"question_id": a["question_id"], **res})
        for el in res["elements_found"]:
            elements_total[el["key"]] += 1
        dangerous_total.extend(res["dangerous_phrases_used"])
        if res["level"] in ("weak", "medium"):
            weak_questions.append(a["question_id"])
        if res["level"] == "strong":
            strong_questions.append(a["question_id"])

    summary = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"] if user else None,
        "session_id": payload.session_id,
        "language": payload.language,
        "per_question": per_question,
        "elements_total": elements_total,
        "dangerous_phrases_count": len(dangerous_total),
        "weak_question_ids": weak_questions,
        "strong_question_ids": strong_questions,
        "created_at": iso(now_utc()),
    }
    await db.simulation_results.insert_one(summary)
    return {k: v for k, v in summary.items() if k != "_id"}


# ---------- Admin stats ----------
@api.get("/admin/stats", dependencies=[Depends(require_admin)])
async def admin_stats():
    users_count = await db.users.count_documents({})
    answers_count = await db.answers.count_documents({})
    questions_count = await db.questions.count_documents({"active": True})

    pipeline_top = [
        {"$group": {"_id": "$question_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    top = await db.answers.aggregate(pipeline_top).to_list(5)

    pipeline_weak = [
        {"$match": {"level_training": {"$in": ["weak", "medium"]}}},
        {"$group": {"_id": "$question_id", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    weakest = await db.answers.aggregate(pipeline_weak).to_list(5)

    pipeline_danger = [
        {"$unwind": "$dangerous_phrases_used"},
        {"$group": {"_id": "$dangerous_phrases_used.phrase", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10},
    ]
    danger = await db.answers.aggregate(pipeline_danger).to_list(10)

    return {
        "users": users_count,
        "answers": answers_count,
        "active_questions": questions_count,
        "top_answered": [{"question_id": x["_id"], "count": x["count"]} for x in top],
        "weakest_questions": [{"question_id": x["_id"], "count": x["count"]} for x in weakest],
        "common_dangerous_phrases": [{"phrase": x["_id"], "count": x["count"]} for x in danger],
    }


@api.get("/admin/users", dependencies=[Depends(require_admin)])
async def admin_users(limit: int = 200):
    items = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).to_list(limit)
    return items


# ---------- Health ----------
@api.get("/")
async def root():
    return {"app": "MPU Ram Trainer", "status": "ok"}


# ---------- Startup ----------
@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.questions.create_index("id", unique=True)
    await db.categories.create_index("code", unique=True)
    await db.login_attempts.create_index("identifier")

    # Seed categories
    for cat in CATEGORIES:
        await db.categories.update_one({"code": cat["code"]}, {"$set": cat}, upsert=True)

    # Seed questions if empty
    existing = await db.questions.count_documents({})
    if existing == 0:
        for q in QUESTIONS:
            doc = dict(q)
            doc["id"] = str(uuid.uuid4())
            doc["created_at"] = iso(now_utc())
            await db.questions.insert_one(doc)
        logger.info("Seeded %d questions", len(QUESTIONS))

    # Seed admin user
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@mpu-trainer.app").lower()
    admin_pw = os.environ.get("ADMIN_PASSWORD", "Admin@1234")
    existing_admin = await db.users.find_one({"email": admin_email})
    if not existing_admin:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_pw),
            "name": "Admin",
            "language": "de",
            "role": "admin",
            "created_at": iso(now_utc()),
        })
        logger.info("Seeded admin %s", admin_email)
    elif not verify_password(admin_pw, existing_admin["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_pw), "role": "admin"}},
        )
        logger.info("Updated admin password for %s", admin_email)


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
