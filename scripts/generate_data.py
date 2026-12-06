"""Generates Harvard_University_Synthetic_Data.xlsx and data.js (fully reconciled). Run: python scripts/generate_data.py"""
import json, os, random
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
random.seed(7)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def lr(t, w):  # largest-remainder allocation: integers that sum exactly to t
    s = sum(w); x = [t * v / s for v in w]; f = [int(v) for v in x]
    for i in sorted(range(len(w)), key=lambda i: x[i] - f[i], reverse=True)[:t - sum(f)]: f[i] += 1
    return f

# faculty, level, programme, fee (USD, first-year), base enrolment per intake
PROGS = [
("Pre-University Centre","Pre-U","A-Level",20000,70),("Pre-University Centre","Foundation","Foundation in Science",16000,55),
("Pre-University Centre","Foundation","Foundation in Business",15000,60),("Business","Certificate","Cert. in Digital Marketing",6000,40),
("Business","Diploma","Diploma in Business Admin",22000,50),("Business","Degree","BBA (Hons)",48000,90),
("Business","Degree","BAcc (Hons) Accounting",50000,70),("Business","Master's","MBA",42000,45),("Business","Doctorate","DBA",60000,8),
("Business","Professional","ACCA Programme",20000,55),("Communication & Creative","Diploma","Diploma in Mass Comm",24000,40),
("Communication & Creative","Degree","BA Communication",46000,60),("Psychology","Degree","BSc Psychology",52000,65),
("Psychology","Master's","MSc Counselling",38000,25),("Psychology","Doctorate","PhD Psychology",55000,6),
("Law","Degree","LLB (Hons)",55000,50),("Law","Master's","LLM",40000,15),("Law","Professional","Certificate in Legal Practice",18000,25),
("Law","Certificate","Cert. in Legal Studies",5000,15),("Hospitality & Tourism","Diploma","Diploma in Hospitality",26000,45),
("Hospitality & Tourism","Degree","BA Hospitality Mgmt",47000,35),("Education","Certificate","Cert. in Early Childhood",4500,30),
("Education","Degree","BEd (Hons)",40000,40),("Education","Master's","MEd",30000,20),("Science & Health","Degree","BSc Biomedical Science",56000,40)]
ONL = {"Certificate":.6,"Diploma":.2,"Degree":.2,"Master's":.5,"Doctorate":.4,"Professional":.45}
INTL = {"Pre-U":.25,"Foundation":.25,"Certificate":.1,"Diploma":.15,"Degree":.2,"Master's":.4,"Doctorate":.5,"Professional":.1}
INT = {"01":.9,"05":.7,"09":1.4}; G = {2024:1,2025:1.08,2026:1.16}

E = []
for fac, lvl, prog, fee, base in PROGS:
    for y in G:
        for mo, w in INT.items():
            tot = base * w * G[y] * random.uniform(.93, 1.07); sh = ONL.get(lvl, 0)
            for mode, s in (("On-Campus", 1 - sh), ("Online", sh)):
                if s <= 0: continue
                enr = max(2, round(tot * s * random.uniform(.9, 1.1)))
                intl = round(enr * min(.9, INTL[lvl] * random.uniform(.7, 1.3) * (.6 if mode == "Online" else 1)))
                off = round(enr / random.uniform(.62, .75)); app = round(off / random.uniform(.55, .7))
                E.append({"Intake":f"{y}-{mo}","Faculty":fac,"Level":lvl,"Mode":mode,"Programme":prog,"Applications":app,"Offers":off,
                          "Enrolled":enr,"Target":round(enr * random.uniform(.88, 1.12)),"Local":enr - intl,"International":intl,
                          "Fee":round(fee * (.85 if mode == "Online" else 1) / 100) * 100})

TEAMS = {"Team Alpha":["Aisha Rahman","Daniel Tan","Priya Nair","Marcus Lee"],"Team Bravo":["Siti Hasanah","Kevin Wong","Nur Aina","Rajesh Kumar"],
         "Team Charlie":["Mei Ling Chua","Faizal Ahmad","Grace Lim","Arun Pillai"],"Team Delta":["Hana Yusof","Jason Ong","Farah Aziz","Vincent Goh"]}
REPS = [(t, r) for t, rs in TEAMS.items() for r in rs]; SK = {r: random.uniform(.7, 1.3) for _, r in REPS}
SW = [1.1,.8,.7,.9,1.2,.8,.8,1.0,1.5,.9,.6,.5]
S, M, AVG = [], [], {}
CH = {"Google Ads":(.22,85,1.0),"Organic Search (non-Google)":(.12,20,1.1),"AI Search":(.05,35,1.2),"RedNote (Xiaohongshu)":(.07,28,.9),
      "Facebook / Instagram Ads":(.15,60,.8),"TikTok Ads":(.06,45,.7),"Education Fairs":(.10,120,1.3),"Agent Referrals":(.08,70,1.2),
      "Email / WhatsApp":(.05,15,1.1),"Alumni Referrals":(.04,10,1.5)}
for y in (2025, 2026):
    rows = [r for r in E if r["Intake"].startswith(str(y))]
    N = sum(r["Enrolled"] for r in rows); R = sum(r["Enrolled"] * r["Fee"] for r in rows); AVG[y] = round(R / N, 4)
    nm = 12 if y == 2025 else 10
    for i, tot in enumerate(lr(N, SW[:nm])):
        mon = f"{y}-{i+1:02d}"; alloc = lr(tot, [SK[r] * random.uniform(.8, 1.2) for _, r in REPS]); ml = 0; me = 0
        for (t, r), e in zip(REPS, alloc):
            leads = round(e / random.uniform(.10, .16)); ml += leads; me += e
            S.append({"Month":mon,"Team":t,"Rep":r,"Leads":leads,"Applications":round(e * random.uniform(1.5, 1.9)),"Enrolled":e,
                      "Target":max(1, round(e * random.uniform(.92, 1.12))),"AvgFee":AVG[y]})
        ramp = {"AI Search":1 + (12 * (y - 2025) + i) * .12, "RedNote (Xiaohongshu)":1 + (12 * (y - 2025) + i) * .07}
        cw = [v[0] * ramp.get(k, 1) for k, v in CH.items()]
        L = lr(ml, cw); EN = lr(me, [w * v[2] for w, v in zip(cw, CH.values())])
        for (k, v), l, e in zip(CH.items(), L, EN):
            M.append({"Month":mon,"Channel":k,"Spend":round(l * v[1] * random.uniform(.85, 1.15), 2),"Leads":l,"Enrolled":e,"Revenue":round(e * AVG[y], 2)})

# ---- Excel workbook (live formulas) ----
wb = Workbook(); wb.remove(wb.active); HF = Font(bold=True, color="FFFFFF"); HP = PatternFill("solid", fgColor="A51C30")
def sheet(name, rows, cols, formulas):
    ws = wb.create_sheet(name); ws.append(cols + [f[0] for f in formulas])
    for c in ws[1]: c.font, c.fill = HF, HP
    for i, r in enumerate(rows, 2): ws.append([r[c] for c in cols] + [f[1].format(r=i) for f in formulas])
    ws.freeze_panes = "A2"
    for col in ws.columns: ws.column_dimensions[col[0].column_letter].width = 18
    return ws
EC = ["Intake","Faculty","Level","Mode","Programme","Applications","Offers","Enrolled","Target","Local","International","Fee"]
sheet("Enrolment", E, EC, [("Revenue","=H{r}*L{r}")])
sheet("Sales", S, ["Month","Team","Rep","Leads","Applications","Enrolled","Target","AvgFee"],
      [("Revenue","=F{r}*H{r}"),("ConvRate","=IFERROR(F{r}/D{r},0)"),("Achievement","=IFERROR(F{r}/G{r},0)")])
sheet("Marketing", M, ["Month","Channel","Spend","Leads","Enrolled","Revenue"],
      [("CPL","=IFERROR(C{r}/D{r},0)"),("CAC","=IFERROR(C{r}/E{r},0)"),("ROAS","=IFERROR(F{r}/C{r},0)")])
rc = wb.create_sheet("Reconciliation")
rc.append(["Year","Enrol: Enrolled","Sales: Enrolled","Mkt: Enrolled","Var Sales","Var Mkt","Enrol: Revenue","Sales: Revenue","Mkt: Revenue","Rev Var % (Sales)","Sales Leads","Mkt Leads","Lead Var"])
for c in rc[1]: c.font, c.fill = HF, HP
for i, y in enumerate((2025, 2026), 2):
    k = f'"{y}-*"'
    rc.append([y, f"=SUMIFS(Enrolment!H:H,Enrolment!A:A,{k})", f"=SUMIFS(Sales!F:F,Sales!A:A,{k})", f"=SUMIFS(Marketing!E:E,Marketing!A:A,{k})",
               f"=C{i}-B{i}", f"=D{i}-B{i}", f"=SUMIFS(Enrolment!M:M,Enrolment!A:A,{k})", f"=SUMIFS(Sales!I:I,Sales!A:A,{k})",
               f"=SUMIFS(Marketing!F:F,Marketing!A:A,{k})", f"=(H{i}-G{i})/G{i}", f"=SUMIFS(Sales!D:D,Sales!A:A,{k})",
               f"=SUMIFS(Marketing!D:D,Marketing!A:A,{k})", f"=L{i}-K{i}"])
for col in rc.columns: rc.column_dimensions[col[0].column_letter].width = 18
wb.save(os.path.join(ROOT, "Harvard_University_Synthetic_Data.xlsx"))
with open(os.path.join(ROOT, "data.js"), "w") as f:
    f.write("// Auto-generated by scripts/generate_data.py\nwindow.DEMO=" + json.dumps({"enrolment":E,"sales":S,"marketing":M}, separators=(",", ":")) + ";\n")
for y in (2025, 2026):
    p = str(y)
    print(y, "enrol", sum(r["Enrolled"] for r in E if r["Intake"].startswith(p)), "sales", sum(r["Enrolled"] for r in S if r["Month"].startswith(p)),
          "mkt", sum(r["Enrolled"] for r in M if r["Month"].startswith(p)))
print(len(E), len(S), len(M), "rows written")
