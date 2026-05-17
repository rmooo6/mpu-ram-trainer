"""Rule-based evaluation engine for MPU Ram Trainer.

NO AI. NO success percentage. Training-only labels.
Levels: weak / medium / good / strong
"""
from __future__ import annotations
from typing import Dict, List, Any


EVALUATION_ELEMENTS: Dict[str, Dict[str, Any]] = {
    "responsibility": {
        "label_de": "Verantwortung",
        "label_ar": "تحمل المسؤولية",
        "keywords": [
            # German
            "verantwortung übernehm", "verantwortung trag", "mein fehler",
            "meine entscheidung war falsch", "ich bin verantwortlich",
            "ich übernehme", "ich trage die schuld", "es war meine schuld",
            # Arabic
            "أتحمل المسؤولية", "أتحمل المسئولية", "كان خطئي", "كان خطأي",
            "مسؤوليتي", "مسئوليتي", "قراري الخاطئ", "أنا مسؤول", "أنا مسئول",
            "تقع المسؤولية علي", "أعترف بخطئي",
        ],
    },
    "risk_awareness": {
        "label_de": "Risikobewusstsein",
        "label_ar": "إدراك الخطر",
        "keywords": [
            "mich und andere gefährdet", "andere gefährdet", "gefährliches verhalten",
            "war gefährlich", "leben gefährdet", "menschen verletzen",
            "hätte jemanden töten", "großes risiko",
            "عرضت نفسي والآخرين للخطر", "عرّضت نفسي والآخرين للخطر",
            "كان تصرفًا خطيرًا", "كان تصرفا خطيرا", "كان خطيرا", "كان خطيراً",
            "أذيت", "كنت أؤذي", "كان من الممكن أن أؤذي",
        ],
    },
    "real_reason": {
        "label_de": "Echte Ursache",
        "label_ar": "السبب الحقيقي",
        "keywords": [
            "alkohol unterschätzt", "habe alkohol unterschätzt",
            "kein sicherer rückweg", "keinen plan", "stress",
            "falsche entscheidung", "druck", "nach dem trinken entschieden",
            "leichtsinnig",
            "استهنت بالكحول", "استهنت بالخمر", "لم أخطط للعودة",
            "لم يكن لدي خطة", "قررت بعد الشرب", "ضغط", "توتر",
            "استهتار", "كنت متهور",
        ],
    },
    "real_change": {
        "label_de": "Echte Veränderung",
        "label_ar": "تغيير حقيقي",
        "keywords": [
            "verhalten geändert", "habe mein verhalten geändert",
            "trenne alkohol und autofahren", "ich trenne alkohol und auto",
            "habe gelernt", "therapie gemacht", "beratung gemacht",
            "abstinenz", "kontrolliertes trinken",
            "غيرت سلوكي", "تعلمت", "أفصل بين الكحول والقيادة",
            "توقفت عن الشرب", "بدأت العلاج", "بدأت الاستشارة",
            "أصبحت مختلف", "أنا مختلف الآن",
        ],
    },
    "future_plan": {
        "label_de": "Zukunftsplan",
        "label_ar": "خطة المستقبل",
        "keywords": [
            "wenn ich fahre trinke ich nicht", "wenn ich fahre, trinke ich nicht",
            "wenn ich trinke fahre ich nicht", "wenn ich trinke, fahre ich nicht",
            "taxi", "bahn", "öffentliche verkehr", "auto bleibt zu hause",
            "auto zuhause", "notfallplan", "nüchterner freund",
            "إذا أقود لا أشرب", "إذا قدت لا أشرب", "إذا أشرب لا أقود",
            "إذا شربت لا أقود", "تاكسي", "قطار", "حافلة", "أترك السيارة",
            "خطة طوارئ", "صديق غير شارب",
        ],
    },
}


DANGEROUS_PHRASES: List[Dict[str, str]] = [
    {"phrase": "ich war normal", "lang": "de"},
    {"phrase": "ich war nicht betrunken", "lang": "de"},
    {"phrase": "die polizei war schuld", "lang": "de"},
    {"phrase": "polizei war schuld", "lang": "de"},
    {"phrase": "das machen alle", "lang": "de"},
    {"phrase": "machen alle", "lang": "de"},
    {"phrase": "das war pech", "lang": "de"},
    {"phrase": "war einfach pech", "lang": "de"},
    {"phrase": "ich brauche nur meinen führerschein", "lang": "de"},
    {"phrase": "brauche den führerschein für die arbeit", "lang": "de"},
    {"phrase": "nur für die arbeit", "lang": "de"},
    {"phrase": "كنت طبيعي", "lang": "ar"},
    {"phrase": "ما كنت سكران", "lang": "ar"},
    {"phrase": "لم أكن سكران", "lang": "ar"},
    {"phrase": "الشرطة ظلمتني", "lang": "ar"},
    {"phrase": "كل الناس تعمل هكذا", "lang": "ar"},
    {"phrase": "كل الناس يفعلون ذلك", "lang": "ar"},
    {"phrase": "كانت صدفة", "lang": "ar"},
    {"phrase": "أحتاج الرخصة فقط للشغل", "lang": "ar"},
    {"phrase": "أحتاج الرخصة للعمل فقط", "lang": "ar"},
    {"phrase": "فقط من أجل العمل", "lang": "ar"},
]


def _norm(text: str) -> str:
    return (text or "").lower().strip()


def evaluate_answer(answer_text: str, language: str = "de") -> Dict[str, Any]:
    """Score an answer using rule-based matching.

    Returns dict with: level, elements_found, elements_missing,
    strengths, weaknesses, warnings, dangerous_phrases_used, improvement_tips
    """
    text = _norm(answer_text)

    elements_found: List[Dict[str, str]] = []
    elements_missing: List[Dict[str, str]] = []
    for key, cfg in EVALUATION_ELEMENTS.items():
        hit = any(kw.lower() in text for kw in cfg["keywords"])
        entry = {
            "key": key,
            "label_de": cfg["label_de"],
            "label_ar": cfg["label_ar"],
        }
        if hit:
            elements_found.append(entry)
        else:
            elements_missing.append(entry)

    dangerous_used: List[Dict[str, str]] = []
    for item in DANGEROUS_PHRASES:
        if item["phrase"].lower() in text:
            dangerous_used.append(item)

    # Score: number of elements found minus dangerous phrases (each -1)
    raw = len(elements_found) - len(dangerous_used)
    raw = max(0, raw)

    if raw <= 1:
        level = "weak"
    elif raw == 2:
        level = "medium"
    elif raw == 3:
        level = "good"
    else:
        level = "strong"

    # If dangerous phrases present, cap to "good" maximum
    if dangerous_used and level == "strong":
        level = "good"

    # Short answers always weak
    if len(text) < 40:
        level = "weak"

    warnings: List[Dict[str, str]] = []
    if dangerous_used:
        warnings.append({
            "code": "dangerous_phrases",
            "de": "Sie haben Phrasen verwendet, die den Gutachter alarmieren können.",
            "ar": "استخدمت عبارات قد تثير قلق الفاحص.",
        })
    if len(text) < 80:
        warnings.append({
            "code": "too_short",
            "de": "Ihre Antwort ist zu kurz. Versuchen Sie, die Struktur vollständig zu nutzen.",
            "ar": "إجابتك قصيرة جدًا. حاول استخدام الهيكل الكامل للإجابة.",
        })

    improvement_tips: List[Dict[str, str]] = []
    for miss in elements_missing:
        improvement_tips.append({
            "key": miss["key"],
            "de": f"Fügen Sie etwas zum Thema „{miss['label_de']}“ hinzu.",
            "ar": f"أضف جزءًا عن «{miss['label_ar']}».",
        })

    return {
        "level": level,
        "elements_found": elements_found,
        "elements_missing": elements_missing,
        "dangerous_phrases_used": dangerous_used,
        "warnings": warnings,
        "improvement_tips": improvement_tips,
        "char_count": len(text),
    }
