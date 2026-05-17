"""Initial categories and questions for MPU Ram Trainer (alcohol focus)."""

CATEGORIES = [
    {"code": "start", "name_de": "Einstiegsfragen", "name_ar": "أسئلة البداية", "sort_order": 1},
    {"code": "violation", "name_de": "Vorfall", "name_ar": "أسئلة المخالفة", "sort_order": 2},
    {"code": "history", "name_de": "Alkoholgeschichte", "name_ar": "تاريخ علاقتك بالكحول", "sort_order": 3},
    {"code": "deep_reason", "name_de": "Tiefere Gründe", "name_ar": "الأسباب العميقة", "sort_order": 4},
    {"code": "change", "name_de": "Veränderung", "name_ar": "التغيير", "sort_order": 5},
    {"code": "prevention", "name_de": "Zukunftsprävention", "name_ar": "خطة الوقاية", "sort_order": 6},
    {"code": "abstinence", "name_de": "Abstinenz", "name_ar": "الامتناع التام", "sort_order": 7},
    {"code": "controlled", "name_de": "Kontrolliertes Trinken", "name_ar": "الشرب المتحكم به", "sort_order": 8},
    {"code": "responsibility", "name_de": "Verantwortung", "name_ar": "المسؤولية", "sort_order": 9},
    {"code": "final", "name_de": "Abschlussfragen", "name_ar": "الأسئلة الختامية", "sort_order": 10},
]


def _q(cat, de, ar, diff="medium"):
    return {
        "category_code": cat,
        "question_de": de,
        "question_ar": ar,
        "difficulty": diff,
        "required_elements": [],
        "follow_up_questions": [],
        "example_answer_de": "",
        "example_answer_ar": "",
        "active": True,
    }


QUESTIONS = [
    # A. Start
    _q("start", "Warum sind Sie heute hier?", "لماذا أنت هنا اليوم؟", "easy"),
    _q("start", "Warum müssen Sie eine MPU machen?", "لماذا يجب عليك إجراء فحص MPU؟", "easy"),
    _q("start", "Können Sie die Zweifel der Behörde verstehen?", "هل تستطيع تفهم شكوك الجهة المختصة؟"),
    _q("start", "Warum soll man Ihnen die Fahrerlaubnis wiedergeben?", "لماذا يجب إعادة رخصة القيادة لك؟"),

    # B. Violation
    _q("violation", "Was ist genau passiert?", "ماذا حدث بالضبط؟", "easy"),
    _q("violation", "Wie viel hatten Sie getrunken?", "كم شربت؟", "easy"),
    _q("violation", "Warum sind Sie trotzdem gefahren?", "لماذا قدت السيارة رغم ذلك؟"),
    _q("violation", "Warum ist es zweimal passiert?", "لماذا تكرر الأمر مرتين؟", "hard"),
    _q("violation", "Warum hat die erste Strafe nicht gereicht?", "لماذا لم تكفِ العقوبة الأولى؟", "hard"),
    _q("violation", "Was haben Sie nach dem ersten Vorfall geändert?", "ماذا غيّرت بعد الحادثة الأولى؟"),

    # C. History
    _q("history", "Wie war Ihr früherer Alkoholkonsum?", "كيف كان استهلاكك للكحول في السابق؟"),
    _q("history", "Wann haben Sie angefangen Alkohol zu trinken?", "متى بدأت تشرب الكحول؟", "easy"),
    _q("history", "Wie oft haben Sie getrunken?", "كم مرة كنت تشرب؟", "easy"),
    _q("history", "Wie viel haben Sie getrunken?", "ما هي الكمية التي كنت تشربها؟", "easy"),
    _q("history", "Gab es Filmrisse?", "هل حدث لك فقدان للذاكرة بسبب الكحول؟", "hard"),
    _q("history", "Gab es Kontrollverlust?", "هل فقدت السيطرة في بعض الأحيان؟", "hard"),
    _q("history", "Gab es Kritik von Familie oder Freunden?", "هل تلقيت انتقادات من العائلة أو الأصدقاء؟"),
    _q("history", "Haben Sie Alkohol benutzt, um Stress zu vergessen?", "هل كنت تستخدم الكحول للهروب من التوتر؟", "hard"),
    _q("history", "Gab es gesundheitliche Folgen?", "هل كانت هناك آثار صحية؟"),

    # D. Deep reason
    _q("deep_reason", "Warum haben Sie so getrunken?", "لماذا كنت تشرب بهذه الطريقة؟", "hard"),
    _q("deep_reason", "Welche Rolle spielte Stress?", "ما هو دور التوتر؟"),
    _q("deep_reason", "Welche Rolle spielten Freunde?", "ما هو دور الأصدقاء؟"),
    _q("deep_reason", "Welche Rolle spielte Einsamkeit?", "ما هو دور الوحدة؟"),
    _q("deep_reason", "Warum haben Sie das Risiko unterschätzt?", "لماذا استهنت بالخطر؟", "hard"),

    # E. Change
    _q("change", "Was hat sich seitdem geändert?", "ما الذي تغيّر منذ ذلك الحين؟"),
    _q("change", "Was haben Sie konkret verändert?", "ما الذي غيّرته فعليًا؟"),
    _q("change", "Welche Regeln haben Sie heute?", "ما هي القواعد التي تتبعها اليوم؟"),
    _q("change", "Wie trennen Sie Alkohol und Autofahren?", "كيف تفصل بين الكحول والقيادة؟"),
    _q("change", "Was machen Sie bei Druck von Freunden?", "ماذا تفعل عند ضغط الأصدقاء؟"),

    # F. Prevention
    _q("prevention", "Wie verhindern Sie eine Wiederholung?", "كيف تمنع التكرار؟", "hard"),
    _q("prevention", "Was machen Sie, wenn Sie auf einer Feier sind?", "ماذا تفعل في الحفلات؟"),
    _q("prevention", "Was machen Sie, wenn Sie spontan trinken?", "ماذا تفعل إذا شربت بشكل عفوي؟"),
    _q("prevention", "Wie kommen Sie nach Hause?", "كيف تعود إلى المنزل؟", "easy"),
    _q("prevention", "Was ist Ihr Notfallplan?", "ما هي خطة الطوارئ لديك؟"),

    # G. Abstinence
    _q("abstinence", "Warum haben Sie Abstinenz gewählt?", "لماذا اخترت الامتناع التام؟"),
    _q("abstinence", "Seit wann trinken Sie keinen Alkohol?", "منذ متى توقفت عن الشرب؟", "easy"),
    _q("abstinence", "Wie weisen Sie Abstinenz nach?", "كيف تثبت الامتناع؟"),
    _q("abstinence", "Was hat sich durch Abstinenz verbessert?", "ما الذي تحسّن بفضل الامتناع؟"),
    _q("abstinence", "Was machen Sie bei Rückfallgefahr?", "ماذا تفعل عند خطر الانتكاسة؟", "hard"),

    # H. Controlled drinking
    _q("controlled", "Warum ist kontrolliertes Trinken bei Ihnen ausreichend?", "لماذا الشرب المتحكم به يكفي في حالتك؟", "hard"),
    _q("controlled", "Welche festen Regeln haben Sie?", "ما هي قواعدك الثابتة؟"),
    _q("controlled", "Wie begrenzen Sie Menge und Häufigkeit?", "كيف تحدّ من الكمية والتكرار؟"),
    _q("controlled", "Warum ist das heute anders als früher?", "لماذا هذا مختلف اليوم عن السابق؟"),
    _q("controlled", "Wie verhindern Sie Kontrollverlust?", "كيف تمنع فقدان السيطرة؟", "hard"),

    # I. Responsibility
    _q("responsibility", "Wer trägt die Verantwortung?", "من يتحمل المسؤولية؟", "easy"),
    _q("responsibility", "Was war Ihr größter Fehler?", "ما هو أكبر خطأ ارتكبته؟"),
    _q("responsibility", "Warum war Ihr Verhalten gefährlich?", "لماذا كان تصرفك خطيرًا؟"),
    _q("responsibility", "Was hätten Sie anders machen müssen?", "ماذا كان عليك أن تفعل بشكل مختلف؟"),
    _q("responsibility", "Was haben Sie daraus gelernt?", "ماذا تعلّمت من ذلك؟"),

    # J. Final
    _q("final", "Warum sollten wir Ihnen glauben?", "لماذا يجب أن نصدّقك؟", "hard"),
    _q("final", "Was ist heute anders?", "ما الذي يختلف اليوم؟"),
    _q("final", "Warum wird es nicht wieder passieren?", "لماذا لن يتكرر الأمر؟", "hard"),
    _q("final", "Was möchten Sie abschließend sagen?", "ماذا تود أن تقول في الختام؟"),
]
