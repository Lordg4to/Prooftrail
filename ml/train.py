"""Fit bilingual TF-IDF + multinomial logistic regression and export sparse weights."""
import json, re, unicodedata, collections
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.metrics import accuracy_score, f1_score

here = Path(__file__).resolve().parent
def tokens(text):
    flat = unicodedata.normalize("NFD", text.lower()).encode("ascii","ignore").decode()
    words = re.findall("[a-z0-9]+", flat)
    skip = set("a an and for from the with by my in i on of at to de del con el un una los las la en y por para al mi".split())
    return [t for t in words if t not in skip] + ["~"+("$"+t+"$")[i:i+3] for t in words if len(t)>=4 and t not in skip for i in range(len(t))]
def read(path):
    x,y=[],[]
    for t in (here/path).read_text(encoding='utf8').splitlines():
        if not t: continue
        if t.startswith('['): tag=t[1:-1]
        else: x.append(t); y.append(tag)
    return x,y
X,y=read('corpus.txt')
pipe=make_pipeline(TfidfVectorizer(analyzer=tokens), LogisticRegression(C=45,class_weight="balanced",max_iter=500,tol=1e-7))
cv=cross_val_predict(pipe,X,y,cv=StratifiedKFold(n_splits=5,shuffle=True,random_state=42))
pipe.fit(X,y)
v,clf=pipe.steps[0][1],pipe.steps[1][1]
model=dict(labels=clf.classes_.tolist(),bias=np.round(clf.intercept_,7).tolist(),
           terms={t:[round(v.idf_[i],7),*np.round(clf.coef_[:,i],7).tolist()] for t,i in v.vocabulary_.items()})
target=here.parent/'web'/'classifier.js'
target.write_text('globalThis.PT_MODEL='+json.dumps(model,separators=(',',':'))+';\n')
print(dict(collections.Counter(y)), len(v.vocabulary_))
print("5-fold raw accuracy and macro F1",accuracy_score(y,cv),f1_score(y,cv,average="macro"))

# Golden predictions permit runtime parity checks without installing Python on the client.
probes=["SQL joins","Calculé el promedio de visitas","Hojas de cálculo",
        "Interactive dashboards in Power BI","gestioné eventos","A/B testing",
        "conversion funnel","Medí el crecimiento mensual","Limpié registros repetidos",
        "unfamiliarxyz", "COMPARÉ CLIENTES CON PEDIDOS"]
pred=pipe.predict_proba(probes)
fixtures=[dict(phrase=s,top_score=float(max(p)),top_label=clf.classes_[np.argmax(p)]) for s,p in zip(probes,pred)]
(here/'parity.json').write_text(json.dumps(fixtures,indent=2)+'\n')

