"""
USSD menu for basic phones (no internet, no app).

Works with USSD gateways such as Africa's Talking: the gateway POSTs
sessionId, serviceCode, phoneNumber and text (all answers so far, joined by "*"),
and we answer with plain text starting with "CON " (show menu, wait for input)
or "END " (show message, close the session).

Safety choices:
- The first screen is a neutral language list; nothing on screen says what the service is about.
- Nothing is sent back by SMS, so no trace is left in the phone's inbox.
- The phone number is never stored for reports: only a salted hash, like device IDs.
  It is stored for a call-back request only, because she explicitly asks to be called.
"""
import hashlib
import hmac

from django.conf import settings
from django.http import HttpResponse
from django.utils import timezone
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from apps.incidents.models import AREAS, Incident
from apps.partners.models import Organization, Referral

LANGS = ["en", "om", "am", "ti"]

TEXT = {
    "en": {
        "menu": "1 Help numbers\n2 Report an incident\n3 Ask legal aid to call me\n4 Safety tips\n0 Exit",
        "help": "Police 991\nAmbulance 907\nFree legal aid (EWLA) 7711\nHealth advice (MSI) 8044\nHospital One-Stop Centres give free care.",
        "type": "What happened?\n1 Harassment/insults\n2 Followed\n3 Unwanted touching\n4 Unsafe taxi\n5 Online threat/blackmail\n6 Other",
        "area": "Area?",
        "saved": "Saved anonymously. Thank you for keeping others safe. If you are in danger call 991.",
        "orgs": "Who should call you?",
        "no_orgs": "No organization is taking call-backs now. Call EWLA free: 7711.",
        "time": "Safe time to call?\n1 Morning\n2 Afternoon\n3 Evening\n4 Any time",
        "consent": "We will share your phone number with {org} so they can call you.\n1 Yes, share it\n2 No",
        "requested": "Done. {org} will call you ({time}). If it is not safe to talk, say 'wrong number'.",
        "cancelled": "Nothing was shared. Stay safe.",
        "tips": "Don't reply to threats or send money/photos. Keep screenshots. Tell someone you trust. Danger: 991.",
        "bye": "Goodbye.",
        "invalid": "Invalid choice. Please dial again.",
        "times": ["morning", "afternoon", "evening", "any time"],
    },
    "om": {
        "menu": "1 Lakk. gargaarsaa\n2 Taatee gabaasi\n3 Gargaarsi seeraa akka na bilbilu\n4 Gorsa nageenyaa\n0 Ba'i",
        "help": "Poolisii 991\nAmbulaansii 907\nGargaarsa seeraa bilisaa (EWLA) 7711\nGorsa fayyaa (MSI) 8044\nGiddugaleessi Tajaajila Tokkoo yaala bilisaa kenna.",
        "type": "Maaltu ta'e?\n1 Dararaa/arrabsoo\n2 Duukaa bu'amuu\n3 Tuqaa hin barbaadamne\n4 Taaksii nagaa hin qabne\n5 Doorsisa toora interneetii\n6 Kan biraa",
        "area": "Naannoo?",
        "saved": "Maqaa malee olkaa'ameera. Galatoomi. Yoo balaa keessa jirte 991 bilbili.",
        "orgs": "Eenyutu si haa bilbilu?",
        "no_orgs": "Ammaaf dhaabbanni deebisee bilbilu hin jiru. EWLA bilisaan bilbili: 7711.",
        "time": "Yeroo nagaa bilbilamuu?\n1 Ganama\n2 Waaree booda\n3 Galgala\n4 Yeroo kamiyyuu",
        "consent": "Akka si bilbilaniif lakkoofsa kee {org}f ni qoodna.\n1 Eeyyee, qoodi\n2 Lakki",
        "requested": "Xumurameera. {org} si bilbila ({time}). Haasa'uun nagaa yoo hin taane, 'lakkoofsa dogoggoraa' jedhi.",
        "cancelled": "Wanti tokkollee hin qoodamne. Nagaan turi.",
        "tips": "Doorsisaaf deebii hin kenniin; maallaqa/suuraa hin ergin. Ragaa olkaa'i. Nama amantutti himi. Balaa: 991.",
        "bye": "Nagaatti.",
        "invalid": "Filannoo sirrii miti. Irra deebi'ii bilbili.",
        "times": ["ganama", "waaree booda", "galgala", "yeroo kamiyyuu"],
    },
    "am": {
        "menu": "1 የእርዳታ ቁጥሮች\n2 ጥቃት ሪፖርት\n3 የሕግ እርዳታ ይደውልልኝ\n4 የደህንነት ምክር\n0 ውጣ",
        "help": "ፖሊስ 991\nአምቡላንስ 907\nነፃ የሕግ እርዳታ (EWLA) 7711\nየጤና ምክር (MSI) 8044",
        "type": "ምን ሆነ?\n1 ትንኮሳ/ስድብ\n2 ተከታተሉኝ\n3 ያልተፈቀደ ንክኪ\n4 አደገኛ ታክሲ\n5 የኦንላይን ዛቻ\n6 ሌላ",
        "area": "አካባቢ?",
        "saved": "ስም ሳይገለጽ ተቀምጧል። እናመሰግናለን። አደጋ ላይ ከሆኑ 991 ይደውሉ።",
        "orgs": "ማን ይደውልልዎ?",
        "no_orgs": "አሁን የሚደውል ድርጅት የለም። EWLAን በነፃ ይደውሉ፦ 7711",
        "time": "ለመደወል አመቺ ጊዜ?\n1 ጠዋት\n2 ከሰዓት\n3 ማታ\n4 በማንኛውም ጊዜ",
        "consent": "ስልክ ቁጥርዎን ለ{org} እናጋራለን።\n1 እሺ\n2 አይ",
        "requested": "ተጠናቋል። {org} ይደውልልዎታል ({time})።",
        "cancelled": "ምንም አልተጋራም። ደህና ይሁኑ።",
        "tips": "ለዛቻ አይመልሱ፤ ገንዘብ/ፎቶ አይላኩ። ማስረጃ ያስቀምጡ። አደጋ፦ 991",
        "bye": "ደህና ይሁኑ።",
        "invalid": "የተሳሳተ ምርጫ። እንደገና ይደውሉ።",
        "times": ["ጠዋት", "ከሰዓት", "ማታ", "በማንኛውም ጊዜ"],
    },
    "ti": {
        "menu": "1 ቁጽርታት ሓገዝ\n2 ፍጻመ ሪፖርት\n3 ሕጋዊ ሓገዝ ይደውለለይ\n4 ምኽሪ ውሕስነት\n0 ውጻእ",
        "help": "ፖሊስ 991\nኣምቡላንስ 907\nነጻ ሕጋዊ ሓገዝ (EWLA) 7711\nምኽሪ ጥዕና (MSI) 8044",
        "type": "እንታይ ኮይኑ?\n1 ምጽቃጥ/ጸርፊ\n2 ተኸታቲሎምኒ\n3 ዘይተፈቐደ ምትንካፍ\n4 ሓደገኛ ታክሲ\n5 ናይ ኦንላይን ምፍርራሕ\n6 ካልእ",
        "area": "ከባቢ?",
        "saved": "ብዘይ ስም ተዓቂቡ። የቐንየልና። ኣብ ሓደጋ እንተሊኹም 991 ደውሉ።",
        "orgs": "መን ይደውለልኩም?",
        "no_orgs": "ሕጂ ዝድውል ትካል የለን። EWLA ብነጻ ደውሉ፦ 7711",
        "time": "ንምድዋል ምቹእ ግዜ?\n1 ንግሆ\n2 ድሕሪ ቀትሪ\n3 ምሸት\n4 ዝኾነ ግዜ",
        "consent": "ቁጽሪ ተሌፎንኩም ን{org} ነካፍል።\n1 ሕራይ\n2 ኣይፋል",
        "requested": "ተወዲኡ። {org} ክድውለልኩም እዩ ({time})።",
        "cancelled": "ዝተኻፈለ የለን። ብሰላም ጽንሑ።",
        "tips": "ንምፍርራሕ ኣይትመልሱ፤ ገንዘብ/ስእሊ ኣይትስደዱ። መረጋገጺ ዓቅቡ። ሓደጋ፦ 991",
        "bye": "ብሰላም።",
        "invalid": "ጌጋ ምርጫ። እንደገና ደውሉ።",
        "times": ["ንግሆ", "ድሕሪ ቀትሪ", "ምሸት", "ዝኾነ ግዜ"],
    },
}

INCIDENT_TYPES = ["VERBAL_HARASSMENT", "FOLLOWED", "PHYSICAL_HARASSMENT", "UNSAFE_TRANSPORT", "OTHER", "OTHER"]
FIRST_SCREEN = "1 English\n2 Afaan Oromoo\n3 አማርኛ\n4 ትግርኛ"


def _phone_key(phone: str) -> str:
    """Same kind of salted hash used for anonymous device IDs: the number itself is not stored."""
    return hashlib.sha256(f"{settings.SECRET_KEY}:ussd:{phone}".encode("utf-8")).hexdigest()


def _pick(choice: str, count: int):
    """Turn '3' into index 2, or None if it isn't a valid option."""
    if choice.isdigit() and 1 <= int(choice) <= count:
        return int(choice) - 1
    return None


def _organizations():
    return list(
        Organization.objects.filter(accepts_referrals=True)
        .filter(is_verified=True)
        .order_by("name")[:5]
    ) or list(Organization.objects.filter(accepts_referrals=True, is_demo=True).order_by("name")[:5])


def ussd_reply(text: str, phone: str) -> str:
    """The whole menu. `text` is every answer so far, e.g. '' or '1' or '1*2*4'."""
    answers = [part.strip() for part in text.split("*")] if text else []
    if not answers:
        return "CON " + FIRST_SCREEN

    lang_index = _pick(answers[0], len(LANGS))
    if lang_index is None:
        return "END " + TEXT["en"]["invalid"]
    t = TEXT[LANGS[lang_index]]
    steps = answers[1:]
    if not steps:
        return "CON " + t["menu"]

    choice = steps[0]
    if choice == "0":
        return "END " + t["bye"]
    if choice == "1":
        return "END " + t["help"]
    if choice == "4":
        return "END " + t["tips"]

    if choice == "2":  # report an incident
        if len(steps) == 1:
            return "CON " + t["type"]
        type_index = _pick(steps[1], len(INCIDENT_TYPES))
        if type_index is None:
            return "END " + t["invalid"]
        if len(steps) == 2:
            areas = "\n".join(f"{number} {label}" for number, (_, label) in enumerate(AREAS, start=1))
            return f"CON {t['area']}\n{areas}"
        area_index = _pick(steps[2], len(AREAS))
        if area_index is None:
            return "END " + t["invalid"]
        description = "Reported from a basic phone (USSD)."
        if type_index == 4:
            description = "Reported from a basic phone (USSD): online threat or blackmail."
        Incident.objects.create(
            device_key=_phone_key(phone),
            category=INCIDENT_TYPES[type_index],
            area_name=AREAS[area_index][0],
            description=description,
            incident_date=timezone.now(),
            visibility=Incident.Visibility.COMMUNITY,
        )
        return "END " + t["saved"]

    if choice == "3":  # ask an organization to call her back
        organizations = _organizations()
        if not organizations:
            return "END " + t["no_orgs"]
        if len(steps) == 1:
            listing = "\n".join(f"{number} {org.name[:28]}" for number, org in enumerate(organizations, start=1))
            return f"CON {t['orgs']}\n{listing}"
        org_index = _pick(steps[1], len(organizations))
        if org_index is None:
            return "END " + t["invalid"]
        organization = organizations[org_index]
        if len(steps) == 2:
            return "CON " + t["time"]
        time_index = _pick(steps[2], 4)
        if time_index is None:
            return "END " + t["invalid"]
        if len(steps) == 3:
            return "CON " + t["consent"].replace("{org}", organization.name[:28])
        if steps[3] != "1":
            return "END " + t["cancelled"]
        Referral.objects.create(
            device_key=_phone_key(phone),
            organization=organization,
            message="Call-back requested from a basic phone (USSD).",
            contact_method=Referral.ContactMethod.PHONE,
            contact_detail=phone[:150],
            safe_times=TEXT["en"]["times"][time_index],
            evidence_html="<p>Call-back request made by USSD. No evidence report attached.</p>",
            consent_given_at=timezone.now(),
        )
        return "END " + t["requested"].replace("{org}", organization.name[:28]).replace("{time}", t["times"][time_index])

    return "END " + t["invalid"]


@method_decorator(csrf_exempt, name="dispatch")
class UssdView(View):
    """POST /api/ussd/  (form fields from the USSD gateway)."""

    def post(self, request):
        secret = getattr(settings, "USSD_SHARED_SECRET", "")
        if secret and not hmac.compare_digest(request.GET.get("key", ""), secret):
            return HttpResponse("END Not allowed.", status=403, content_type="text/plain; charset=utf-8")
        text = request.POST.get("text", "")[:200]
        phone = request.POST.get("phoneNumber", "")[:20] or "unknown"
        return HttpResponse(ussd_reply(text, phone), content_type="text/plain; charset=utf-8")
