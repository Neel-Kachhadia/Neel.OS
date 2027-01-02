from cast import *
import sys, os, re
C={}  # name -> (room, character, frames, tracing coarseness)
def add(room,name,c,fr,eps=1.5): C[room+'-'+name]=(room,c,fr,eps)
def F(n,**p): q={**STAND,**p}; fl=q.pop('flip',0); az=q.pop('az',None); d={"name":n,"pose":q}; (d.update(flip=1) if fl else 0); (d.update(az=az) if az is not None else 0); return d
def both(fr): return fr+[{**f,"name":f["name"]+"~","flip":1} for f in fr]
# --- KavachPay
W=dict(lean=3,handr=[.13,.6,.1],handl=[.09,.5,.11],gripr=.7,gripl=.4); PS=dict(hip=[.03,-.03],lean=22,tilt=-2,side=3,footl=[.15,0],footr=[-.17,.03],heelr=28,toel=8,handr=[.335,.62,.09],handl=[-.12,.52,.17],gripr=.75,gripl=.5,nod=-6,look=-10)
BK=dict(hip=[-.03,-.014],lean=-3,side=-2,handr=[.16,.63,.07],handl=[.06,.5,.13],gripr=.7,gripl=.3,nod=24,look=-20)
def mixf(n,a,b,k,fl=0): d={"name":n,"mix":[a,b,k]}; (d.update(flip=1) if fl else 0); return d
def pusher(fl): L=[F('wait',**W,flip=fl),F('look',**{**W,'nod':-10,'look':-22},flip=fl),F('push',**PS,flip=fl),F('back',**BK,flip=fl)]; return L+[mixf(f'p{i}','look','push',k,fl) for i,k in((1,.15),(2,.4),(3,.7),(4,.9))]+[mixf(f'b{i}','push','back',k,fl) for i,k in((1,.35),(2,.75))]
add('kavachpay','runa',who('shorts',1,{'age':.3,'weight':.4},hat='side',sole=1,bag=[-.115,.03,.5],col=dict(coat='#D8CBA0',legs='#8A7443',hat='#8A7443',bag='#8A5A2C',strap='#5A3A22')),pusher(0))
add('kavachpay','runb',who('kurta',3,{'age':.78,'weight':.68,'height':.42},hat='turban',tash=1.3,col=dict(coat='#8FA9A6',legs='#D5DFCE',hat='#7B1F24',hair='#55564E',tash='#55564E')),pusher(1))
CT=dict(handr=[.16,.585,.12],handl=[.16,.585,.12],gripr=.15,gripl=.15,footr=[0,0],footl=[0,0],lean=4,tilt=0,side=0,look=0,az=90,wristr=[0,0,0]); 
def desk(extra=()): return [F('c',**CT),F('l',**{**CT,'look':-32}),F('r',**{**CT,'look':32}),F('d',**{**CT,'nod':24,'lean':8}),F('dl',**{**CT,'nod':18,'look':-24,'lean':7}),F('dr',**{**CT,'nod':18,'look':24,'lean':7})]+list(extra)
add('kavachpay','teller',who('suit',2,{'age':.72,'weight':.6},hair='short04',specs=1,tash=.9,col=dict(coat='#1F4B55',legs='#1F4B55',shirt='#E9ECE0',tie='#7B1F24',hair='#55564E',tash='#3A3A36')),desk())
add('kavachpay','lady',who('sari',2,{'gender':0,'age':.5,'height':.42,'weight':.5},hair='bob01',col=dict(skirt='#7B1F24',pallu='#8F2B30',blouse='#CDAE62')),[F('a',handr=[.13,.56,.06],handl=[.14,.55,.06],look=-12),F('up',handr=[.13,.56,.06],handl=[.14,.55,.06],look=-26,nod=-8)],2)
add('kavachpay','peon',who('dhoti',0,{'age':.7,'weight':.35,'height':.45},hat='topi',col=dict(coat='#D5DFCE',legs='#E3E7D8',hat='#F2F4EA',hair='#8C8C84')),[F('a~',flip=1),F('up~',flip=1,look=-26,nod=-8)],2)
# --- ARTC
BL=dict(lean=18,hip=[-.03,-.02],footr=[-.12,0],footl=[.05,0],handr=[.195,.62,.1],handl=[.16,.62,.08],gripr=.4,gripl=.7,nod=6)
HD=dict(handr=[.13,.58,.09],handl=[.12,.56,.09],gripr=.7,gripl=.7)
boy=who('shorts',1,{'age':.17,'weight':.38,'height':.5,'muscle':.35},hat='side',sole=1,bag=[-.115,.03,.5],hair='short04',col=dict(coat='#D8CBA0',legs='#5A4A2A',hat='#7B1F24',bag='#8A5A2C',strap='#5A3A22'))
UP=dict(handl=[.15,1.06,.08],handr=[.05,.5,.13],gripl=.8,gripr=.3,lean=-2,nod=-6,look=-20)
add('artc','boy',boy,[F('lean',**BL),F('spot',**{**BL,'lean':8,'nod':-14,'look':-20}),F('tear',lean=5,handr=[.2,.64,.08],handl=[.15,.6,.08],gripr=.8,gripl=.8,nod=18,look=-10),F('idle',**HD),F('tap',**{**HD,'footl':[.09,.03],'heell':-16,'nod':-12,'look':-24}),F('give',hip=[.03,-.02],lean=12,footl=[.12,0],footr=[-.1,.015],heelr=18,handr=[.24,.8,.08],gripr=.7,nod=-8),F('up',**UP),F('up~',**UP,flip=1)]+gait('run',24,handr=[.24,.68,.08],gripr=.8,look=-12),2.4)
fa=dict(handr=[.1,.62,.05],handl=[.11,.6,.05],gripr=.6,gripl=.6)
add('artc','lady',who('sari',3,{'gender':0,'age':.6,'weight':.62,'height':.4},hair='bob01',col=dict(skirt='#8C6A2E',pallu='#D9C48F',blouse='#7B1F24')),[F('w~',**fa,flip=1),F('s~',**{**fa,'nod':-16,'look':-26},flip=1),F('t',**{**fa,'look':-8})],1.8)
add('artc','gent',who('kurta',2,{'age':.85,'weight':.5,'height':.52},hat='round',hair='short04',tash=1.2,specs=1,col=dict(coat='#E3E7D8',legs='#C9D3BE',hat='#13231C',hair='#8C8C84',tash='#8C8C84')),[F('w~',handr=[.02,.48,.12],flip=1),F('s~',handr=[.07,.86,.05],handl=[.1,.6,.05],gripr=.5,nod=-16,look=-24,flip=1),F('t',look=-8)],1.8)
wr=[F('w1',**{**CT,'nod':24,'lean':9,'handr':[.17,.59,.05],'gripr':.7}),F('w2',**{**CT,'nod':24,'lean':9,'handr':[.17,.59,.08],'gripr':.7})]
add('artc','clerk1',who('shirt',0,{'age':.35,'weight':.4},hat='side',col=dict(coat='#C9B98A',legs='#24352D',hat='#24352D')),desk(wr),1.7)
add('artc','clerk2',who('suit',1,{'age':.66,'weight':.8},hair='short04',tash=1.2,col=dict(coat='#3E5A50',legs='#3E5A50',shirt='#E9ECE0',tie='#7B1F24')),desk([F('shock',**{**CT,'handr':[.14,.72,.2],'handl':[.14,.72,.2],'nod':-14,'gripr':0,'gripl':0})]),1.5)
add('artc','clerk3',who('shirt',2,{'gender':1,'age':.5,'weight':.35},specs=1,col=dict(coat='#8FA9A6',legs='#24352D')),desk(wr),1.7)
# --- InferScale: six in the queue, each his own man or woman; the pressman
H1=dict(handr=[.15,.62,.06],handl=[.17,.58,.06],gripr=.8,gripl=.8)
def qman(show): h={**H1,**(dict(handl=[.12,1.0,.07],handr=[.05,.5,.13],gripr=.3) if show else {})}; g=dict(handr=h['handr'],handl=h['handl'],gripr=.8,gripl=.8); return [F('hold',**{**h,'look':-10}),F('turn',**{**h,'look':-44,'nod':2}),F('offer',lean=7,handr=[.26,.68,.06],handl=[.2,.6,.06],gripr=.7,look=-8)]+gait('walk',24,**g)+[{**f,"name":f["name"]+"~","flip":1} for f in gait('walk',24,handr=[.15,.62,.06],handl=[.17,.58,.06],gripr=.8,nod=12)]
Q=[who('suit',0,{'age':.6,'weight':.55},tash=1,col=dict(coat='#5E4B2A',legs='#2A3B33',shirt='#E9ECE0',tie='#7B1F24')),who('kurta',2,{'age':.4,'weight':.4,'height':.55},hat='topi',col=dict(coat='#2C6470',legs='#D5DFCE',hat='#F2F4EA')),who('dhoti',1,{'age':.8,'weight':.4,'height':.42},hat='turban',tash=1.3,col=dict(coat='#D5DFCE',legs='#E9ECE0',hat='#A9853F',hair='#8C8C84',tash='#8C8C84')),who('sari',3,{'gender':0,'age':.4,'height':.4},hair='braid01',col=dict(skirt='#8A5A2C',pallu='#CDAE62',blouse='#1F4B55')),who('shirt',0,{'age':.25,'height':.58,'weight':.35},col=dict(coat='#B8C9B0',legs='#2C6470')),who('suit',2,{'age':.7,'weight':.85,'height':.45},hair='short04',hat='round',tash=.9,specs=1,col=dict(coat='#7B1F24',legs='#3E4F49',shirt='#E9ECE0',tie='#CDAE62',hat='#13231C'))]
import math
CAME=[c=='chat' for c in json.loads(open(S+'/people/came.json').read())]
for i,c in enumerate(Q): add('inferscale',f'q{i}',c,qman(CAME[i]),4)
pm=who('overalls',3,{'age':.65,'weight':.7,'muscle':.65},hair='short04',tash=1.2,specs=1,col=dict(coat='#8FA9A6',legs='#8FA9A6'))
add('inferscale','press',pm,[F('rest~',handr=[.18,.64,.1],handl=[.12,.56,.1],flip=1,look=-12),F('take~',handr=[.29,.65,.08],handl=[.14,.58,.1],lean=8,flip=1,look=-10)]+[F(f'w{i}',hip=[.0,-.02],lean=10+6*math.cos(i*math.pi/6),footl=[.1,0],footr=[-.1,0],handr=[.3+.18*math.cos(i*math.pi/6),.645+.18*math.sin(i*math.pi/6),.06],handl=[.16,.6,.14],gripr=.9,nod=10) for i in range(12)],3)
# --- FleetRight: the inspector and his four handles, the porter, the guests with no bed
ST=dict(handr=[.15,.62,.08],handl=[.15,.66,.07],gripr=.8,gripl=.7,footr=[-.06,0],footl=[.09,0],toel=4)
insp=who('suit',1,{'age':.66,'weight':.78,'height':.52},hair='short04',hat='cap',tash=1.2,col=dict(coat='#D8CBA0',legs='#D8CBA0',shirt='#D8CBA0',tie='#A9853F',hat='#1F4B55',peak='#13231C',hair='#55564E',tash='#55564E'))
TH=dict(hip=[.02,-.03],lean=16,footr=[-.1,.01],heelr=12,footl=[.13,0],handl=[.1,.55,.12],gripr=.85,gripl=.7,nod=2,look=-8)
add('fleetright','insp',insp,[F('stand',**{**ST,'nod':-6}),F('w1',**{**ST,'handr':[.13,.68,.05],'nod':20}),F('w2',**{**ST,'handr':[.145,.675,.05],'nod':22})]+[F(f'f{i}{j}',**{**TH,'lean':16+(6 if i==0 else 0),'handr':[.455,v+dv,.06],'nod':8-5*i}) for i,v in enumerate((.495,.624,.754,.884)) for j,dv in enumerate((.077,0,-.077))],1.8)
add('fleetright','porter',who('kurta',2,{'age':.6,'weight':.6},hat='turban',tash=1.4,col=dict(coat='#7B1F24',legs='#D5DFCE',hat='#7B1F24')),[F('a'),F('look',nod=8,look=-26)],3)
G=[who('kurta',0,{'age':.75},hat='topi',col=dict(coat='#D5DFCE',legs='#3E4F49',hat='#F2F4EA')),who('shirt',1,{'age':.3,'height':.58},col=dict(coat='#CDAE62',legs='#13231C')),who('sari',3,{'gender':0,'age':.45,'height':.4},hair='braid01',col=dict(skirt='#7B1F24',pallu='#CDAE62',blouse='#1F4B55')),who('suit',2,{'age':.6,'weight':.75},hat='round',hair='short04',tash=1,col=dict(coat='#8FA9A6',legs='#24352D',shirt='#E9ECE0',tie='#7B1F24',hat='#13231C')),who('sari',1,{'gender':0,'age':.7,'weight':.65,'height':.38},hair='bob01',col=dict(skirt='#1F4B55',pallu='#D5DFCE',blouse='#7B1F24')),who('dhoti',0,{'age':.55,'weight':.4},hat='turban',tash=1.2,col=dict(coat='#E3E7D8',legs='#E9ECE0',hat='#A9853F'))]
CS=dict(handr=[.06,.4,.12],gripr=.9,side=6,shrugr=-6)
for i,c in enumerate(G): add('fleetright',f'g{i}',c,both([F('case',**CS),F('up',**{**CS,'handl':[.14,.9,.08],'nod':-10,'look':-24})])+gait('walk',24,**CS),3.2)
# --- BharatTerminal: the clerk on the ladder reaches anywhere on a row; the brokers' backs
ck=who('shirt',0,{'age':.45,'weight':.38,'height':.5},hat='round',tash=1,sleeve=.85,sole=1,col=dict(coat='#E3E7D8',legs='#5A4A2A',hat='#16231E'))
# one hand always on the ladder's rail (.15 in front of him, where lib/exchange.ts draws it); the other writes or dusts at r<forward><row>, down to the lowest row from the ledge
LD=dict(footr=[-.05,0],footl=[.06,.12],toel=4,gripl=.95)
RW=[(.17,dict(hip=[-.05,-.24],lean=26,nod=18,handl=[.15,.62,.1])),(.38,dict(hip=[-.03,-.1],lean=15,nod=16,handl=[.15,.76,.1])),(.57,dict(hip=[-.02,-.02],lean=5,nod=12,handl=[.15,.98,.11])),(.74,dict(hip=[-.02,-.015],lean=1,nod=0,handl=[.15,1.02,.11])),(.88,dict(hip=[-.02,-.01],lean=-1,nod=-12,handl=[.15,.64,.1]))]
add('bharatterminal','clerk',ck,both([F('ride',**{**LD,'handl':[.15,.96,.11],'handr':[.1,.5,.11],'gripr':.8,'nod':4})]+[F(f'r{i}{j}',**{**LD,**q,'hip':[q['hip'][0]-.02*i,q['hip'][1]],'lean':q['lean']+i*5,'handr':[u,v,.06],'gripr':.75,'look':-6}) for i,u in enumerate((.1,.2,.3,.4)) for j,(v,q) in enumerate(RW)]),3)
BR=[who('kurta',0,{'weight':.6},hat='topi',col=dict(coat='#D5DFCE',hat='#F2F4EA',legs='#D5DFCE')),who('suit',1,{'weight':.7,'age':.7},hat='round',hair='short04',col=dict(coat='#1F4B55',legs='#1F4B55',hat='#16231E')),who('shirt',3,{'age':.35},hair='short04',col=dict(coat='#C9D3BE',legs='#24352D')),who('kurta',2,{'age':.6,'weight':.45},hat='turban',col=dict(coat='#8A6B35',legs='#D5DFCE',hat='#7B1F24')),who('shirt',0,{'age':.75,'weight':.8},hair='short04',col=dict(coat='#DDE4D4',legs='#24352D',hair='#8C8C84'))]
BB=dict(handr=[.0,.5,.12],handl=[.0,.5,.12],tilt=0,side=0,footr=[0,0],footl=[0,0],lean=2,az=270)
for i,c in enumerate(BR): add('bharatterminal',f'b{i}',c,[F('c',**{**BB,'look':0}),F('l',**{**BB,'look':48}),F('r',**{**BB,'look':-48}),F('ul',**{**BB,'nod':-26,'look':34}),F('uc',**{**BB,'nod':-30,'look':0}),F('ur',**{**BB,'nod':-26,'look':-34}),F('bid',**{**BB,'handr':[.1,.9,.2],'gripr':0,'look':-14,'nod':-10}),F('point',**{**BB,'handr':[.24,1.02,.06],'gripr':.2,'look':10,'nod':-26})],2.2)
# --- the street (small): walkers, people in the rain, the errand boy on his bicycle, the Investigator
UM=dict(handr=[.12,.66,.05],gripr=.95); SM=6.5
def small(n,c,kind='walk',rain=1,extra=()): add('street',n,c,both(gait(kind,24)+[F('s'),F('h',**HD)]+([{**f,"name":"u"+f["name"][1:]} for f in gait(kind,24,**UM,look=-6)]+[F('us',**UM)] if rain else [])+list(extra)),SM)
small('kurta',who('kurta',0,{'age':.7,'weight':.55},hat='topi',col=dict(coat='#E2E8DA',legs='#A9B7A4',hat='#F2F4EA')))
small('jacket',who('suit',1,{'age':.6,'weight':.65},hat='round',hair='short04',tash=1,col=dict(coat='#3E4F49',legs='#3E4F49',shirt='#E9ECE0',tie='#7B1F24',hat='#16231E')))
small('shirt',who('shirt',2,{'age':.3,'height':.56},col=dict(coat='#8FA9A6',legs='#D5DFCE')))
small('sari',who('sari',3,{'gender':0,'age':.45,'height':.4},hair='braid01',col=dict(skirt='#7B1F24',pallu='#175C39',blouse='#CDAE62')),extra=[{**f,'name':'b'+f['name'][1:]} for f in gait('walk',24,handr=[.02,1.0,.09],gripr=.2)])
small('dhoti',who('dhoti',0,{'age':.75,'weight':.35,'height':.45},hat='turban',tash=1.2,col=dict(coat='#B8C9B0',legs='#E3E7D8',hat='#7B1F24')))
import math as _m
BIKE=[F(f'k{i}',hip=[-.02,-.06],lean=30,tilt=0,side=0,footr=[.03+.07*_m.sin(i*_m.pi/12),.19+.07*_m.cos(i*_m.pi/12)],footl=[.03-.07*_m.sin(i*_m.pi/12),.19-.07*_m.cos(i*_m.pi/12),0],toel=4,toer=4,heelr=8,heell=8,handr=[.27,.57,.11],handl=[.27,.57,.11],gripr=.9,gripl=.9,nod=-16,look=-14) for i in range(24)]
small('boy',who('shorts',1,{'age':.17,'height':.5},sole=1,col=dict(coat='#D8CBA0',legs='#5A4A2A')),'rush',0,[F('p',handr=[.16,.95,.1],gripr=.8,handl=[.12,.58,.08])]+BIKE)
small('hood',who('dhoti',3,{'age':.5,'weight':.45},hat='hood',col=dict(coat='#8C6A2E',legs='#D5DFCE',hat='#8A7443')),'walk',0,[F('crouch',lean=14,nod=14,**H1)])
inv=who('suit',2,{'age':.72,'weight':.35,'height':.6},hair='short04',tash=1,col=dict(coat='#2C4A5A',legs='#24352D',shirt='#E9ECE0',tie='#7B1F24',hair='#8C8C84',tash='#8C8C84',hat='#5E4B2A')); inv['wear'].append(['clothes','fedora01','Clothes','hat']); inv['cloth']=[dict(**{'from':'tights'},tag='coat',z0=.5,arm=1.9,push=.022),dict(**{'from':'skirt'},tag='coat',z0=.24,z1=.6,push=.012,folds=.004,flare=.012)]
small('inv',inv)
if __name__=='__main__':
    want=sys.argv[1:]; 
    for n,(room,c,fr,eps) in C.items():
        if not want or room in want or n in want: c=dict(c); c['eps']=eps; fr=[f for f in fr if re.fullmatch(os.environ.get('ONLY','.*'),f['name'])]; emit(n,c,fr); print(n,len(fr))
